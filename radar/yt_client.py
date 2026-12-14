"""Cliente gratuito da YouTube Data API v3 com lotes de ate 50 IDs e cache SQLite.

Caracteristicas principais:
- Le YOUTUBE_API_KEY exclusivamente de C:\\Animated\\.env (nunca hardcoded).
- Lotes de ate 50 IDs em videos.list e channels.list com cache individual por ID.
- Conversao de channel_id (UC...) para uploads_playlist_id (UU...) usando playlistItems.list (1u).
- Parser ISO 8601 de duracao suportando --format shorts|long|all.
- Envio automatico de videoDuration='short' em search.list quando --format shorts esta ativo.
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence
from urllib.parse import urlparse

import requests
from dotenv import dotenv_values

from quota_cache import (
    DEFAULT_HARD_LIMIT,
    DEFAULT_TTLS,
    DEFAULT_WARN_LIMIT,
    QuotaCache,
    build_cache_key,
)


ANIMATED_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE_PATH = ANIMATED_ROOT / ".env"
YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3"
MAX_BATCH_SIZE = 50

LANG_REGION_DEFAULTS: Dict[str, str] = {
    "pt": "BR",
    "en": "US",
    "es": "MX",
}

ISO8601_DURATION_RE = re.compile(
    r"^P(?:(?P<days>\d+)D)?(?:T(?:(?P<hours>\d+)H)?(?:(?P<minutes>\d+)M)?(?:(?P<seconds>\d+)S)?)?$"
)


API_KEY_PARAM_RE = re.compile(r"(key=)[^&\s'\"\\)]+")


def _redact_api_key(text: str, api_key: str = "") -> str:
    """Mascara a YOUTUBE_API_KEY em mensagens de erro e URLs para nunca vazar em logs."""
    redacted = API_KEY_PARAM_RE.sub(r"\1***", str(text))
    if api_key:
        redacted = redacted.replace(api_key, "***")
    return redacted


class YouTubeAPIError(RuntimeError):
    """Erro retornado pela YouTube Data API v3 ou configuracao ausente."""


def load_radar_env(env_path: Optional[Path] = None) -> Dict[str, str]:
    """Carrega variaveis exclusivamente do arquivo C:\\Animated\\.env."""
    target = Path(env_path) if env_path is not None else ENV_FILE_PATH
    if not target.exists():
        return {}
    raw = dotenv_values(target)
    return {str(k): str(v).strip() for k, v in raw.items() if k and v is not None}


def require_youtube_api_key(env_path: Optional[Path] = None) -> str:
    """Le YOUTUBE_API_KEY estritamente de C:\\Animated\\.env e valida preenchimento."""
    target = Path(env_path) if env_path is not None else ENV_FILE_PATH
    values = load_radar_env(target)
    api_key = values.get("YOUTUBE_API_KEY", "").strip()

    if not api_key or api_key.lower() in {
        "coloque_sua_chave_aqui",
        "your_api_key_here",
        "changeme",
    }:
        raise YouTubeAPIError(
            f"YOUTUBE_API_KEY nao encontrada ou nao preenchida em {target}.\n"
            f"Copie {ANIMATED_ROOT / '.env.example'} para {target} e adicione sua chave "
            "gratuita da YouTube Data API v3."
        )
    return api_key


def parse_iso8601_duration(duration_str: Optional[str]) -> int:
    """Converte duracao ISO 8601 (ex.: PT1M5S, PT45S, PT12M30S) para segundos."""
    if not duration_str or not isinstance(duration_str, str):
        return 0
    match = ISO8601_DURATION_RE.match(duration_str.strip())
    if not match:
        return 0
    days = int(match.group("days") or 0)
    hours = int(match.group("hours") or 0)
    minutes = int(match.group("minutes") or 0)
    seconds = int(match.group("seconds") or 0)
    return (days * 86400) + (hours * 3600) + (minutes * 60) + seconds


def format_duration_hms(seconds: int) -> str:
    """Formata segundos inteiros em MM:SS ou HH:MM:SS para leitura humana."""
    total = max(0, int(seconds))
    hours, rem = divmod(total, 3600)
    minutes, secs = divmod(rem, 60)
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def matches_format(
    duration_seconds: int,
    fmt: str,
    max_seconds: int = 65,
    min_seconds: int = 180,
) -> bool:
    """Avalia se a duracao em segundos atende ao formato shorts, long ou all."""
    normalized_fmt = fmt.lower().strip()
    if duration_seconds <= 0:
        return False
    if normalized_fmt == "shorts":
        return 1 <= duration_seconds <= max_seconds
    if normalized_fmt == "long":
        return duration_seconds >= min_seconds
    if normalized_fmt == "all":
        return True
    raise ValueError(f"Formato invalido: {fmt!r}. Use 'shorts', 'long' ou 'all'.")


def channel_id_to_uploads_playlist(channel_id: str) -> str:
    """Converte channel_id (UC...) para uploads_playlist_id (UU...)."""
    cid = channel_id.strip()
    if cid.startswith("UC") and len(cid) > 2:
        return "UU" + cid[2:]
    return cid


def _chunked(items: Sequence[str], size: int) -> Iterable[List[str]]:
    for idx in range(0, len(items), size):
        yield list(items[idx : idx + size])


def _dedupe_preserve_order(items: Iterable[str]) -> List[str]:
    seen = set()
    result: List[str] = []
    for item in items:
        clean = item.strip()
        if clean and clean not in seen:
            seen.add(clean)
            result.append(clean)
    return result


def _safe_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def normalize_video_item(item: Dict[str, Any]) -> Dict[str, Any]:
    """Normaliza objeto bruto de videos.list para dicionario plano e consistente."""
    vid = str(item.get("id", "")).strip()
    snippet = item.get("snippet") or {}
    content = item.get("contentDetails") or {}
    stats = item.get("statistics") or {}

    duration_iso = str(content.get("duration") or "")
    duration_sec = parse_iso8601_duration(duration_iso)
    thumbnails = snippet.get("thumbnails") or {}
    thumb_url = (
        (thumbnails.get("high") or {}).get("url")
        or (thumbnails.get("medium") or {}).get("url")
        or (thumbnails.get("default") or {}).get("url")
        or ""
    )

    return {
        "video_id": vid,
        "title": str(snippet.get("title") or "").strip(),
        "description": str(snippet.get("description") or "").strip(),
        "channel_id": str(snippet.get("channelId") or "").strip(),
        "channel_title": str(snippet.get("channelTitle") or "").strip(),
        "published_at": str(snippet.get("publishedAt") or "").strip(),
        "duration_iso": duration_iso,
        "duration_seconds": duration_sec,
        "duration_label": format_duration_hms(duration_sec),
        "view_count": _safe_int(stats.get("viewCount"), 0),
        "like_count": _safe_int(stats.get("likeCount"), 0),
        "comment_count": _safe_int(stats.get("commentCount"), 0),
        "default_audio_language": str(snippet.get("defaultAudioLanguage") or "").strip(),
        "default_language": str(snippet.get("defaultLanguage") or "").strip(),
        "category_id": str(snippet.get("categoryId") or "").strip(),
        "tags": list(snippet.get("tags") or []),
        "thumbnail_url": str(thumb_url),
        "url": f"https://www.youtube.com/watch?v={vid}" if vid else "",
        "is_short_url": f"https://www.youtube.com/shorts/{vid}" if vid else "",
    }


def normalize_channel_item(item: Dict[str, Any]) -> Dict[str, Any]:
    """Normaliza objeto bruto de channels.list para dicionario plano e consistente."""
    cid = str(item.get("id", "")).strip()
    snippet = item.get("snippet") or {}
    stats = item.get("statistics") or {}
    content = item.get("contentDetails") or {}
    related = content.get("relatedPlaylists") or {}

    uploads_id = str(related.get("uploads") or "").strip() or channel_id_to_uploads_playlist(cid)
    custom_url = str(snippet.get("customUrl") or "").strip()
    if custom_url.startswith("@"):
        channel_url = f"https://www.youtube.com/{custom_url}"
    elif custom_url:
        channel_url = f"https://www.youtube.com/{custom_url.lstrip('/')}"
    else:
        channel_url = f"https://www.youtube.com/channel/{cid}" if cid else ""

    return {
        "channel_id": cid,
        "title": str(snippet.get("title") or "").strip(),
        "description": str(snippet.get("description") or "").strip(),
        "custom_url": custom_url,
        "published_at": str(snippet.get("publishedAt") or "").strip(),
        "country": str(snippet.get("country") or "").strip(),
        "subscriber_count": _safe_int(stats.get("subscriberCount"), 0),
        "hidden_subscriber_count": bool(stats.get("hiddenSubscriberCount", False)),
        "video_count": _safe_int(stats.get("videoCount"), 0),
        "view_count": _safe_int(stats.get("viewCount"), 0),
        "uploads_playlist_id": uploads_id,
        "url": channel_url,
    }


class YouTubeClient:
    """Cliente da YouTube Data API v3 com cache SQLite e economia maxima de cota."""

    def __init__(
        self,
        cache: Optional[QuotaCache] = None,
        env_path: Optional[Path] = None,
        timeout_seconds: int = 25,
    ) -> None:
        env_values = load_radar_env(env_path)
        self.api_key = require_youtube_api_key(env_path)
        self.timeout_seconds = timeout_seconds
        self.session = requests.Session()
        self.session.headers.update({"Accept": "application/json"})

        if cache is not None:
            self.cache = cache
            self._owns_cache = False
        else:
            warn_limit = _safe_int(env_values.get("RADAR_QUOTA_WARN_LIMIT"), DEFAULT_WARN_LIMIT)
            hard_limit = _safe_int(env_values.get("RADAR_QUOTA_HARD_LIMIT"), DEFAULT_HARD_LIMIT)
            self.cache = QuotaCache(warn_limit=warn_limit, hard_limit=hard_limit)
            self._owns_cache = True

    def close(self) -> None:
        self.session.close()
        if self._owns_cache:
            self.cache.close()

    def __enter__(self) -> "YouTubeClient":
        return self

    def __exit__(self, exc_type: Any, exc_val: Any, exc_tb: Any) -> None:
        self.close()

    def _api_get(self, resource: str, params: Dict[str, Any], cost_key: str) -> Dict[str, Any]:
        """Executa requisicao GET na YouTube Data API v3 e registra a cota."""
        url = f"{YOUTUBE_API_BASE}/{resource}"
        req_params = dict(params)
        req_params["key"] = self.api_key

        last_error: Optional[Exception] = None
        for attempt in range(3):
            try:
                response = self.session.get(
                    url,
                    params=req_params,
                    timeout=self.timeout_seconds,
                )
            except requests.RequestException as exc:
                last_error = exc
                if attempt < 2:
                    time.sleep(1.5 * (attempt + 1))
                    continue
                safe_msg = _redact_api_key(str(exc), self.api_key)
                raise YouTubeAPIError(f"Erro de rede ao chamar {cost_key}: {safe_msg}") from None

            if response.status_code == 200:
                self.cache.record_quota_usage(cost_key)
                return response.json()

            if response.status_code in {429, 500, 502, 503, 504} and attempt < 2:
                time.sleep(2.0 * (attempt + 1))
                continue

            error_reason = ""
            error_message = response.text[:500]
            try:
                err_json = response.json()
                err_obj = err_json.get("error") or {}
                error_message = str(err_obj.get("message") or error_message)
                errors_list = err_obj.get("errors") or []
                if errors_list:
                    error_reason = str(errors_list[0].get("reason") or "")
            except ValueError:
                pass

            if error_reason == "quotaExceeded":
                raise YouTubeAPIError(
                    "Cota diaria da YouTube Data API v3 esgotada (403 quotaExceeded). "
                    "Aguarde o proximo reset diario ou reutilize dados em cache."
                )

            safe_err = _redact_api_key(error_message, self.api_key)
            raise YouTubeAPIError(
                f"YouTube API erro HTTP {response.status_code} em {cost_key} "
                f"({error_reason or 'unknown'}): {safe_err}"
            )

        safe_last = _redact_api_key(str(last_error), self.api_key)
        raise YouTubeAPIError(f"Falha ao chamar {cost_key}: {safe_last}")

    def search_videos(
        self,
        query: str,
        lang: str = "pt",
        days: Optional[int] = None,
        max_results: int = 25,
        fmt: str = "all",
        max_seconds: int = 65,
        order: str = "viewCount",
        region_code: Optional[str] = None,
    ) -> List[str]:
        """Busca IDs de videos recentes via search.list (100 unidades, cache 24h).

        Quando fmt == 'shorts' (e max_seconds <= 240), envia videoDuration='short'
        diretamente na requisicao da API para maximizar o retorno de Shorts reais.
        """
        clamped_max = max(1, min(50, int(max_results)))
        params: Dict[str, Any] = {
            "part": "id",
            "type": "video",
            "q": query.strip(),
            "maxResults": clamped_max,
            "order": order,
        }

        clean_lang = lang.strip().lower()
        if clean_lang:
            params["relevanceLanguage"] = clean_lang
            resolved_region = region_code or LANG_REGION_DEFAULTS.get(clean_lang)
            if resolved_region:
                params["regionCode"] = resolved_region

        if days is not None and days > 0:
            # Arredonda para a hora cheia UTC para maximizar acertos de cache dentro do dia.
            cutoff = datetime.now(timezone.utc) - timedelta(days=int(days))
            cutoff_rounded = cutoff.replace(minute=0, second=0, microsecond=0)
            params["publishedAfter"] = cutoff_rounded.strftime("%Y-%m-%dT%H:%M:%SZ")

        # Ajuste tecnico 1: otimiza busca de Shorts diretamente na YouTube Data API v3.
        if fmt.lower().strip() == "shorts" and max_seconds <= 240:
            params["videoDuration"] = "short"

        cache_key = build_cache_key("search.list", params)
        cached = self.cache.get(cache_key, endpoint="search.list")
        if cached is not None:
            return list(cached)

        data = self._api_get("search", params=params, cost_key="search.list")
        video_ids: List[str] = []
        for item in data.get("items") or []:
            vid = str((item.get("id") or {}).get("videoId") or "").strip()
            if vid:
                video_ids.append(vid)

        deduped = _dedupe_preserve_order(video_ids)
        self.cache.set(
            cache_key,
            endpoint="search.list",
            payload=deduped,
            ttl_seconds=DEFAULT_TTLS["search.list"],
        )
        return deduped

    def get_videos_by_ids(self, video_ids: Sequence[str]) -> Dict[str, Dict[str, Any]]:
        """Busca metadados e estatisticas de videos em lotes de ate 50 IDs (1u/lote)."""
        unique_ids = _dedupe_preserve_order(video_ids)
        if not unique_ids:
            return {}

        results: Dict[str, Dict[str, Any]] = {}
        missing_ids: List[str] = []
        cached_count = 0

        for vid in unique_ids:
            item_key = f"video_item::{vid}"
            cached_item = self.cache.get_raw_without_hit_accounting(item_key)
            if cached_item is not None:
                results[vid] = cached_item
                cached_count += 1
            else:
                missing_ids.append(vid)

        if cached_count > 0:
            saved_batches = max(1, math.ceil(cached_count / MAX_BATCH_SIZE))
            self.cache.record_saved_units("videos.list", calls_saved=saved_batches)

        for batch in _chunked(missing_ids, MAX_BATCH_SIZE):
            params = {
                "part": "snippet,contentDetails,statistics",
                "id": ",".join(batch),
                "maxResults": MAX_BATCH_SIZE,
            }
            data = self._api_get("videos", params=params, cost_key="videos.list")
            for raw_item in data.get("items") or []:
                normalized = normalize_video_item(raw_item)
                vid = normalized["video_id"]
                if vid:
                    results[vid] = normalized
                    self.cache.set(
                        f"video_item::{vid}",
                        endpoint="videos.list",
                        payload=normalized,
                        ttl_seconds=DEFAULT_TTLS["videos.list"],
                    )

        return results

    def get_channels_by_ids(self, channel_ids: Sequence[str]) -> Dict[str, Dict[str, Any]]:
        """Busca metadados de canais em lotes de ate 50 IDs (1u/lote, cache 7 dias)."""
        unique_ids = _dedupe_preserve_order(channel_ids)
        if not unique_ids:
            return {}

        results: Dict[str, Dict[str, Any]] = {}
        missing_ids: List[str] = []
        cached_count = 0

        for cid in unique_ids:
            item_key = f"channel_item::{cid}"
            cached_item = self.cache.get_raw_without_hit_accounting(item_key)
            if cached_item is not None:
                results[cid] = cached_item
                cached_count += 1
            else:
                missing_ids.append(cid)

        if cached_count > 0:
            saved_batches = max(1, math.ceil(cached_count / MAX_BATCH_SIZE))
            self.cache.record_saved_units("channels.list", calls_saved=saved_batches)

        for batch in _chunked(missing_ids, MAX_BATCH_SIZE):
            params = {
                "part": "snippet,statistics,contentDetails",
                "id": ",".join(batch),
                "maxResults": MAX_BATCH_SIZE,
            }
            data = self._api_get("channels", params=params, cost_key="channels.list")
            for raw_item in data.get("items") or []:
                normalized = normalize_channel_item(raw_item)
                cid = normalized["channel_id"]
                if cid:
                    results[cid] = normalized
                    self.cache.set(
                        f"channel_item::{cid}",
                        endpoint="channels.list",
                        payload=normalized,
                        ttl_seconds=DEFAULT_TTLS["channels.list"],
                    )

        return results

    def get_playlist_video_ids(
        self,
        playlist_id: str,
        max_results: int = 30,
    ) -> List[str]:
        """Lista os videos mais recentes de uma playlist (ex.: UU...) usando 1u por pagina."""
        target_count = max(1, min(150, int(max_results)))
        cache_key = build_cache_key(
            "playlistItems.list",
            {"playlistId": playlist_id.strip(), "maxResults": target_count},
        )
        cached = self.cache.get(cache_key, endpoint="playlistItems.list")
        if cached is not None:
            return list(cached)

        collected: List[str] = []
        next_page_token: Optional[str] = None

        while len(collected) < target_count:
            page_size = min(MAX_BATCH_SIZE, target_count - len(collected))
            params: Dict[str, Any] = {
                "part": "contentDetails",
                "playlistId": playlist_id.strip(),
                "maxResults": page_size,
            }
            if next_page_token:
                params["pageToken"] = next_page_token

            try:
                data = self._api_get(
                    "playlistItems",
                    params=params,
                    cost_key="playlistItems.list",
                )
            except YouTubeAPIError as exc:
                # Playlists vazias ou privadas retornam 404 playlistNotFound.
                if "404" in str(exc) or "playlistNotFound" in str(exc):
                    break
                raise

            for item in data.get("items") or []:
                vid = str((item.get("contentDetails") or {}).get("videoId") or "").strip()
                if vid:
                    collected.append(vid)

            next_page_token = data.get("nextPageToken")
            if not next_page_token:
                break

        deduped = _dedupe_preserve_order(collected)[:target_count]
        self.cache.set(
            cache_key,
            endpoint="playlistItems.list",
            payload=deduped,
            ttl_seconds=DEFAULT_TTLS["playlistItems.list"],
        )
        return deduped

    def get_channel_recent_videos(
        self,
        channel_id: str,
        max_results: int = 30,
        uploads_playlist_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Puxa os ultimos videos de um canal via uploads (UU...) sem gastar search.list."""
        playlist_id = (
            uploads_playlist_id.strip()
            if uploads_playlist_id
            else channel_id_to_uploads_playlist(channel_id)
        )
        video_ids = self.get_playlist_video_ids(playlist_id, max_results=max_results)
        if not video_ids:
            return []

        video_map = self.get_videos_by_ids(video_ids)
        return [video_map[vid] for vid in video_ids if vid in video_map]

    def _get_channel_by_handle(self, handle: str) -> Optional[Dict[str, Any]]:
        clean_handle = handle.strip().lstrip("@")
        if not clean_handle:
            return None

        cache_key = build_cache_key("channels.list", {"forHandle": clean_handle.lower()})
        cached = self.cache.get(cache_key, endpoint="channels.list")
        if cached is not None:
            return dict(cached)

        data = self._api_get(
            "channels",
            params={
                "part": "snippet,statistics,contentDetails",
                "forHandle": clean_handle,
            },
            cost_key="channels.list",
        )
        items = data.get("items") or []
        if not items:
            return None

        normalized = normalize_channel_item(items[0])
        self.cache.set(
            cache_key,
            endpoint="channels.list",
            payload=normalized,
            ttl_seconds=DEFAULT_TTLS["channels.list"],
        )
        if normalized["channel_id"]:
            self.cache.set(
                f"channel_item::{normalized['channel_id']}",
                endpoint="channels.list",
                payload=normalized,
                ttl_seconds=DEFAULT_TTLS["channels.list"],
            )
        return normalized

    def _get_channel_by_username(self, username: str) -> Optional[Dict[str, Any]]:
        clean_user = username.strip()
        if not clean_user:
            return None

        cache_key = build_cache_key("channels.list", {"forUsername": clean_user.lower()})
        cached = self.cache.get(cache_key, endpoint="channels.list")
        if cached is not None:
            return dict(cached)

        data = self._api_get(
            "channels",
            params={
                "part": "snippet,statistics,contentDetails",
                "forUsername": clean_user,
            },
            cost_key="channels.list",
        )
        items = data.get("items") or []
        if not items:
            return None

        normalized = normalize_channel_item(items[0])
        self.cache.set(
            cache_key,
            endpoint="channels.list",
            payload=normalized,
            ttl_seconds=DEFAULT_TTLS["channels.list"],
        )
        return normalized

    def _resolve_channel_id_via_ytdlp(self, url: str) -> Optional[str]:
        """Fallback de custo zero (0 unidades de API) para URLs antigas /c/ ou personalizadas."""
        try:
            proc = subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "yt_dlp",
                    "--dump-single-json",
                    "--flat-playlist",
                    "--playlist-items",
                    "0",
                    url,
                ],
                capture_output=True,
                text=True,
                timeout=30,
                check=False,
            )
            if proc.returncode != 0 or not proc.stdout.strip():
                return None
            info = json.loads(proc.stdout)
            cid = str(info.get("channel_id") or info.get("uploader_id") or "").strip()
            if cid.startswith("UC"):
                return cid
        except Exception:
            return None
        return None

    def resolve_channel(self, channel_ref: str) -> Dict[str, Any]:
        """Resolve URL do YouTube, @handle ou channel_id (UC...) gastando no maximo 1-2u."""
        raw = channel_ref.strip()
        if not raw:
            raise YouTubeAPIError("Informe --channel com uma URL, @handle ou channel_id.")

        # 1. channel_id direto (UC...)
        if re.fullmatch(r"UC[0-9A-Za-z_-]{20,}", raw):
            found = self.get_channels_by_ids([raw]).get(raw)
            if found:
                return found
            raise YouTubeAPIError(f"Canal nao encontrado para channel_id: {raw}")

        # 2. @handle direto
        if raw.startswith("@"):
            found = self._get_channel_by_handle(raw)
            if found:
                return found
            raise YouTubeAPIError(f"Canal nao encontrado para handle: {raw}")

        # 3. URL completa do YouTube
        if raw.startswith("http://") or raw.startswith("https://"):
            parsed = urlparse(raw)
            path_parts = [part for part in parsed.path.split("/") if part]
            if path_parts:
                first = path_parts[0]
                if first.startswith("@"):
                    found = self._get_channel_by_handle(first)
                    if found:
                        return found
                elif first == "channel" and len(path_parts) >= 2:
                    cid = path_parts[1]
                    found = self.get_channels_by_ids([cid]).get(cid)
                    if found:
                        return found
                elif first == "user" and len(path_parts) >= 2:
                    found = self._get_channel_by_username(path_parts[1])
                    if found:
                        return found
                elif first == "c" and len(path_parts) >= 2:
                    found = self._get_channel_by_handle(path_parts[1])
                    if found:
                        return found

            # Fallback gratuito via yt-dlp (0 unidades da API)
            cid_fallback = self._resolve_channel_id_via_ytdlp(raw)
            if cid_fallback:
                found = self.get_channels_by_ids([cid_fallback]).get(cid_fallback)
                if found:
                    return found

            raise YouTubeAPIError(f"Nao foi possivel resolver o canal a partir da URL: {raw}")

        # 4. Nome/handle sem @
        found_handle = self._get_channel_by_handle(raw)
        if found_handle:
            return found_handle

        found_user = self._get_channel_by_username(raw)
        if found_user:
            return found_user

        raise YouTubeAPIError(
            f"Nao foi possivel resolver o canal '{raw}'. Informe a URL completa, @handle ou ID UC..."
        )
