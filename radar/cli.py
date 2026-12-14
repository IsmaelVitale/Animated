"""CLI do Motor Radar YouTube (Passo 1 — Achar) 100% a custo zero.

Subcomandos:
  - virais       : Descobre videos outliers recentes em PT-BR, EN e ES com arbitragem gringa.
  - canais-novos : Garimpa canais recem-criados ou enxutos explodindo em media de views e insc/mes.
  - auditar      : Audita os ultimos 30 videos de um canal via uploads (UU...), transcreve Top 3-5
                   e mede ritmo de cortes sob demanda (--download-samples).
  - quota        : Exibe o consumo diario da YouTube Data API v3 e estatisticas do cache SQLite.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

# Garante importacao limpa tanto ao rodar "python C:\Animated\radar\cli.py" quanto "python -m radar.cli"
RADAR_DIR = Path(__file__).resolve().parent
if str(RADAR_DIR) not in sys.path:
    sys.path.insert(0, str(RADAR_DIR))

from media_audit import CutAnalysisResult, download_and_analyze_cuts, extract_transcript
from metrics import (
    NewChannelCandidate,
    ViralCandidate,
    compute_channel_format_baseline,
    compute_new_channel_metrics,
    compute_video_metrics,
    parse_iso_datetime,
    tag_arbitrage_opportunities,
)
from quota_cache import DEFAULT_HARD_LIMIT, DEFAULT_WARN_LIMIT, QuotaCache
from reporters import (
    DEFAULT_REPORTS_DIR,
    export_audit_report,
    export_canais_novos_reports,
    export_virais_reports,
    slugify,
)
from yt_client import (
    YouTubeAPIError,
    YouTubeClient,
    load_radar_env,
    matches_format,
)


SAMPLES_DIR = RADAR_DIR / "samples"


def _parse_langs(langs_raw: str) -> List[str]:
    result: List[str] = []
    for piece in langs_raw.split(","):
        clean = piece.strip().lower()
        if clean and clean not in result:
            result.append(clean)
    return result or ["pt", "en", "es"]


def _resolve_queries_by_lang(
    base_query: str,
    langs: Sequence[str],
    query_pt: Optional[str],
    query_en: Optional[str],
    query_es: Optional[str],
) -> Dict[str, str]:
    overrides = {
        "pt": (query_pt or "").strip(),
        "en": (query_en or "").strip(),
        "es": (query_es or "").strip(),
    }
    resolved: Dict[str, str] = {}
    for lang in langs:
        resolved[lang] = overrides.get(lang) or base_query.strip()
    return resolved


def _describe_duration_rule(fmt: str, max_seconds: int, min_seconds: int) -> str:
    if fmt == "shorts":
        return f"1s <= duracao <= {max_seconds}s"
    if fmt == "long":
        return f"duracao >= {min_seconds}s"
    return "qualquer duracao (> 0s)"


def _create_cache_from_env(no_cache: bool) -> QuotaCache:
    env_vals = load_radar_env()
    try:
        warn_limit = int(env_vals.get("RADAR_QUOTA_WARN_LIMIT", DEFAULT_WARN_LIMIT))
    except ValueError:
        warn_limit = DEFAULT_WARN_LIMIT
    try:
        hard_limit = int(env_vals.get("RADAR_QUOTA_HARD_LIMIT", DEFAULT_HARD_LIMIT))
    except ValueError:
        hard_limit = DEFAULT_HARD_LIMIT
    return QuotaCache(
        warn_limit=warn_limit,
        hard_limit=hard_limit,
        use_cache=not no_cache,
    )


def _print_quota_footer(cache: QuotaCache) -> None:
    q = cache.get_quota_summary()
    print(
        f"[COTA] Execucao: {q.session_units_spent:,}u | "
        f"Economia cache: {q.session_units_saved:,}u ({q.session_cache_hits} hits) | "
        f"Dia ({q.quota_day}): {q.daily_units_used:,}/{q.hard_limit:,}u"
    )


def run_virais(args: argparse.Namespace) -> int:
    langs = _parse_langs(args.langs)
    queries_by_lang = _resolve_queries_by_lang(
        base_query=args.query,
        langs=langs,
        query_pt=args.query_pt,
        query_en=args.query_en,
        query_es=args.query_es,
    )

    with _create_cache_from_env(args.no_cache) as cache:
        with YouTubeClient(cache=cache) as yt:
            # 1. Busca videos recentes nos idiomas escolhidos
            # (videoDuration="short" e enviado automaticamente em yt_client quando --format shorts)
            video_origin: Dict[str, Tuple[str, str]] = {}
            ordered_video_ids: List[str] = []

            for lang in langs:
                q_str = queries_by_lang[lang]
                print(
                    f"[virais] Buscando [{lang.upper()}] query={q_str!r} "
                    f"(format={args.format}, order={args.order}, days={args.days}, max={args.max_results_per_lang})..."
                )
                ids = yt.search_videos(
                    query=q_str,
                    lang=lang,
                    days=args.days,
                    max_results=args.max_results_per_lang,
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    order=args.order,
                )
                for vid in ids:
                    if vid not in video_origin:
                        video_origin[vid] = (lang, q_str)
                        ordered_video_ids.append(vid)

            total_searched = len(ordered_video_ids)
            print(f"[virais] {total_searched} videos unicos retornados. Carregando detalhes em lote...")

            # 2. Detalhes dos videos em lotes de ate 50 IDs (1u por lote)
            video_details = yt.get_videos_by_ids(ordered_video_ids)

            # 3. AJUSTE TECNICO 2: aplicar corte de --format e --min-views ANTES de consultar
            #    channels.list e playlistItems.list (UU...), economizando tempo e cota!
            prefiltered_videos: List[Dict[str, object]] = []
            for vid in ordered_video_ids:
                video = video_details.get(vid)
                if not video:
                    continue
                if not matches_format(
                    int(video.get("duration_seconds", 0)),
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    min_seconds=args.min_seconds,
                ):
                    continue
                if int(video.get("view_count", 0)) < args.min_views:
                    continue
                prefiltered_videos.append(video)

            print(
                f"[virais] Pre-filtro (format={args.format} + views>={args.min_views:,}): "
                f"{len(prefiltered_videos)}/{total_searched} videos aprovados para calculo de mediana."
            )

            # 4. Busca metadados dos canais unicos aprovados em lotes de ate 50 IDs
            unique_channel_ids = list(
                dict.fromkeys(
                    str(v.get("channel_id") or "")
                    for v in prefiltered_videos
                    if v.get("channel_id")
                )
            )
            channels_map = yt.get_channels_by_ids(unique_channel_ids)

            # 5. Puxa uploads recentes via UU... (1u) uma unica vez por canal aprovado
            channel_recent_cache: Dict[str, List[Dict[str, object]]] = {}
            for cid in unique_channel_ids:
                ch = channels_map.get(cid)
                uploads_id = str(ch.get("uploads_playlist_id") or "") if ch else None
                channel_recent_cache[cid] = yt.get_channel_recent_videos(
                    channel_id=cid,
                    max_results=30,
                    uploads_playlist_id=uploads_id,
                )

            # 6. Calcula Outlier Score real (views / mediana dos ultimos 15 videos do mesmo formato)
            candidates: List[ViralCandidate] = []
            for video in prefiltered_videos:
                vid = str(video["video_id"])
                cid = str(video["channel_id"])
                channel = channels_map.get(cid)
                if not channel:
                    continue

                recent_videos = channel_recent_cache.get(cid, [])
                baseline = compute_channel_format_baseline(
                    recent_videos=recent_videos,
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    min_seconds=args.min_seconds,
                    exclude_video_id=vid,
                    target_count=15,
                )
                if baseline.sample_count == 0 or baseline.median_views <= 0:
                    continue

                lang, q_used = video_origin.get(vid, (langs[0], args.query))
                cand = compute_video_metrics(
                    video=video,
                    channel=channel,
                    baseline=baseline,
                    lang=lang,
                    query_used=q_used,
                )
                if cand.outlier_score >= args.min_outlier:
                    candidates.append(cand)

            # 7. Marca oportunidades de Arbitragem Gringa e ordena por Outlier Score + views/h
            tag_arbitrage_opportunities(candidates)
            candidates.sort(key=lambda c: (c.outlier_score, c.views_per_hour), reverse=True)

            quota_summary = cache.get_quota_summary()
            queries_summary = " | ".join(
                f"`{lg.upper()}`: `{q}`" for lg, q in queries_by_lang.items()
            )
            md_path, csv_path = export_virais_reports(
                candidates=candidates,
                meta={
                    "query": args.query,
                    "format": args.format,
                    "duration_rule": _describe_duration_rule(
                        args.format, args.max_seconds, args.min_seconds
                    ),
                    "days": args.days,
                    "min_views": args.min_views,
                    "min_outlier": args.min_outlier,
                    "queries_summary": queries_summary,
                    "total_searched": total_searched,
                    "passed_prefilter": len(prefiltered_videos),
                },
                quota=quota_summary,
                reports_dir=Path(args.reports_dir) if args.reports_dir else DEFAULT_REPORTS_DIR,
            )

            print(f"[virais] Concluido! {len(candidates)} outliers encontrados.")
            print(f"[virais] Relatorio MD : {md_path}")
            print(f"[virais] Relatorio CSV: {csv_path}")
            _print_quota_footer(cache)
            return 0


def run_canais_novos(args: argparse.Namespace) -> int:
    langs = _parse_langs(args.langs)
    queries_by_lang = _resolve_queries_by_lang(
        base_query=args.query,
        langs=langs,
        query_pt=args.query_pt,
        query_en=args.query_en,
        query_es=args.query_es,
    )

    with _create_cache_from_env(args.no_cache) as cache:
        with YouTubeClient(cache=cache) as yt:
            video_origin: Dict[str, Tuple[str, str]] = {}
            ordered_video_ids: List[str] = []

            for lang in langs:
                q_str = queries_by_lang[lang]
                print(
                    f"[canais-novos] Buscando [{lang.upper()}] query={q_str!r} "
                    f"(format={args.format}, order={args.order}, max_age={args.max_age_days}d, max_videos={args.max_videos})..."
                )
                ids = yt.search_videos(
                    query=q_str,
                    lang=lang,
                    days=min(args.max_age_days, 180),
                    max_results=args.max_results_per_lang,
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    order=args.order,
                )
                for vid in ids:
                    if vid not in video_origin:
                        video_origin[vid] = (lang, q_str)
                        ordered_video_ids.append(vid)

            video_details = yt.get_videos_by_ids(ordered_video_ids)

            # Mapeia canais unicos cujos videos descobertos correspondem ao formato escolhido
            channel_origin: Dict[str, Tuple[str, str]] = {}
            for vid in ordered_video_ids:
                video = video_details.get(vid)
                if not video:
                    continue
                if not matches_format(
                    int(video.get("duration_seconds", 0)),
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    min_seconds=args.min_seconds,
                ):
                    continue
                cid = str(video.get("channel_id") or "")
                if cid and cid not in channel_origin:
                    channel_origin[cid] = video_origin.get(vid, (langs[0], args.query))

            discovered_cids = list(channel_origin.keys())
            print(
                f"[canais-novos] {len(discovered_cids)} canais unicos no formato {args.format}. "
                "Carregando metadados em lote..."
            )
            channels_map = yt.get_channels_by_ids(discovered_cids)

            # Pre-filtro de idade e teto de videos ANTES de consultar playlistItems.list (UU...)
            from datetime import datetime, timezone

            now_utc = datetime.now(timezone.utc)
            prefiltered_channels: List[Dict[str, object]] = []
            for cid in discovered_cids:
                ch = channels_map.get(cid)
                if not ch:
                    continue
                total_vids = int(ch.get("video_count", 0))
                if total_vids <= 0 or total_vids > args.max_videos:
                    continue
                pub_dt = parse_iso_datetime(str(ch.get("published_at") or ""))
                if pub_dt is None:
                    continue
                age_days = max(1.0, (now_utc - pub_dt).total_seconds() / 86400.0)
                if age_days > args.max_age_days:
                    continue
                prefiltered_channels.append(ch)

            print(
                f"[canais-novos] Pre-filtro (idade<={args.max_age_days}d e videos<={args.max_videos}): "
                f"{len(prefiltered_channels)}/{len(discovered_cids)} canais aprovados para analise de uploads."
            )

            candidates: List[NewChannelCandidate] = []
            for ch in prefiltered_channels:
                cid = str(ch["channel_id"])
                uploads_id = str(ch.get("uploads_playlist_id") or "")
                recent = yt.get_channel_recent_videos(
                    channel_id=cid,
                    max_results=30,
                    uploads_playlist_id=uploads_id,
                )
                in_format = [
                    v
                    for v in recent
                    if matches_format(
                        int(v.get("duration_seconds", 0)),
                        fmt=args.format,
                        max_seconds=args.max_seconds,
                        min_seconds=args.min_seconds,
                    )
                ]
                if not in_format:
                    continue

                lang, q_used = channel_origin.get(cid, (langs[0], args.query))
                cand = compute_new_channel_metrics(
                    channel=ch,
                    recent_videos_in_format=in_format,
                    lang=lang,
                    query_used=q_used,
                    now_utc=now_utc,
                )
                if cand is None:
                    continue
                if cand.recent_format_avg_views >= args.min_avg_views:
                    candidates.append(cand)

            candidates.sort(
                key=lambda c: (c.recent_format_avg_views, c.subs_per_month),
                reverse=True,
            )

            quota_summary = cache.get_quota_summary()
            queries_summary = " | ".join(
                f"`{lg.upper()}`: `{q}`" for lg, q in queries_by_lang.items()
            )
            md_path, csv_path = export_canais_novos_reports(
                candidates=candidates,
                meta={
                    "query": args.query,
                    "format": args.format,
                    "duration_rule": _describe_duration_rule(
                        args.format, args.max_seconds, args.min_seconds
                    ),
                    "max_age_days": args.max_age_days,
                    "max_videos": args.max_videos,
                    "min_avg_views": args.min_avg_views,
                    "queries_summary": queries_summary,
                    "channels_discovered": len(discovered_cids),
                    "channels_prefiltered": len(prefiltered_channels),
                },
                quota=quota_summary,
                reports_dir=Path(args.reports_dir) if args.reports_dir else DEFAULT_REPORTS_DIR,
            )

            print(f"[canais-novos] Concluido! {len(candidates)} canais emergentes qualificados.")
            print(f"[canais-novos] Relatorio MD : {md_path}")
            print(f"[canais-novos] Relatorio CSV: {csv_path}")
            _print_quota_footer(cache)
            return 0


def run_auditar(args: argparse.Namespace) -> int:
    with _create_cache_from_env(args.no_cache) as cache:
        with YouTubeClient(cache=cache) as yt:
            print(f"[auditar] Resolvendo canal: {args.channel}")
            channel = yt.resolve_channel(args.channel)
            cid = str(channel["channel_id"])
            uploads_id = str(channel["uploads_playlist_id"])
            print(
                f"[auditar] Canal identificado: {channel['title']} ({cid}) | "
                f"Inscritos: {channel['subscriber_count']:,} | Uploads: {uploads_id}"
            )

            # Puxa os ultimos N videos via uploads (UU...) sem gastar search.list
            recent_videos = yt.get_channel_recent_videos(
                channel_id=cid,
                max_results=args.recent_count,
                uploads_playlist_id=uploads_id,
            )
            matching_videos = [
                v
                for v in recent_videos
                if matches_format(
                    int(v.get("duration_seconds", 0)),
                    fmt=args.format,
                    max_seconds=args.max_seconds,
                    min_seconds=args.min_seconds,
                )
            ]

            baseline = compute_channel_format_baseline(
                recent_videos=matching_videos,
                fmt=args.format,
                max_seconds=args.max_seconds,
                min_seconds=args.min_seconds,
                exclude_video_id=None,
                target_count=15,
            )

            scored_videos: List[Dict[str, object]] = []
            for video in matching_videos:
                item = dict(video)
                views = int(video.get("view_count", 0))
                score = (views / baseline.median_views) if baseline.median_views > 0 else 0.0
                item["outlier_score"] = round(score, 2)
                scored_videos.append(item)

            scored_videos.sort(
                key=lambda v: (float(v["outlier_score"]), int(v["view_count"])),
                reverse=True,
            )

            top_n = max(1, min(args.top, len(scored_videos)))
            top_videos = scored_videos[:top_n]

            # Define ordem de idiomas preferidos para legendas com base no pais/canal
            country = str(channel.get("country") or "").upper()
            if country in {"BR", "PT"}:
                pref_langs = ("pt", "en", "es")
            elif country in {"ES", "MX", "AR", "CO", "CL", "PE"}:
                pref_langs = ("es", "pt", "en")
            else:
                pref_langs = ("en", "pt", "es")

            channel_slug = slugify(
                str(channel.get("custom_url") or channel.get("title") or cid).lstrip("@")
            )
            sample_dir = SAMPLES_DIR / channel_slug

            top_audits: List[Dict[str, object]] = []
            for idx, vid in enumerate(top_videos, start=1):
                print(
                    f"[auditar] ({idx}/{len(top_videos)}) Transcrevendo Top Outlier: "
                    f"{vid['title'][:65]} ({vid['outlier_score']}x)..."
                )
                transcript = extract_transcript(
                    video_url=str(vid["url"]),
                    duration_seconds=int(vid["duration_seconds"]),
                    preferred_langs=pref_langs,
                    whisper_model=args.whisper_model,
                )

                cuts_result: Optional[CutAnalysisResult] = None
                if args.download_samples and idx <= args.samples_count:
                    print(
                        f"[auditar] ({idx}/{args.samples_count}) Baixando amostra e medindo cortes "
                        f"(gt(scene,{args.scene_threshold:.2f}))..."
                    )
                    cuts_result = download_and_analyze_cuts(
                        video_url=str(vid["url"]),
                        video_id=str(vid["video_id"]),
                        sample_dir=sample_dir,
                        scene_threshold=args.scene_threshold,
                    )

                top_audits.append(
                    {
                        "video": vid,
                        "transcript": transcript,
                        "cuts": cuts_result,
                    }
                )

            quota_summary = cache.get_quota_summary()
            md_path = export_audit_report(
                channel=channel,
                meta={
                    "format": args.format,
                    "duration_rule": _describe_duration_rule(
                        args.format, args.max_seconds, args.min_seconds
                    ),
                    "recent_fetched": len(recent_videos),
                    "download_samples": bool(args.download_samples),
                    "scene_threshold": args.scene_threshold,
                },
                baseline=baseline,
                scored_videos=scored_videos,
                top_audits=top_audits,
                quota=quota_summary,
                reports_dir=Path(args.reports_dir) if args.reports_dir else DEFAULT_REPORTS_DIR,
            )

            print(f"[auditar] Auditoria concluida! Relatorio salvo em: {md_path}")
            if args.download_samples:
                print(f"[auditar] Amostras salvas em: {sample_dir}")
            _print_quota_footer(cache)
            return 0


def run_quota(args: argparse.Namespace) -> int:
    with _create_cache_from_env(no_cache=False) as cache:
        if args.purge_expired:
            removed = cache.purge_expired()
            print(f"[quota] Entradas expiradas removidas do cache: {removed}")

        summary = cache.get_quota_summary()
        stats = cache.get_cache_stats()

        print("=== Radar YouTube — Cota Diaria & Cache SQLite ===")
        print(f"Dia de cota (Pacific Time) : {summary.quota_day}")
        print(
            f"Consumo diario             : {summary.daily_units_used:,} / {summary.hard_limit:,} unidades "
            f"(alerta em {summary.warn_limit:,})"
        )
        if summary.warning_triggered:
            print("STATUS                     : ALERTA — acima de 8.000 unidades hoje!")
        else:
            remaining = max(0, summary.hard_limit - summary.daily_units_used)
            print(f"STATUS                     : OK ({remaining:,} unidades restantes hoje)")

        if summary.daily_breakdown:
            print("Consumo por endpoint hoje  :")
            for endpoint, units in summary.daily_breakdown.items():
                print(f"  - {endpoint:<20}: {units:,}u")
        else:
            print("Consumo por endpoint hoje  : 0u (nenhuma chamada hoje)")

        size_kb = stats["db_size_bytes"] / 1024.0
        print(f"Banco SQLite               : {stats['db_path']} ({size_kb:.1f} KB)")
        print(
            f"Entradas no cache          : {stats['valid_entries']} validas / "
            f"{stats['expired_entries']} expiradas ({stats['total_entries']} total)"
        )
        if stats["valid_by_endpoint"]:
            for endpoint, count in stats["valid_by_endpoint"].items():
                print(f"  - {endpoint:<20}: {count} registros validos")
        return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="radar",
        description="Motor independente de pesquisa e auditoria do YouTube (Passo 1 — Achar) a custo zero.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    # Subcomando: virais
    p_virais = subparsers.add_parser(
        "virais",
        help="Descobre videos virais/outliers recentes em PT-BR, EN e ES e destaca arbitragem gringa.",
    )
    p_virais.add_argument("--query", required=True, help="Termo base de busca.")
    p_virais.add_argument("--query-pt", default=None, help="Variacao nativa opcional para PT-BR.")
    p_virais.add_argument("--query-en", default=None, help="Variacao nativa opcional para EN.")
    p_virais.add_argument("--query-es", default=None, help="Variacao nativa opcional para ES.")
    p_virais.add_argument(
        "--format",
        choices=["shorts", "long", "all"],
        default="shorts",
        help="Filtro de formato por duracao (padrao: shorts).",
    )
    p_virais.add_argument(
        "--max-seconds",
        type=int,
        default=65,
        help="Duracao maxima em segundos para --format shorts (padrao: 65; ex.: 180).",
    )
    p_virais.add_argument(
        "--min-seconds",
        type=int,
        default=180,
        help="Duracao minima em segundos para --format long (padrao: 180; ex.: 480).",
    )
    p_virais.add_argument(
        "--langs",
        default="pt,en,es",
        help="Idiomas separados por virgula (padrao: pt,en,es).",
    )
    p_virais.add_argument(
        "--days",
        type=int,
        default=14,
        help="Janela de publicacao em dias (ex.: 7, 14, 30; padrao: 14).",
    )
    p_virais.add_argument(
        "--min-views",
        type=int,
        default=30000,
        help="Minimo de visualizacoes (aplicado antes de buscar mediana do canal; padrao: 30000).",
    )
    p_virais.add_argument(
        "--min-outlier",
        type=float,
        default=3.0,
        help="Outlier Score minimo (views / mediana 15 videos; padrao: 3.0).",
    )
    p_virais.add_argument(
        "--max-results-per-lang",
        type=int,
        default=25,
        help="Maximo de resultados por idioma em search.list (1-50; padrao: 25).",
    )
    p_virais.add_argument(
        "--order",
        choices=["relevance", "viewCount"],
        default="viewCount",
        help="Ordenacao na search.list: relevance (videos relacionados ao conceito) ou viewCount (padrao: viewCount).",
    )
    p_virais.add_argument(
        "--reports-dir",
        default=None,
        help="Diretorio alternativo para salvar relatorios .md e .csv.",
    )
    p_virais.add_argument(
        "--no-cache",
        action="store_true",
        help="Ignora leitura do cache SQLite nesta execucao (consome cota nova).",
    )
    p_virais.set_defaults(func=run_virais)

    # Subcomando: canais-novos
    p_novos = subparsers.add_parser(
        "canais-novos",
        help="Filtra canais recem-criados ou com poucos videos explodindo em media de views e inscritos/mes.",
    )
    p_novos.add_argument("--query", required=True, help="Termo base de busca.")
    p_novos.add_argument("--query-pt", default=None, help="Variacao nativa opcional para PT-BR.")
    p_novos.add_argument("--query-en", default=None, help="Variacao nativa opcional para EN.")
    p_novos.add_argument("--query-es", default=None, help="Variacao nativa opcional para ES.")
    p_novos.add_argument(
        "--format",
        choices=["shorts", "long", "all"],
        default="shorts",
        help="Filtro de formato por duracao (padrao: shorts).",
    )
    p_novos.add_argument(
        "--max-seconds",
        type=int,
        default=65,
        help="Duracao maxima em segundos para --format shorts (padrao: 65).",
    )
    p_novos.add_argument(
        "--min-seconds",
        type=int,
        default=180,
        help="Duracao minima em segundos para --format long (padrao: 180).",
    )
    p_novos.add_argument(
        "--langs",
        default="pt,en,es",
        help="Idiomas separados por virgula (padrao: pt,en,es).",
    )
    p_novos.add_argument(
        "--max-age-days",
        type=int,
        default=180,
        help="Idade maxima do canal em dias (padrao: 180).",
    )
    p_novos.add_argument(
        "--max-videos",
        type=int,
        default=50,
        help="Maximo de videos publicados no canal (padrao: 50).",
    )
    p_novos.add_argument(
        "--min-avg-views",
        type=int,
        default=20000,
        help="Media minima de views por video no formato escolhido (padrao: 20000).",
    )
    p_novos.add_argument(
        "--max-results-per-lang",
        type=int,
        default=25,
        help="Maximo de resultados por idioma em search.list (1-50; padrao: 25).",
    )
    p_novos.add_argument(
        "--order",
        choices=["relevance", "viewCount"],
        default="viewCount",
        help="Ordenacao na search.list: relevance (canais/videos relacionados ao conceito) ou viewCount (padrao: viewCount).",
    )
    p_novos.add_argument(
        "--reports-dir",
        default=None,
        help="Diretorio alternativo para salvar relatorios .md e .csv.",
    )
    p_novos.add_argument(
        "--no-cache",
        action="store_true",
        help="Ignora leitura do cache SQLite nesta execucao.",
    )
    p_novos.set_defaults(func=run_canais_novos)

    # Subcomando: auditar
    p_auditar = subparsers.add_parser(
        "auditar",
        help="Audita os ultimos 30 videos de um canal via uploads (UU...), transcreve Top Outliers e mede cortes.",
    )
    p_auditar.add_argument(
        "--channel",
        required=True,
        help="URL do canal, @handle ou channel_id (UC...).",
    )
    p_auditar.add_argument(
        "--format",
        choices=["shorts", "long", "all"],
        default="all",
        help="Filtro de formato para analise do canal (padrao: all).",
    )
    p_auditar.add_argument(
        "--max-seconds",
        type=int,
        default=65,
        help="Duracao maxima em segundos para --format shorts (padrao: 65).",
    )
    p_auditar.add_argument(
        "--min-seconds",
        type=int,
        default=180,
        help="Duracao minima em segundos para --format long (padrao: 180).",
    )
    p_auditar.add_argument(
        "--top",
        type=int,
        default=5,
        help="Quantidade de Top Outliers para extrair transcricao (padrao: 5).",
    )
    p_auditar.add_argument(
        "--recent-count",
        type=int,
        default=30,
        help="Quantidade de uploads recentes do canal via UU... (padrao: 30).",
    )
    p_auditar.add_argument(
        "--download-samples",
        action="store_true",
        help="Quando ativo, baixa os Top 2 videos em radar/samples/<canal>/ e mede segundos/corte.",
    )
    p_auditar.add_argument(
        "--samples-count",
        type=int,
        default=2,
        help="Quantidade de amostras a baixar quando --download-samples estiver ativo (padrao: 2).",
    )
    p_auditar.add_argument(
        "--scene-threshold",
        type=float,
        default=0.15,
        help="Limiar de mudanca de cena FFmpeg gt(scene,X) (padrao: 0.15).",
    )
    p_auditar.add_argument(
        "--whisper-model",
        default="small",
        help="Modelo faster-whisper offline para fallback sem legendas (padrao: small).",
    )
    p_auditar.add_argument(
        "--reports-dir",
        default=None,
        help="Diretorio alternativo para salvar audit_<canal>.md.",
    )
    p_auditar.add_argument(
        "--no-cache",
        action="store_true",
        help="Ignora leitura do cache SQLite nesta execucao.",
    )
    p_auditar.set_defaults(func=run_auditar)

    # Subcomando: quota
    p_quota = subparsers.add_parser(
        "quota",
        help="Exibe consumo diario da YouTube Data API v3 e estatisticas do cache SQLite (0 unidades).",
    )
    p_quota.add_argument(
        "--purge-expired",
        action="store_true",
        help="Remove entradas vencidas do cache.db.",
    )
    p_quota.set_defaults(func=run_quota)

    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return int(args.func(args))
    except YouTubeAPIError as exc:
        print(f"[ERRO YOUTUBE API] {exc}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("\n[INTERROMPIDO] Execucao cancelada pelo usuario.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
