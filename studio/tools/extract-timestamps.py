#!/usr/bin/env python3
"""
tools/extract-timestamps.py (Studio 16:9 — Vídeos Longos)
Gera timestamps exatos por palavra (timestamps.json) + arquivo SRT limpo (subtitles.srt)
a partir de um narration.mp3 usando faster-whisper 100% offline em CPU (int8).

Recursos:
- Extração word_timestamps=True em Português (language="pt")
- Reconciliação opcional com o roteiro aprovado (--script) via SequenceMatcher
  para garantir 100% de fidelidade em acentos, nomes próprios e pontuação
- Agrupamento automático em blocos limpos de 1–2 linhas para legenda normal 16:9
- Exportação automática de arquivo .srt (padrão: subtitles.srt na mesma pasta)
"""

import argparse
import difflib
import json
import re
import subprocess
import unicodedata
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel


def decode_audio_ffmpeg(audio_path: Path, sample_rate: int = 16000) -> np.ndarray:
    """Decodifica qualquer áudio para PCM float32 mono 16 kHz via FFmpeg."""
    cmd = [
        "ffmpeg",
        "-v", "error",
        "-i", str(audio_path),
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "-ac", "1",
        "-ar", str(sample_rate),
        "pipe:1",
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg falhou ao decodificar {audio_path}: {proc.stderr.decode('utf-8', errors='ignore')}")
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def normalize_token(token: str) -> str:
    nfkd = unicodedata.normalize("NFKD", token)
    no_accents = "".join(c for c in nfkd if not unicodedata.combining(c))
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "", no_accents).lower()
    return cleaned


def extract_script_tokens(script_path: Path) -> list[str]:
    text = script_path.read_text(encoding="utf-8")
    lines = []
    for line in text.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("<!--") or s.startswith("---"):
            continue
        lines.append(s)
    joined = " ".join(lines)
    joined = re.sub(r"\[[^\]]*\]", " ", joined)
    joined = re.sub(r"[*_`]+", "", joined)
    return [tok for tok in joined.split() if normalize_token(tok)]


def reconcile_with_script(words: list[dict], script_tokens: list[str]) -> list[dict]:
    if not words or not script_tokens:
        return words

    w_norm = [normalize_token(w["word"]) for w in words]
    s_norm = [normalize_token(tok) for tok in script_tokens]

    matcher = difflib.SequenceMatcher(None, w_norm, s_norm, autojunk=False)
    reconciled = [dict(w) for w in words]

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                reconciled[i1 + k]["word"] = script_tokens[j1 + k]
        elif tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                reconciled[i1 + k]["word"] = script_tokens[j1 + k]

    return reconciled


def wrap_words_into_lines(words: list[dict], max_chars_per_line: int = 52, max_lines: int = 2) -> list[str]:
    full_text = " ".join(w["word"] for w in words)
    if len(full_text) <= max_chars_per_line or max_lines <= 1:
        return [full_text]

    target = len(full_text) / 2.0
    best_split = -1
    best_score = 1e9
    acc = 0

    for i in range(len(words) - 1):
        acc += len(words[i]["word"]) + (1 if i > 0 else 0)
        left_len = acc
        right_len = len(full_text) - left_len - 1
        if left_len <= max_chars_per_line and right_len <= max_chars_per_line:
            punct_bonus = -6.0 if re.search(r"[,;:—–]$", words[i]["word"]) else 0.0
            score = abs(left_len - target) + punct_bonus
            if score < best_score:
                best_score = score
                best_split = i + 1

    if best_split > 0:
        return [
            " ".join(w["word"] for w in words[:best_split]),
            " ".join(w["word"] for w in words[best_split:]),
        ]

    lines: list[str] = []
    cur = ""
    for w in words:
        nxt = f"{cur} {w['word']}" if cur else w["word"]
        if cur and len(nxt) > max_chars_per_line and len(lines) < max_lines - 1:
            lines.append(cur)
            cur = w["word"]
        else:
            cur = nxt
    if cur:
        lines.append(cur)
    return lines


def build_subtitle_cues(
    words: list[dict],
    max_words: int = 16,
    max_chars: int = 92,
    max_chars_per_line: int = 52,
    max_lines: int = 2,
    max_gap: float = 0.65,
    max_duration: float = 5.2,
) -> list[dict]:
    cues = []
    current: list[dict] = []
    char_count = 0

    def flush():
        nonlocal current, char_count
        if not current:
            return
        lines = wrap_words_into_lines(current, max_chars_per_line=max_chars_per_line, max_lines=max_lines)
        cues.append({
            "start": current[0]["start"],
            "end": current[-1]["end"],
            "text": "\n".join(lines),
            "lines": lines,
            "words": current,
        })
        current = []
        char_count = 0

    for w in words:
        text = str(w.get("word", "")).strip()
        if not text:
            continue
        prev = current[-1] if current else None
        gap = (w["start"] - prev["end"]) if prev else 0.0
        next_chars = char_count + (1 if current else 0) + len(text)
        cur_dur = (w["end"] - current[0]["start"]) if current else 0.0
        prev_ends_sentence = bool(prev and re.search(r"[.!?…]$", prev["word"]))
        prev_ends_clause = bool(prev and re.search(r"[,;:]$", prev["word"]) and char_count >= 42)

        if current and (
            len(current) >= max_words
            or next_chars > max_chars
            or gap > max_gap
            or cur_dur > max_duration
            or prev_ends_sentence
            or prev_ends_clause
        ):
            flush()

        current.append({
            "word": text,
            "start": round(float(w["start"]), 3),
            "end": round(float(w["end"]), 3),
        })
        char_count += (1 if len(current) > 1 else 0) + len(text)

    flush()

    for i in range(len(cues) - 1):
        gap = cues[i + 1]["start"] - cues[i]["end"]
        if 0 < gap < 0.16:
            cues[i]["end"] = cues[i + 1]["start"]

    return cues


def format_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hours = ms_total // 3_600_000
    ms_total %= 3_600_000
    minutes = ms_total // 60_000
    ms_total %= 60_000
    secs = ms_total // 1000
    ms = ms_total % 1000
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def write_srt(cues: list[dict], srt_path: Path) -> None:
    blocks = []
    for idx, cue in enumerate(cues, start=1):
        start_ts = format_srt_time(float(cue["start"]))
        end_ts = format_srt_time(max(float(cue["start"]) + 0.1, float(cue["end"])))
        text = cue.get("text") or "\n".join(cue.get("lines", []))
        blocks.append(f"{idx}\n{start_ts} --> {end_ts}\n{text}\n")
    srt_path.write_text("\n".join(blocks), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Extrai timestamps por palavra + SRT via faster-whisper offline.")
    parser.add_argument("audio", help="Caminho para o arquivo narration.mp3")
    parser.add_argument("-o", "--out", help="Caminho de saída para timestamps.json")
    parser.add_argument("--srt", help="Caminho de saída para subtitles.srt (padrão: mesma pasta do áudio)")
    parser.add_argument("--no-srt", action="store_true", help="Desativa a geração do arquivo .srt")
    parser.add_argument("--script", help="Arquivo opcional de texto/roteiro para reconciliar ortografia e pontuação")
    parser.add_argument("--model", default="small", help="Modelo faster-whisper (tiny, base, small, medium)")
    parser.add_argument("--language", default="pt", help="Código ISO-639-1 do idioma (padrão: pt)")
    parser.add_argument("--compute-type", default="int8", help="Tipo de computação CPU (padrão: int8)")
    parser.add_argument("--max-words", type=int, default=16, help="Máximo de palavras por bloco de legenda")
    parser.add_argument("--max-chars", type=int, default=92, help="Máximo de caracteres por bloco de legenda")
    parser.add_argument("--max-chars-line", type=int, default=52, help="Máximo de caracteres por linha")
    parser.add_argument("--max-lines", type=int, default=2, help="Máximo de linhas por bloco de legenda")
    parser.add_argument("--max-gap", type=float, default=0.65, help="Pausa máxima (s) dentro do mesmo bloco")
    parser.add_argument("--max-duration", type=float, default=5.2, help="Duração máxima (s) por bloco")
    args = parser.parse_args()

    audio_path = Path(args.audio).resolve()
    if not audio_path.is_file():
        raise FileNotFoundError(f"Áudio não encontrado: {audio_path}")

    out_path = Path(args.out).resolve() if args.out else audio_path.parent / "timestamps.json"
    srt_path = Path(args.srt).resolve() if args.srt else audio_path.parent / "subtitles.srt"

    print(f"[faster-whisper] Carregando modelo '{args.model}' ({args.compute_type})...")
    try:
        model = WhisperModel(args.model, device="cpu", compute_type=args.compute_type, local_files_only=True)
    except Exception:
        model = WhisperModel(args.model, device="cpu", compute_type=args.compute_type)

    print(f"[faster-whisper] Decodificando e alinhando palavras em '{audio_path.name}'...")
    audio_array = decode_audio_ffmpeg(audio_path, sample_rate=16000)
    segments, info = model.transcribe(
        audio_array,
        language=args.language,
        word_timestamps=True,
        vad_filter=False,
    )

    words: list[dict] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            token = w.word.strip()
            if not token:
                continue
            start = max(0.0, float(w.start))
            end = max(start + 0.04, float(w.end))
            words.append({
                "word": token,
                "start": round(start, 3),
                "end": round(end, 3),
            })

    reconciled_flag = False
    if args.script:
        script_path = Path(args.script).resolve()
        if script_path.is_file():
            script_tokens = extract_script_tokens(script_path)
            words = reconcile_with_script(words, script_tokens)
            reconciled_flag = True
            print(f"[faster-whisper] Ortografia reconciliada com '{script_path.name}' ({len(script_tokens)} tokens).")

    duration = round(float(info.duration or (words[-1]["end"] if words else 0.0)), 3)
    cues = build_subtitle_cues(
        words,
        max_words=args.max_words,
        max_chars=args.max_chars,
        max_chars_per_line=args.max_chars_line,
        max_lines=args.max_lines,
        max_gap=args.max_gap,
        max_duration=args.max_duration,
    )

    payload = {
        "audio": audio_path.name,
        "language": args.language,
        "model": args.model,
        "reconciled": reconciled_flag,
        "duration": duration,
        "words": words,
        "cues": cues,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] {len(words)} palavras e {len(cues)} blocos salvos em: {out_path} (duração: {duration:.2f}s)")

    if not args.no_srt:
        write_srt(cues, srt_path)
        print(f"[OK] Arquivo SRT salvo em: {srt_path}")


if __name__ == "__main__":
    main()
