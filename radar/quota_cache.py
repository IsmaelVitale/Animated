"""Cache SQLite local e controle de cota diaria da YouTube Data API v3.

Mantem respostas da API em C:\\Animated\\radar\\cache.db com TTL configuravel
(24h para buscas/estatisticas/playlists, 7 dias para metadados de canais) e
contabiliza unidades consumidas no dia com alerta ao ultrapassar 8.000/10.000.
"""

from __future__ import annotations

import hashlib
import json
import os
import sqlite3
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, Optional

try:
    from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
except ImportError:  # pragma: no cover
    ZoneInfo = None  # type: ignore[assignment]
    ZoneInfoNotFoundError = Exception  # type: ignore[misc,assignment]


RADAR_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = RADAR_DIR / "cache.db"

ENDPOINT_COSTS: Dict[str, int] = {
    "search.list": 100,
    "videos.list": 1,
    "channels.list": 1,
    "playlistItems.list": 1,
}

DEFAULT_TTLS: Dict[str, int] = {
    "search.list": 24 * 3600,          # 24 horas
    "videos.list": 24 * 3600,          # 24 horas
    "playlistItems.list": 24 * 3600,   # 24 horas
    "channels.list": 7 * 24 * 3600,    # 7 dias
}

DEFAULT_WARN_LIMIT = 8000
DEFAULT_HARD_LIMIT = 10000


def get_youtube_quota_day(now_utc: Optional[datetime] = None) -> str:
    """Retorna a data do ciclo diario de cota da YouTube Data API (Pacific Time)."""
    current = now_utc or datetime.now(timezone.utc)
    if ZoneInfo is not None:
        try:
            pacific = current.astimezone(ZoneInfo("America/Los_Angeles"))
            return pacific.strftime("%Y-%m-%d")
        except ZoneInfoNotFoundError:
            pass
    # Fallback estavel para PST (UTC-8) quando tzdata nao esta instalado no Windows.
    pacific_fallback = current.astimezone(timezone(timedelta(hours=-8)))
    return pacific_fallback.strftime("%Y-%m-%d")


def build_cache_key(endpoint: str, params: Dict[str, Any]) -> str:
    """Gera chave deterministica SHA-256 para o par endpoint + parametros."""
    canonical = json.dumps(
        {"endpoint": endpoint, "params": params},
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
    )
    digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    return f"{endpoint}::{digest}"


@dataclass
class QuotaSummary:
    quota_day: str
    daily_units_used: int
    warn_limit: int
    hard_limit: int
    warning_triggered: bool
    hard_limit_reached: bool
    session_units_spent: int
    session_units_saved: int
    session_cache_hits: int
    daily_breakdown: Dict[str, int]
    session_breakdown: Dict[str, int]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "quota_day": self.quota_day,
            "daily_units_used": self.daily_units_used,
            "warn_limit": self.warn_limit,
            "hard_limit": self.hard_limit,
            "warning_triggered": self.warning_triggered,
            "hard_limit_reached": self.hard_limit_reached,
            "session_units_spent": self.session_units_spent,
            "session_units_saved": self.session_units_saved,
            "session_cache_hits": self.session_cache_hits,
            "daily_breakdown": dict(self.daily_breakdown),
            "session_breakdown": dict(self.session_breakdown),
        }


class QuotaCache:
    """Gerenciador SQLite de cache com TTL e contabilidade de cota diaria."""

    def __init__(
        self,
        db_path: Optional[Path] = None,
        warn_limit: int = DEFAULT_WARN_LIMIT,
        hard_limit: int = DEFAULT_HARD_LIMIT,
        use_cache: bool = True,
    ) -> None:
        self.db_path = Path(db_path) if db_path is not None else DEFAULT_DB_PATH
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.warn_limit = warn_limit
        self.hard_limit = hard_limit
        self.use_cache = use_cache

        self._session_units_spent: int = 0
        self._session_units_saved: int = 0
        self._session_cache_hits: int = 0
        self._session_breakdown: Dict[str, int] = {}
        self._warn_emitted: bool = False
        self._hard_emitted: bool = False

        self._conn = sqlite3.connect(str(self.db_path), timeout=30.0)
        self._conn.row_factory = sqlite3.Row
        self._init_schema()

    def _init_schema(self) -> None:
        with self._conn:
            self._conn.execute("PRAGMA journal_mode=WAL;")
            self._conn.execute("PRAGMA synchronous=NORMAL;")
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS api_cache (
                    cache_key TEXT PRIMARY KEY,
                    endpoint TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    fetched_at REAL NOT NULL,
                    ttl_seconds INTEGER NOT NULL
                );
                """
            )
            self._conn.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_api_cache_endpoint
                ON api_cache(endpoint);
                """
            )
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS quota_usage (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    quota_day TEXT NOT NULL,
                    endpoint TEXT NOT NULL,
                    units INTEGER NOT NULL,
                    created_at REAL NOT NULL
                );
                """
            )
            self._conn.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_quota_usage_day
                ON quota_usage(quota_day);
                """
            )

    def close(self) -> None:
        if self._conn is not None:
            self._conn.close()
            self._conn = None  # type: ignore[assignment]

    def __enter__(self) -> "QuotaCache":
        return self

    def __exit__(self, exc_type: Any, exc_val: Any, exc_tb: Any) -> None:
        self.close()

    def get(self, cache_key: str, endpoint: Optional[str] = None) -> Optional[Any]:
        """Recupera item do cache se ainda estiver dentro do TTL."""
        if not self.use_cache:
            return None

        row = self._conn.execute(
            """
            SELECT endpoint, payload_json, fetched_at, ttl_seconds
            FROM api_cache
            WHERE cache_key = ?
            """,
            (cache_key,),
        ).fetchone()

        if row is None:
            return None

        age = time.time() - float(row["fetched_at"])
        ttl = int(row["ttl_seconds"])
        if age > ttl:
            return None

        resolved_endpoint = endpoint or str(row["endpoint"])
        saved_units = ENDPOINT_COSTS.get(resolved_endpoint, 0)
        self._session_cache_hits += 1
        self._session_units_saved += saved_units
        return json.loads(row["payload_json"])

    def get_raw_without_hit_accounting(self, cache_key: str) -> Optional[Any]:
        """Recupera item valido do cache sem incrementar economia de unidade individual."""
        if not self.use_cache:
            return None

        row = self._conn.execute(
            """
            SELECT payload_json, fetched_at, ttl_seconds
            FROM api_cache
            WHERE cache_key = ?
            """,
            (cache_key,),
        ).fetchone()

        if row is None:
            return None

        age = time.time() - float(row["fetched_at"])
        ttl = int(row["ttl_seconds"])
        if age > ttl:
            return None

        self._session_cache_hits += 1
        return json.loads(row["payload_json"])

    def record_saved_units(self, endpoint: str, calls_saved: int = 1) -> None:
        """Contabiliza unidades economizadas em lote via cache."""
        unit_cost = ENDPOINT_COSTS.get(endpoint, 1)
        self._session_units_saved += unit_cost * max(0, calls_saved)

    def set(
        self,
        cache_key: str,
        endpoint: str,
        payload: Any,
        ttl_seconds: Optional[int] = None,
    ) -> None:
        """Salva ou atualiza payload JSON no SQLite com TTL especifico."""
        ttl = ttl_seconds if ttl_seconds is not None else DEFAULT_TTLS.get(endpoint, 24 * 3600)
        payload_json = json.dumps(payload, ensure_ascii=False)
        now_ts = time.time()
        with self._conn:
            self._conn.execute(
                """
                INSERT INTO api_cache (cache_key, endpoint, payload_json, fetched_at, ttl_seconds)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(cache_key) DO UPDATE SET
                    endpoint = excluded.endpoint,
                    payload_json = excluded.payload_json,
                    fetched_at = excluded.fetched_at,
                    ttl_seconds = excluded.ttl_seconds
                """,
                (cache_key, endpoint, payload_json, now_ts, int(ttl)),
            )

    def record_quota_usage(self, endpoint: str, units: Optional[int] = None) -> int:
        """Registra consumo de cota diaria e emite alertas se passar de 8.000/10.000."""
        cost = int(units if units is not None else ENDPOINT_COSTS.get(endpoint, 1))
        quota_day = get_youtube_quota_day()
        now_ts = time.time()

        with self._conn:
            self._conn.execute(
                """
                INSERT INTO quota_usage (quota_day, endpoint, units, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (quota_day, endpoint, cost, now_ts),
            )

        self._session_units_spent += cost
        self._session_breakdown[endpoint] = self._session_breakdown.get(endpoint, 0) + cost

        daily_total = self.get_daily_total(quota_day)
        if daily_total >= self.warn_limit and not self._warn_emitted:
            self._warn_emitted = True
            print(
                f"[ALERTA DE COTA] Consumo diario atingiu {daily_total:,}/{self.hard_limit:,} "
                f"unidades da YouTube Data API v3 (dia {quota_day}).",
                file=sys.stderr,
            )
        if daily_total >= self.hard_limit and not self._hard_emitted:
            self._hard_emitted = True
            print(
                f"[CRITICO DE COTA] Limite diario estimado atingido ({daily_total:,}/{self.hard_limit:,}). "
                "A API do YouTube pode retornar 403 quotaExceeded ate o proximo reset.",
                file=sys.stderr,
            )

        return daily_total

    def get_daily_total(self, quota_day: Optional[str] = None) -> int:
        day = quota_day or get_youtube_quota_day()
        row = self._conn.execute(
            "SELECT COALESCE(SUM(units), 0) AS total FROM quota_usage WHERE quota_day = ?",
            (day,),
        ).fetchone()
        return int(row["total"]) if row is not None else 0

    def get_daily_breakdown(self, quota_day: Optional[str] = None) -> Dict[str, int]:
        day = quota_day or get_youtube_quota_day()
        rows = self._conn.execute(
            """
            SELECT endpoint, COALESCE(SUM(units), 0) AS total
            FROM quota_usage
            WHERE quota_day = ?
            GROUP BY endpoint
            ORDER BY total DESC
            """,
            (day,),
        ).fetchall()
        return {str(row["endpoint"]): int(row["total"]) for row in rows}

    def get_quota_summary(self) -> QuotaSummary:
        day = get_youtube_quota_day()
        daily_total = self.get_daily_total(day)
        daily_breakdown = self.get_daily_breakdown(day)
        return QuotaSummary(
            quota_day=day,
            daily_units_used=daily_total,
            warn_limit=self.warn_limit,
            hard_limit=self.hard_limit,
            warning_triggered=daily_total >= self.warn_limit,
            hard_limit_reached=daily_total >= self.hard_limit,
            session_units_spent=self._session_units_spent,
            session_units_saved=self._session_units_saved,
            session_cache_hits=self._session_cache_hits,
            daily_breakdown=daily_breakdown,
            session_breakdown=dict(self._session_breakdown),
        )

    def get_cache_stats(self) -> Dict[str, Any]:
        now_ts = time.time()
        total_row = self._conn.execute("SELECT COUNT(*) AS cnt FROM api_cache").fetchone()
        valid_row = self._conn.execute(
            "SELECT COUNT(*) AS cnt FROM api_cache WHERE (? - fetched_at) <= ttl_seconds",
            (now_ts,),
        ).fetchone()
        by_endpoint_rows = self._conn.execute(
            """
            SELECT endpoint, COUNT(*) AS cnt
            FROM api_cache
            WHERE (? - fetched_at) <= ttl_seconds
            GROUP BY endpoint
            ORDER BY cnt DESC
            """,
            (now_ts,),
        ).fetchall()

        total_entries = int(total_row["cnt"]) if total_row else 0
        valid_entries = int(valid_row["cnt"]) if valid_row else 0
        db_size_bytes = os.path.getsize(self.db_path) if self.db_path.exists() else 0

        return {
            "db_path": str(self.db_path),
            "db_size_bytes": db_size_bytes,
            "total_entries": total_entries,
            "valid_entries": valid_entries,
            "expired_entries": max(0, total_entries - valid_entries),
            "valid_by_endpoint": {
                str(row["endpoint"]): int(row["cnt"]) for row in by_endpoint_rows
            },
        }

    def purge_expired(self) -> int:
        now_ts = time.time()
        with self._conn:
            cursor = self._conn.execute(
                "DELETE FROM api_cache WHERE (? - fetched_at) > ttl_seconds",
                (now_ts,),
            )
            return int(cursor.rowcount)
