"""Auditoria local de midia a custo zero: transcricao e medicao de ritmo de cortes.

- Transcricao: tenta primeiro legendas/auto-subs via yt-dlp com parser VTT/SRT que
  deduplica frases sobrepostas/rolantes; faz fallback 100% offline para faster-whisper.
- Ritmo de cortes (somente quando --download-samples estiver ativo): baixa amostras via
  yt-dlp em C:\\Animated\\radar\\samples\\<canal>\\ e mede segundos/corte com ffprobe +
  FFmpeg select='gt(scene,0.15)'.
"""

from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple


TIMESTAMP_LINE_RE = re.compile(r"\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[.,]\d{3}")
SHORT_TIMESTAMP_LINE_RE = re.compile(r"\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{2}:\d{2}[.,]\d{3}")
TAG_RE = re.compile(r"<[^>]+>")
CUE_INDEX_RE = re.compile(r"^\d+$")
PTS_TIME_RE = re.compile(r"pts_time:([0-9]+(?:\.[0-9]+)?)")
WORD_CLEAN_RE = re.compile(r"[^\w]+", re.UNICODE)


@dataclass
class TranscriptResult:
    text: str
    source: str
    language: str
    word_count: int
    words_per_minute: float
    error: str = ""


@dataclass
class CutAnalysisResult:
    sample_path: str
    duration_seconds: float
    total_cuts: int
    avg_seconds_per_cut: float
    cuts_per_minute: float
    cuts_first_10s: int
    scene_threshold: float
    cut_timestamps: List[float] = field(default_factory=list)
    error: str = ""


def _normalize_token(token: str) -> str:
    return WORD_CLEAN_RE.sub("", token.lower())


def _normalize_phrase(text: str) -> str:
    words = [_normalize_token(w) for w in text.split()]
    return " ".join(w for w in words if w)


def _merge_rolling_lines(lines: Sequence[str]) -> str:
    """Funde linhas deduplicando sobreposicoes rolantes das legendas automaticas do YouTube.

    Trata os 3 padroes classicos de auto-captions VTT:
    1. Linhas repetidas consecutivas ou ja contidas na frase anterior.
    2. Expansao progressiva (linha N+1 comeca com a linha N completa e adiciona palavras).
    3. Janela deslizante/rolante (sufixo das ultimas palavras acumuladas coincide com
       o prefixo da nova linha).
    """
    collapsed_lines: List[str] = []
    collapsed_norms: List[str] = []

    # Passo 1: deduplicacao e resolucao de expansoes progressivas por linha
    for raw in lines:
        cleaned = " ".join(raw.split()).strip()
        if not cleaned:
            continue
        norm = _normalize_phrase(cleaned)
        if not norm:
            continue

        if collapsed_norms:
            prev_norm = collapsed_norms[-1]
            if norm == prev_norm:
                continue
            if norm in prev_norm and len(norm) >= 4:
                continue
            if norm.startswith(prev_norm):
                collapsed_lines[-1] = cleaned
                collapsed_norms[-1] = norm
                continue
            if prev_norm in norm and len(prev_norm) >= 8:
                collapsed_lines[-1] = cleaned
                collapsed_norms[-1] = norm
                continue

        collapsed_lines.append(cleaned)
        collapsed_norms.append(norm)

    # Passo 2: fusao por sobreposicao sufixo-prefixo de palavras (anti-rolagem real)
    merged_words: List[str] = []
    merged_norms: List[str] = []

    for line in collapsed_lines:
        line_words = line.split()
        line_norms = [_normalize_token(w) for w in line_words]
        # Mantem apenas pares com token alfanumerico valido para comparacao
        valid_pairs = [(w, n) for w, n in zip(line_words, line_norms) if n]
        if not valid_pairs:
            continue

        cur_words = [w for w, _ in valid_pairs]
        cur_norms = [n for _, n in valid_pairs]

        if not merged_norms:
            merged_words.extend(cur_words)
            merged_norms.extend(cur_norms)
            continue

        # Evita reinserir uma sequencia inteira que ja apareceu recentemente (janela de 30 palavras)
        recent_window = " ".join(merged_norms[-30:])
        cur_joined = " ".join(cur_norms)
        if len(cur_norms) >= 3 and cur_joined in recent_window:
            continue

        max_overlap = min(len(merged_norms), len(cur_norms), 25)
        overlap_len = 0
        for candidate_k in range(max_overlap, 0, -1):
            if merged_norms[-candidate_k:] == cur_norms[:candidate_k]:
                # Para sobreposicao de 1 unica palavra muito curta (ex.: "e", "a"),
                # so considera se for um token >= 4 caracteres para evitar falso positivo.
                if candidate_k == 1 and len(cur_norms[0]) < 4:
                    continue
                overlap_len = candidate_k
                break

        if overlap_len > 0:
            merged_words.extend(cur_words[overlap_len:])
            merged_norms.extend(cur_norms[overlap_len:])
        else:
            merged_words.extend(cur_words)
            merged_norms.extend(cur_norms)

    return " ".join(merged_words).strip()


def parse_vtt_or_srt(raw_content: str) -> str:
    """Limpa VTT/SRT removendo cabecalhos, timestamps, tags <c> e duplicacoes rolantes."""
    cleaned_lines: List[str] = []
    in_style_or_note = False

    for raw_line in raw_content.splitlines():
        line = raw_line.strip()

        if not line:
            in_style_or_note = False
            continue

        upper = line.upper()
        if upper.startswith("WEBVTT") or upper.startswith("KIND:") or upper.startswith("LANGUAGE:"):
            continue
        if upper.startswith("STYLE") or upper.startswith("NOTE") or upper.startswith("REGION"):
            in_style_or_note = True
            continue
        if in_style_or_note:
            continue
        if TIMESTAMP_LINE_RE.search(line) or SHORT_TIMESTAMP_LINE_RE.search(line):
            continue
        if CUE_INDEX_RE.match(line):
            continue

        # Remove tags inline como <c>, </c>, <00:00:01.230>, <c.colorE5E5E5>, <i> etc.
        no_tags = TAG_RE.sub("", line)
        unescaped = html.unescape(no_tags)
        normalized_ws = " ".join(unescaped.split()).strip()
        if normalized_ws:
            cleaned_lines.append(normalized_ws)

    return _merge_rolling_lines(cleaned_lines)


def _pick_best_subtitle_file(
    files: Sequence[Path],
    preferred_langs: Sequence[str],
) -> Tuple[Optional[Path], str]:
    """Escolhe o melhor arquivo de legenda encontrado respeitando prioridade de idioma."""
    if not files:
        return None, ""

    def score_file(path: Path) -> Tuple[int, int, str]:
        name_lower = path.name.lower()
        # Extrai o codigo de idioma entre o nome base e a extensao (.pt.vtt, .pt-BR.vtt, .en.vtt)
        parts = path.name.split(".")
        lang_tag = parts[-2].lower() if len(parts) >= 3 else ""

        lang_rank = len(preferred_langs) + 5
        for idx, pref in enumerate(preferred_langs):
            pref_low = pref.lower()
            if lang_tag == pref_low or lang_tag.startswith(pref_low + "-"):
                lang_rank = idx
                break

        ext_rank = 0 if path.suffix.lower() == ".vtt" else 1
        return (lang_rank, ext_rank, name_lower)

    best = sorted(files, key=score_file)[0]
    parts = best.name.split(".")
    detected_lang = parts[-2] if len(parts) >= 3 else "unknown"
    return best, detected_lang


def _try_ytdlp_subtitles(
    video_url: str,
    preferred_langs: Sequence[str],
    temp_dir: Path,
) -> Tuple[str, str]:
    """Tenta baixar legendas manuais ou automaticas via yt-dlp sem baixar o video."""
    lang_list: List[str] = []
    for lang in preferred_langs:
        clean = lang.strip()
        if not clean:
            continue
        if clean == "pt":
            for variant in ("pt-BR", "pt", "pt-PT"):
                if variant not in lang_list:
                    lang_list.append(variant)
        elif clean not in lang_list:
            lang_list.append(clean)

    for fallback_lang in ("pt-BR", "pt", "en", "es"):
        if fallback_lang not in lang_list:
            lang_list.append(fallback_lang)

    sub_langs_arg = ",".join(lang_list)
    output_template = str(temp_dir / "subs.%(ext)s")

    # Tentativa 1: legendas manuais primeiro (mais precisas)
    for auto_flag in ("--write-sub", "--write-auto-sub"):
        cmd = [
            sys.executable,
            "-m",
            "yt_dlp",
            "--skip-download",
            "--no-warnings",
            "--ignore-errors",
            auto_flag,
            "--sub-langs",
            sub_langs_arg,
            "--sub-format",
            "vtt/srt/best",
            "-o",
            output_template,
            video_url,
        ]
        subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=90,
            check=False,
        )

        sub_files = list(temp_dir.glob("subs*.vtt")) + list(temp_dir.glob("subs*.srt"))
        if sub_files:
            best_file, detected_lang = _pick_best_subtitle_file(sub_files, preferred_langs)
            if best_file is not None:
                raw_text = best_file.read_text(encoding="utf-8", errors="replace")
                cleaned = parse_vtt_or_srt(raw_text)
                if len(cleaned) >= 15:
                    source_label = (
                        "yt-dlp (legenda manual)"
                        if auto_flag == "--write-sub"
                        else "yt-dlp (auto-sub)"
                    )
                    return cleaned, f"{source_label}|{detected_lang}"

    return "", ""


def decode_audio_ffmpeg(audio_path: Path, sample_rate: int = 16000) -> "np.ndarray":
    """Decodifica qualquer audio para PCM float32 mono 16 kHz via FFmpeg.

    Mantem o fallback do faster-whisper 100% imune a incompatibilidades do PyAV.
    """
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        raise RuntimeError("ffmpeg nao encontrado no PATH para decodificacao PCM float32.")

    import numpy as np  # import lazy para nao atrasar comandos leves

    cmd = [
        ffmpeg_bin,
        "-v",
        "error",
        "-i",
        str(audio_path),
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ac",
        "1",
        "-ar",
        str(sample_rate),
        "pipe:1",
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=180, check=False)
    if proc.returncode != 0:
        err_msg = proc.stderr.decode("utf-8", errors="ignore")[:300]
        raise RuntimeError(f"FFmpeg falhou ao decodificar {audio_path}: {err_msg}")
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def _fallback_faster_whisper(
    video_url: str,
    temp_dir: Path,
    whisper_model: str = "small",
) -> Tuple[str, str]:
    """Fallback 100% offline: baixa somente o audio temporario, decodifica via FFmpeg
    para PCM float32 mono 16 kHz e transcreve com faster-whisper sem depender do PyAV."""
    audio_template = str(temp_dir / "audio.%(ext)s")
    cmd = [
        sys.executable,
        "-m",
        "yt_dlp",
        "--no-warnings",
        "-f",
        "bestaudio/best",
        "-o",
        audio_template,
        video_url,
    ]
    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        timeout=180,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"yt-dlp falhou ao baixar audio para fallback Whisper: {proc.stderr[:300]}")

    audio_files = [p for p in temp_dir.glob("audio.*") if p.is_file() and p.suffix.lower() != ".part"]
    if not audio_files:
        raise RuntimeError("Nenhum arquivo de audio foi baixado para transcricao local.")

    from faster_whisper import WhisperModel  # import lazy para nao atrasar comandos leves

    try:
        model = WhisperModel(whisper_model, device="cpu", compute_type="int8", local_files_only=True)
    except Exception:
        model = WhisperModel(whisper_model, device="cpu", compute_type="int8")

    audio_array = decode_audio_ffmpeg(audio_files[0], sample_rate=16000)
    segments, info = model.transcribe(
        audio_array,
        beam_size=5,
        vad_filter=True,
    )
    pieces = [seg.text.strip() for seg in segments if seg.text and seg.text.strip()]
    transcript = " ".join(pieces).strip()
    detected_lang = str(getattr(info, "language", "") or "unknown")
    return transcript, detected_lang


def extract_transcript(
    video_url: str,
    duration_seconds: int,
    preferred_langs: Sequence[str] = ("pt", "en", "es"),
    whisper_model: str = "small",
) -> TranscriptResult:
    """Extrai transcricao limpa via yt-dlp com fallback offline para faster-whisper."""
    with tempfile.TemporaryDirectory(prefix="radar_sub_") as tmp:
        temp_dir = Path(tmp)

        try:
            text, meta = _try_ytdlp_subtitles(video_url, preferred_langs, temp_dir)
            if text:
                source, lang = meta.split("|", 1) if "|" in meta else (meta, "unknown")
                words = len(text.split())
                wpm = (words / (duration_seconds / 60.0)) if duration_seconds > 0 else 0.0
                return TranscriptResult(
                    text=text,
                    source=source,
                    language=lang,
                    word_count=words,
                    words_per_minute=round(wpm, 1),
                )
        except Exception as exc:
            # Segue para fallback offline se yt-dlp falhar em legendas
            ytdlp_err = str(exc)
        else:
            ytdlp_err = ""

        try:
            text, lang = _fallback_faster_whisper(
                video_url=video_url,
                temp_dir=temp_dir,
                whisper_model=whisper_model,
            )
            words = len(text.split())
            wpm = (words / (duration_seconds / 60.0)) if duration_seconds > 0 else 0.0
            return TranscriptResult(
                text=text,
                source=f"faster-whisper offline ({whisper_model})",
                language=lang,
                word_count=words,
                words_per_minute=round(wpm, 1),
            )
        except Exception as exc:
            combined_err = f"{ytdlp_err}; {exc}".strip("; ")
            return TranscriptResult(
                text="",
                source="indisponivel",
                language="unknown",
                word_count=0,
                words_per_minute=0.0,
                error=combined_err,
            )


def _probe_video_duration(video_path: Path) -> float:
    """Mede a duracao exata de um arquivo de video usando ffprobe."""
    ffprobe_bin = shutil.which("ffprobe")
    if not ffprobe_bin:
        raise RuntimeError("ffprobe nao encontrado no PATH do sistema.")

    cmd = [
        ffprobe_bin,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        str(video_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=60, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe falhou: {proc.stderr[:300]}")

    payload = json.loads(proc.stdout)
    duration_raw = (payload.get("format") or {}).get("duration")
    return float(duration_raw) if duration_raw is not None else 0.0


def _detect_scene_cuts(video_path: Path, scene_threshold: float = 0.15) -> List[float]:
    """Detecta timestamps de mudanca de cena via FFmpeg select='gt(scene,THRESHOLD)'."""
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        raise RuntimeError("ffmpeg nao encontrado no PATH do sistema.")

    vf_expr = f"select='gt(scene,{scene_threshold:.2f})',showinfo"
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-i",
        str(video_path),
        "-vf",
        vf_expr,
        "-an",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=300, check=False)
    if proc.returncode != 0 and "showinfo" not in proc.stderr:
        raise RuntimeError(f"ffmpeg falhou ao analisar cenas: {proc.stderr[-300:]}")

    timestamps: List[float] = []
    for line in proc.stderr.splitlines():
        if "showinfo" in line and "pts_time:" in line:
            match = PTS_TIME_RE.search(line)
            if match:
                ts = float(match.group(1))
                # Evita duplicacao no mesmo frame (< 0.12s de diferenca)
                if not timestamps or (ts - timestamps[-1]) >= 0.12:
                    timestamps.append(round(ts, 3))

    return timestamps


def download_and_analyze_cuts(
    video_url: str,
    video_id: str,
    sample_dir: Path,
    scene_threshold: float = 0.15,
) -> CutAnalysisResult:
    """Baixa video amostra em C:\\Animated\\radar\\samples\\<canal>\\ e mede segundos/corte."""
    sample_dir.mkdir(parents=True, exist_ok=True)
    target_mp4 = sample_dir / f"{video_id}.mp4"

    try:
        if not target_mp4.exists() or target_mp4.stat().st_size == 0:
            output_template = str(sample_dir / f"{video_id}.%(ext)s")
            cmd = [
                sys.executable,
                "-m",
                "yt_dlp",
                "--no-warnings",
                "-f",
                "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best",
                "--merge-output-format",
                "mp4",
                "-o",
                output_template,
                video_url,
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=300, check=False)
            if proc.returncode != 0:
                raise RuntimeError(f"yt-dlp falhou ao baixar amostra: {proc.stderr[:300]}")

            if not target_mp4.exists():
                candidates = [p for p in sample_dir.glob(f"{video_id}.*") if p.is_file()]
                if candidates:
                    target_mp4 = candidates[0]
                else:
                    raise RuntimeError("Arquivo de amostra nao encontrado apos download.")

        duration = _probe_video_duration(target_mp4)
        timestamps = _detect_scene_cuts(target_mp4, scene_threshold=scene_threshold)
        total_cuts = len(timestamps)
        # Numero de planos = cortes + 1; media de segundos por corte/plano
        avg_sec_per_cut = (duration / (total_cuts + 1)) if duration > 0 else 0.0
        cuts_per_min = (total_cuts / (duration / 60.0)) if duration > 0 else 0.0
        cuts_first_10s = sum(1 for ts in timestamps if ts <= 10.0)

        return CutAnalysisResult(
            sample_path=str(target_mp4),
            duration_seconds=round(duration, 2),
            total_cuts=total_cuts,
            avg_seconds_per_cut=round(avg_sec_per_cut, 2),
            cuts_per_minute=round(cuts_per_min, 1),
            cuts_first_10s=cuts_first_10s,
            scene_threshold=scene_threshold,
            cut_timestamps=timestamps,
        )
    except Exception as exc:
        return CutAnalysisResult(
            sample_path=str(target_mp4) if target_mp4.exists() else "",
            duration_seconds=0.0,
            total_cuts=0,
            avg_seconds_per_cut=0.0,
            cuts_per_minute=0.0,
            cuts_first_10s=0,
            scene_threshold=scene_threshold,
            error=str(exc),
        )
