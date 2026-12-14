"""Exportadores de relatorios Markdown (.md) e CSV (.csv) em C:\\Animated\\radar\\reports\\."""

from __future__ import annotations

import csv
import re
import unicodedata
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

from media_audit import CutAnalysisResult, TranscriptResult
from metrics import BaselineStats, NewChannelCandidate, ViralCandidate
from quota_cache import QuotaSummary


RADAR_DIR = Path(__file__).resolve().parent
DEFAULT_REPORTS_DIR = RADAR_DIR / "reports"


def slugify(value: str, max_len: int = 48) -> str:
    """Converte texto livre para slug seguro de nome de arquivo no Windows."""
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "_", normalized).strip("_").lower()
    if not cleaned:
        cleaned = "consulta"
    return cleaned[:max_len].strip("_")


def _md_escape(text: str, max_len: Optional[int] = None) -> str:
    clean = " ".join(str(text or "").replace("|", "/").split())
    if max_len is not None and len(clean) > max_len:
        return clean[: max_len - 1].rstrip() + "…"
    return clean


def _format_quota_block(quota: QuotaSummary) -> List[str]:
    lines = [
        "## Resumo de Cota — YouTube Data API v3",
        "",
        f"- **Dia de cota (Pacific Time):** `{quota.quota_day}`",
        f"- **Gasto nesta execucao:** `{quota.session_units_spent:,}` unidades",
        f"- **Economizado pelo cache SQLite:** `{quota.session_units_saved:,}` unidades (`{quota.session_cache_hits}` acertos)",
        f"- **Acumulado diario:** `{quota.daily_units_used:,} / {quota.hard_limit:,}` unidades",
    ]
    if quota.warning_triggered:
        lines.append(
            f"- **ALERTA:** consumo diario ultrapassou o limite de aviso de `{quota.warn_limit:,}` unidades!"
        )
    if quota.session_breakdown:
        breakdown_str = ", ".join(
            f"`{ep}`: {units}u" for ep, units in sorted(quota.session_breakdown.items())
        )
        lines.append(f"- **Detalhamento desta execucao:** {breakdown_str}")
    lines.append("")
    return lines


def export_virais_reports(
    candidates: Sequence[ViralCandidate],
    meta: Dict[str, Any],
    quota: QuotaSummary,
    reports_dir: Optional[Path] = None,
) -> Tuple[Path, Path]:
    """Exporta relatorios .md e .csv do subcomando virais."""
    out_dir = Path(reports_dir) if reports_dir is not None else DEFAULT_REPORTS_DIR
    out_dir.mkdir(parents=True, exist_ok=True)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M")
    base_name = f"virais_{slugify(str(meta.get('query', 'busca')))}_{meta.get('format', 'all')}_{timestamp}"
    md_path = out_dir / f"{base_name}.md"
    csv_path = out_dir / f"{base_name}.csv"

    # 1. Exportacao CSV (UTF-8 com BOM para abertura limpa no Excel)
    fieldnames = [
        "lang",
        "query_used",
        "arbitrage_flag",
        "arbitrage_note",
        "outlier_score",
        "views",
        "channel_median_views",
        "baseline_sample_count",
        "views_per_hour",
        "views_per_subscriber",
        "duration_seconds",
        "duration_label",
        "age_hours",
        "published_at",
        "title",
        "video_id",
        "url",
        "channel_title",
        "channel_id",
        "channel_url",
        "channel_subscribers",
        "channel_video_count",
        "likes",
        "comments",
    ]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f_csv:
        writer = csv.DictWriter(f_csv, fieldnames=fieldnames)
        writer.writeheader()
        for item in candidates:
            writer.writerow(item.to_csv_row())

    # 2. Exportacao Markdown
    lines: List[str] = [
        f"# Radar de Virais — `{meta.get('query', '')}` ({meta.get('format', 'all')})",
        "",
        f"- **Gerado em:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        f"- **Formato:** `{meta.get('format')}` (limite: `{meta.get('duration_rule')}`)",
        f"- **Janela:** ultimos `{meta.get('days')}` dias | **Views minimas:** `{meta.get('min_views'):,}` | **Outlier minimo:** `{meta.get('min_outlier'):.1f}x`",
        f"- **Idiomas e queries usadas:** {meta.get('queries_summary')}",
        f"- **Funil de economia de cota:** `{meta.get('total_searched', 0)}` buscados → `{meta.get('passed_prefilter', 0)}` passaram em formato + min-views (so estes tiveram baseline `UU...` consultado) → **`{len(candidates)}` outliers finais**.",
        f"- **CSV complementar:** `{csv_path.name}`",
        "",
    ]

    # Destaque de Arbitragem Gringa (EN/ES -> PT-BR)
    arbitrage_hits = [
        c for c in candidates if c.lang in {"en", "es"} and c.arbitrage_flag in {"ALTA", "MEDIA"}
    ]
    lines.append("## Oportunidades de Arbitragem Gringa (EN/ES → PT-BR)")
    lines.append("")
    if arbitrage_hits:
        lines.append(
            "| Prioridade | Idioma | Outlier | Views | Views/h | Views/Insc | Duracao | Titulo | Canal | Nota |"
        )
        lines.append(
            "| :--- | :---: | ---: | ---: | ---: | ---: | :---: | :--- | :--- | :--- |"
        )
        for cand in arbitrage_hits[:15]:
            lines.append(
                f"| **{cand.arbitrage_flag}** | `{cand.lang.upper()}` | **{cand.outlier_score:.2f}x** | "
                f"{cand.views:,} | {cand.views_per_hour:,.0f} | {cand.views_per_subscriber:.2f}x | "
                f"{cand.duration_label} | [{_md_escape(cand.title, 65)}]({cand.url}) | "
                f"[{_md_escape(cand.channel_title, 28)}]({cand.channel_url}) | {_md_escape(cand.arbitrage_note, 90)} |"
            )
    else:
        lines.append(
            "_Nenhum candidato EN/ES atingiu prioridade ALTA ou MEDIA de arbitragem nesta rodada._"
        )
    lines.append("")

    # Ranking Completo
    lines.append(f"## Ranking Geral de Outliers ({len(candidates)} encontrados)")
    lines.append("")
    if candidates:
        lines.append(
            "| # | Idioma | Outlier | Views | Mediana (15v) | Views/h | Views/Insc | Duracao | Arbitragem | Titulo | Canal |"
        )
        lines.append(
            "| ---: | :---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: | :--- | :--- |"
        )
        for idx, cand in enumerate(candidates, start=1):
            lines.append(
                f"| {idx} | `{cand.lang.upper()}` | **{cand.outlier_score:.2f}x** | "
                f"{cand.views:,} | {cand.channel_median_views:,.0f} ({cand.baseline_sample_count}v) | "
                f"{cand.views_per_hour:,.0f} | {cand.views_per_subscriber:.2f}x | "
                f"{cand.duration_label} | {cand.arbitrage_flag} | "
                f"[{_md_escape(cand.title, 70)}]({cand.url}) | "
                f"[{_md_escape(cand.channel_title, 28)}]({cand.channel_url}) |"
            )
    else:
        lines.append("_Nenhum video atendeu a todos os filtros (--format, --min-views, --min-outlier)._")
    lines.append("")

    lines.extend(_format_quota_block(quota))
    md_path.write_text("\n".join(lines), encoding="utf-8")
    return md_path, csv_path


def export_canais_novos_reports(
    candidates: Sequence[NewChannelCandidate],
    meta: Dict[str, Any],
    quota: QuotaSummary,
    reports_dir: Optional[Path] = None,
) -> Tuple[Path, Path]:
    """Exporta relatorios .md e .csv do subcomando canais-novos."""
    out_dir = Path(reports_dir) if reports_dir is not None else DEFAULT_REPORTS_DIR
    out_dir.mkdir(parents=True, exist_ok=True)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M")
    base_name = (
        f"canais_novos_{slugify(str(meta.get('query', 'busca')))}_{meta.get('format', 'all')}_{timestamp}"
    )
    md_path = out_dir / f"{base_name}.md"
    csv_path = out_dir / f"{base_name}.csv"

    fieldnames = [
        "lang",
        "query_used",
        "channel_title",
        "custom_url",
        "channel_id",
        "channel_url",
        "country",
        "age_days",
        "total_videos",
        "subscribers",
        "subs_per_month",
        "recent_format_count",
        "recent_format_avg_views",
        "recent_format_median_views",
        "overall_avg_views",
        "total_views",
        "top_video_views",
        "top_video_duration",
        "top_video_title",
        "top_video_url",
        "published_at",
    ]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f_csv:
        writer = csv.DictWriter(f_csv, fieldnames=fieldnames)
        writer.writeheader()
        for item in candidates:
            writer.writerow(item.to_csv_row())

    lines: List[str] = [
        f"# Radar de Canais Novos — `{meta.get('query', '')}` ({meta.get('format', 'all')})",
        "",
        f"- **Gerado em:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        f"- **Formato:** `{meta.get('format')}` (limite: `{meta.get('duration_rule')}`)",
        f"- **Filtros:** idade maxima `{meta.get('max_age_days')}` dias | max videos `{meta.get('max_videos')}` | media minima `{meta.get('min_avg_views'):,}` views/video",
        f"- **Idiomas e queries usadas:** {meta.get('queries_summary')}",
        f"- **Canais unicos descobertos:** `{meta.get('channels_discovered', 0)}` → passaram em idade/videos: `{meta.get('channels_prefiltered', 0)}` → **qualificados finais:** `{len(candidates)}`",
        f"- **CSV complementar:** `{csv_path.name}`",
        "",
        f"## Ranking de Canais Emergentes ({len(candidates)} encontrados)",
        "",
    ]

    if candidates:
        lines.append(
            "| # | Idioma | Canal | Idade (dias) | Videos | Inscritos | Insc/mes | Media Views (formato) | Mediana | Melhor Video |"
        )
        lines.append(
            "| ---: | :---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |"
        )
        for idx, cand in enumerate(candidates, start=1):
            top_cell = (
                f"[{_md_escape(cand.top_video_title, 48)}]({cand.top_video_url}) "
                f"({cand.top_video_views:,} / {cand.top_video_duration})"
                if cand.top_video_url
                else "-"
            )
            lines.append(
                f"| {idx} | `{cand.lang.upper()}` | [{_md_escape(cand.channel_title, 30)}]({cand.channel_url}) | "
                f"{cand.age_days:.0f} | {cand.total_videos} | {cand.subscribers:,} | "
                f"**{cand.subs_per_month:,.0f}** | **{cand.recent_format_avg_views:,.0f}** ({cand.recent_format_count}v) | "
                f"{cand.recent_format_median_views:,.0f} | {top_cell} |"
            )

        lines.append("")
        lines.append("## Notas de Curadoria (Descricao dos Canais para Filtro Anti-Ruido)")
        lines.append("")
        for idx, cand in enumerate(candidates[:20], start=1):
            handle = cand.custom_url or cand.channel_id
            desc = _md_escape(cand.description_excerpt, 200) or "_Sem descricao publica._"
            lines.append(
                f"{idx}. **{_md_escape(cand.channel_title)}** (`{handle}` | `{cand.lang.upper()}` | "
                f"`{cand.country or '--'}`): {desc}"
            )
    else:
        lines.append("_Nenhum canal atendeu aos criterios de idade, quantidade de videos e media de views._")

    lines.append("")
    lines.extend(_format_quota_block(quota))
    md_path.write_text("\n".join(lines), encoding="utf-8")
    return md_path, csv_path


def export_audit_report(
    channel: Dict[str, Any],
    meta: Dict[str, Any],
    baseline: BaselineStats,
    scored_videos: Sequence[Dict[str, Any]],
    top_audits: Sequence[Dict[str, Any]],
    quota: QuotaSummary,
    reports_dir: Optional[Path] = None,
) -> Path:
    """Gera C:\\Animated\\radar\\reports\\audit_<canal>.md pronto para modelagem."""
    out_dir = Path(reports_dir) if reports_dir is not None else DEFAULT_REPORTS_DIR
    out_dir.mkdir(parents=True, exist_ok=True)

    handle_or_title = channel.get("custom_url") or channel.get("title") or channel.get("channel_id")
    channel_slug = slugify(str(handle_or_title).lstrip("@"))
    md_path = out_dir / f"audit_{channel_slug}.md"

    subs = int(channel.get("subscriber_count", 0))
    total_vids = int(channel.get("video_count", 0))
    total_views = int(channel.get("view_count", 0))

    lines: List[str] = [
        f"# Auditoria de Canal — {_md_escape(str(channel.get('title') or ''))}",
        "",
        f"- **Gerado em:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        f"- **Canal:** [{_md_escape(str(channel.get('title') or ''))}]({channel.get('url', '')}) (`{channel.get('custom_url') or channel.get('channel_id')}`)",
        f"- **Channel ID:** `{channel.get('channel_id')}` | **Uploads Playlist:** `{channel.get('uploads_playlist_id')}`",
        f"- **Criado em:** `{channel.get('published_at')}` | **Pais:** `{channel.get('country') or '--'}`",
        f"- **Inscritos:** `{subs:,}` | **Total de videos:** `{total_vids:,}` | **Views totais:** `{total_views:,}`",
        f"- **Formato auditado:** `{meta.get('format')}` (`{meta.get('duration_rule')}`)",
        f"- **Ultimos uploads coletados:** `{meta.get('recent_fetched', 0)}` | **No formato escolhido:** `{len(scored_videos)}`",
        f"- **Mediana do canal no formato (ate 15 videos):** `{baseline.median_views:,.0f}` views (amostra: `{baseline.sample_count}` videos; media: `{baseline.mean_views:,.0f}`)",
        f"- **Amostras de video baixadas (--download-samples):** `{'SIM' if meta.get('download_samples') else 'NAO'}`",
        "",
    ]

    # Resumo rapido dos indicadores de ritmo (se disponiveis)
    wpm_values = [
        item["transcript"].words_per_minute
        for item in top_audits
        if isinstance(item.get("transcript"), TranscriptResult) and item["transcript"].words_per_minute > 0
    ]
    cut_values = [
        item["cuts"].avg_seconds_per_cut
        for item in top_audits
        if isinstance(item.get("cuts"), CutAnalysisResult) and item["cuts"].avg_seconds_per_cut > 0
    ]
    if wpm_values or cut_values:
        lines.append("## Indicadores Medidos de Ritmo (Top Outliers)")
        lines.append("")
        if wpm_values:
            avg_wpm = sum(wpm_values) / len(wpm_values)
            lines.append(f"- **Ritmo medio de fala:** `{avg_wpm:.1f}` palavras/minuto (base: `{len(wpm_values)}` transcricoes)")
        if cut_values:
            avg_cut = sum(cut_values) / len(cut_values)
            lines.append(
                f"- **Tempo medio entre cortes (`gt(scene,{meta.get('scene_threshold', 0.15):.2f})`):** "
                f"`{avg_cut:.2f}` segundos/corte (base: `{len(cut_values)}` amostras)"
            )
        lines.append("")

    # Tabela dos ultimos videos no formato ordenados por Outlier Score
    lines.append(f"## Ultimos Videos no Formato — Ranking por Outlier Score ({len(scored_videos)} videos)")
    lines.append("")
    if scored_videos:
        lines.append("| # | Outlier | Views | Duracao | Publicado em | Likes | Comentarios | Titulo |")
        lines.append("| ---: | ---: | ---: | :---: | :---: | ---: | ---: | :--- |")
        for idx, item in enumerate(scored_videos, start=1):
            pub_day = str(item.get("published_at") or "")[:10]
            lines.append(
                f"| {idx} | **{item['outlier_score']:.2f}x** | {item['view_count']:,} | "
                f"{item['duration_label']} | {pub_day} | {item['like_count']:,} | "
                f"{item['comment_count']:,} | [{_md_escape(item['title'], 75)}]({item['url']}) |"
            )
    else:
        lines.append("_Nenhum video recente correspondeu ao filtro de formato informado._")
    lines.append("")

    # Dossie detalhado dos Top Outliers
    lines.append(f"## Dossie dos Top {len(top_audits)} Outliers (Transcricoes & Ritmo)")
    lines.append("")
    for idx, entry in enumerate(top_audits, start=1):
        vid = entry["video"]
        tr: TranscriptResult = entry["transcript"]
        cuts: Optional[CutAnalysisResult] = entry.get("cuts")

        lines.append(f"### {idx}. {_md_escape(vid['title'])}")
        lines.append("")
        lines.append(f"- **URL:** {vid['url']}")
        lines.append(
            f"- **Desempenho:** `{vid['view_count']:,}` views | **Outlier Score:** `{vid['outlier_score']:.2f}x` | "
            f"**Duracao:** `{vid['duration_label']}` (`{vid['duration_seconds']}s`) | **Publicado:** `{vid['published_at'][:10]}`"
        )
        lines.append(
            f"- **Transcricao:** fonte `{tr.source}` | idioma `{tr.language}` | "
            f"`{tr.word_count}` palavras | `{tr.words_per_minute:.1f}` palavras/min"
        )
        if tr.error:
            lines.append(f"- **Aviso de transcricao:** `{tr.error}`")

        if cuts is not None:
            if cuts.error:
                lines.append(f"- **Analise de cortes:** falhou (`{cuts.error}`)")
            else:
                lines.append(
                    f"- **Ritmo visual (amostra `{cuts.sample_path}`):** "
                    f"`{cuts.total_cuts}` cortes em `{cuts.duration_seconds:.1f}s` → "
                    f"**`{cuts.avg_seconds_per_cut:.2f}` s/corte** (`{cuts.cuts_per_minute:.1f}` cortes/min; "
                    f"`{cuts.cuts_first_10s}` cortes nos primeiros 10s)"
                )

        lines.append("")
        lines.append("#### Transcricao Limpa")
        lines.append("")
        if tr.text:
            lines.append(tr.text)
        else:
            lines.append("_Transcricao indisponivel para este video._")
        lines.append("")

    lines.append("## Checklist Pronto para Modelagem Original")
    lines.append("")
    lines.append("- [ ] Gancho dos primeiros 2–5 s (Shorts) ou 30–45 s (Longos) mapeado nos Top Outliers")
    lines.append("- [ ] Estrutura de retencao e micro-revelacoes extraida (sem copiar historias/roteiros)")
    lines.append("- [ ] Padrao de titulo e promessa dominante identificado")
    lines.append("- [ ] Ritmo de fala (WPM) e ritmo de corte (s/corte) calibrados para o Blueprint Original")
    lines.append("- [ ] Virada / fechamento / loop final definido")
    lines.append("")

    lines.extend(_format_quota_block(quota))
    md_path.write_text("\n".join(lines), encoding="utf-8")
    return md_path
