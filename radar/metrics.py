"""Metricas de Outlier Score real, velocidade de tracao, canais novos e arbitragem gringa."""

from __future__ import annotations

import statistics
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Sequence

from yt_client import matches_format


def parse_iso_datetime(dt_str: Optional[str]) -> Optional[datetime]:
    """Converte timestamp ISO 8601 da YouTube API (ex.: 2026-10-01T15:00:00Z) para UTC."""
    if not dt_str:
        return None
    clean = dt_str.strip()
    if clean.endswith("Z"):
        clean = clean[:-1] + "+00:00"
    try:
        parsed = datetime.fromisoformat(clean)
        if parsed.tzinfo is None:
            return parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)
    except ValueError:
        return None


@dataclass
class BaselineStats:
    median_views: float
    mean_views: float
    sample_count: int
    format_name: str


@dataclass
class ViralCandidate:
    video_id: str
    title: str
    url: str
    channel_id: str
    channel_title: str
    channel_url: str
    lang: str
    query_used: str
    published_at: str
    age_hours: float
    duration_seconds: int
    duration_label: str
    views: int
    likes: int
    comments: int
    channel_subscribers: int
    channel_video_count: int
    channel_median_views: float
    baseline_sample_count: int
    outlier_score: float
    views_per_hour: float
    views_per_subscriber: float
    arbitrage_flag: str = "N/A"
    arbitrage_note: str = ""

    def to_csv_row(self) -> Dict[str, Any]:
        return {
            "lang": self.lang,
            "query_used": self.query_used,
            "arbitrage_flag": self.arbitrage_flag,
            "arbitrage_note": self.arbitrage_note,
            "outlier_score": round(self.outlier_score, 2),
            "views": self.views,
            "channel_median_views": round(self.channel_median_views, 1),
            "baseline_sample_count": self.baseline_sample_count,
            "views_per_hour": round(self.views_per_hour, 1),
            "views_per_subscriber": round(self.views_per_subscriber, 2),
            "duration_seconds": self.duration_seconds,
            "duration_label": self.duration_label,
            "age_hours": round(self.age_hours, 1),
            "published_at": self.published_at,
            "title": self.title,
            "video_id": self.video_id,
            "url": self.url,
            "channel_title": self.channel_title,
            "channel_id": self.channel_id,
            "channel_url": self.channel_url,
            "channel_subscribers": self.channel_subscribers,
            "channel_video_count": self.channel_video_count,
            "likes": self.likes,
            "comments": self.comments,
        }


@dataclass
class NewChannelCandidate:
    channel_id: str
    channel_title: str
    channel_url: str
    custom_url: str
    country: str
    lang: str
    query_used: str
    published_at: str
    age_days: float
    age_months: float
    subscribers: int
    subs_per_month: float
    total_videos: int
    total_views: int
    overall_avg_views: float
    recent_format_count: int
    recent_format_avg_views: float
    recent_format_median_views: float
    top_video_title: str
    top_video_views: int
    top_video_duration: str
    top_video_url: str
    description_excerpt: str

    def to_csv_row(self) -> Dict[str, Any]:
        return {
            "lang": self.lang,
            "query_used": self.query_used,
            "channel_title": self.channel_title,
            "custom_url": self.custom_url,
            "channel_id": self.channel_id,
            "channel_url": self.channel_url,
            "country": self.country,
            "age_days": round(self.age_days, 1),
            "total_videos": self.total_videos,
            "subscribers": self.subscribers,
            "subs_per_month": round(self.subs_per_month, 1),
            "recent_format_count": self.recent_format_count,
            "recent_format_avg_views": round(self.recent_format_avg_views, 1),
            "recent_format_median_views": round(self.recent_format_median_views, 1),
            "overall_avg_views": round(self.overall_avg_views, 1),
            "total_views": self.total_views,
            "top_video_views": self.top_video_views,
            "top_video_duration": self.top_video_duration,
            "top_video_title": self.top_video_title,
            "top_video_url": self.top_video_url,
            "published_at": self.published_at,
        }


def compute_channel_format_baseline(
    recent_videos: Sequence[Dict[str, Any]],
    fmt: str,
    max_seconds: int = 65,
    min_seconds: int = 180,
    exclude_video_id: Optional[str] = None,
    target_count: int = 15,
) -> BaselineStats:
    """Calcula a mediana de views dos ultimos 15 videos do mesmo formato no canal."""
    matching = [
        video
        for video in recent_videos
        if matches_format(
            int(video.get("duration_seconds", 0)),
            fmt=fmt,
            max_seconds=max_seconds,
            min_seconds=min_seconds,
        )
    ]

    if exclude_video_id:
        without_target = [v for v in matching if v.get("video_id") != exclude_video_id]
        sample_videos = without_target[:target_count] if len(without_target) >= 3 else matching[:target_count]
    else:
        sample_videos = matching[:target_count]

    if not sample_videos:
        return BaselineStats(
            median_views=0.0,
            mean_views=0.0,
            sample_count=0,
            format_name=fmt,
        )

    view_values = [int(v.get("view_count", 0)) for v in sample_videos]
    return BaselineStats(
        median_views=float(statistics.median(view_values)),
        mean_views=float(statistics.mean(view_values)),
        sample_count=len(view_values),
        format_name=fmt,
    )


def compute_video_metrics(
    video: Dict[str, Any],
    channel: Dict[str, Any],
    baseline: BaselineStats,
    lang: str,
    query_used: str,
    now_utc: Optional[datetime] = None,
) -> ViralCandidate:
    """Computa Outlier Score real, views/hora e views/inscritos para um video."""
    now = now_utc or datetime.now(timezone.utc)
    pub_dt = parse_iso_datetime(video.get("published_at"))
    if pub_dt is not None:
        age_hours = max(1.0, (now - pub_dt).total_seconds() / 3600.0)
    else:
        age_hours = 24.0

    views = int(video.get("view_count", 0))
    subs = int(channel.get("subscriber_count", 0))
    median_views = baseline.median_views

    outlier_score = (views / median_views) if median_views > 0 else 0.0
    views_per_hour = views / age_hours
    views_per_subscriber = (views / subs) if subs > 0 else float(views)

    return ViralCandidate(
        video_id=str(video.get("video_id") or ""),
        title=str(video.get("title") or ""),
        url=str(video.get("url") or ""),
        channel_id=str(video.get("channel_id") or ""),
        channel_title=str(channel.get("title") or video.get("channel_title") or ""),
        channel_url=str(channel.get("url") or ""),
        lang=lang.lower().strip(),
        query_used=query_used,
        published_at=str(video.get("published_at") or ""),
        age_hours=age_hours,
        duration_seconds=int(video.get("duration_seconds", 0)),
        duration_label=str(video.get("duration_label") or "0:00"),
        views=views,
        likes=int(video.get("like_count", 0)),
        comments=int(video.get("comment_count", 0)),
        channel_subscribers=subs,
        channel_video_count=int(channel.get("video_count", 0)),
        channel_median_views=median_views,
        baseline_sample_count=baseline.sample_count,
        outlier_score=outlier_score,
        views_per_hour=views_per_hour,
        views_per_subscriber=views_per_subscriber,
    )


def tag_arbitrage_opportunities(candidates: List[ViralCandidate]) -> List[ViralCandidate]:
    """Marca oportunidades de Arbitragem Gringa (EN/ES -> PT-BR) comparando com o benchmark PT."""
    pt_candidates = [c for c in candidates if c.lang == "pt"]
    pt_count = len(pt_candidates)
    pt_median_vph = (
        float(statistics.median([c.views_per_hour for c in pt_candidates]))
        if pt_candidates
        else 0.0
    )

    for cand in candidates:
        if cand.lang == "pt":
            cand.arbitrage_flag = "PT-BR"
            cand.arbitrage_note = "Mercado local (referencia PT-BR)"
            continue

        if cand.lang in {"en", "es"}:
            strong_outlier = cand.outlier_score >= 5.0
            very_fast = cand.views_per_hour >= max(500.0, pt_median_vph * 1.25)
            viral_over_subs = cand.views_per_subscriber >= 2.0

            if (strong_outlier and very_fast) or (cand.outlier_score >= 7.0) or (
                pt_count <= 2 and cand.outlier_score >= 3.5 and viral_over_subs
            ):
                cand.arbitrage_flag = "ALTA"
                if pt_count == 0:
                    cand.arbitrage_note = (
                        f"Explodiu em {cand.lang.upper()} ({cand.outlier_score:.1f}x) "
                        "com zero outliers equivalentes em PT-BR nesta varredura"
                    )
                else:
                    cand.arbitrage_note = (
                        f"Forte em {cand.lang.upper()} ({cand.outlier_score:.1f}x, "
                        f"{cand.views_per_hour:,.0f} v/h) — alto potencial para PT-BR"
                    )
            elif cand.outlier_score >= 3.5 or viral_over_subs:
                cand.arbitrage_flag = "MEDIA"
                cand.arbitrage_note = (
                    f"Bom sinal em {cand.lang.upper()} ({cand.outlier_score:.1f}x); "
                    "validar adaptacao cultural para PT-BR"
                )
            else:
                cand.arbitrage_flag = "BAIXA"
                cand.arbitrage_note = f"Tracao moderada em {cand.lang.upper()}"
        else:
            cand.arbitrage_flag = "EXTERNO"
            cand.arbitrage_note = f"Mercado {cand.lang.upper()}"

    return candidates


def compute_new_channel_metrics(
    channel: Dict[str, Any],
    recent_videos_in_format: Sequence[Dict[str, Any]],
    lang: str,
    query_used: str,
    now_utc: Optional[datetime] = None,
) -> Optional[NewChannelCandidate]:
    """Computa metricas de crescimento acelerado para canais novos/enxutos."""
    now = now_utc or datetime.now(timezone.utc)
    pub_dt = parse_iso_datetime(channel.get("published_at"))
    if pub_dt is None:
        return None

    age_days = max(1.0, (now - pub_dt).total_seconds() / 86400.0)
    age_months = max(1.0 / 30.0, age_days / 30.4375)

    subs = int(channel.get("subscriber_count", 0))
    total_videos = int(channel.get("video_count", 0))
    total_views = int(channel.get("view_count", 0))
    overall_avg = (total_views / total_videos) if total_videos > 0 else 0.0
    subs_per_month = subs / max(0.5, age_months)

    format_views = [int(v.get("view_count", 0)) for v in recent_videos_in_format]
    recent_avg = float(statistics.mean(format_views)) if format_views else 0.0
    recent_median = float(statistics.median(format_views)) if format_views else 0.0

    top_video = max(
        recent_videos_in_format,
        key=lambda v: int(v.get("view_count", 0)),
        default=None,
    )
    desc_clean = " ".join(str(channel.get("description") or "").split())

    return NewChannelCandidate(
        channel_id=str(channel.get("channel_id") or ""),
        channel_title=str(channel.get("title") or ""),
        channel_url=str(channel.get("url") or ""),
        custom_url=str(channel.get("custom_url") or ""),
        country=str(channel.get("country") or ""),
        lang=lang.lower().strip(),
        query_used=query_used,
        published_at=str(channel.get("published_at") or ""),
        age_days=age_days,
        age_months=age_months,
        subscribers=subs,
        subs_per_month=subs_per_month,
        total_videos=total_videos,
        total_views=total_views,
        overall_avg_views=overall_avg,
        recent_format_count=len(recent_videos_in_format),
        recent_format_avg_views=recent_avg,
        recent_format_median_views=recent_median,
        top_video_title=str(top_video.get("title") or "") if top_video else "",
        top_video_views=int(top_video.get("view_count", 0)) if top_video else 0,
        top_video_duration=str(top_video.get("duration_label") or "") if top_video else "",
        top_video_url=str(top_video.get("url") or "") if top_video else "",
        description_excerpt=desc_clean[:240],
    )
