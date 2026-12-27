"use client";

import { useEffect, useMemo, useState } from "react";
import { API_BASE_URL, type BriefFlag, type BriefResponse, type BriefStock } from "@/lib/api";

const DEFAULT_BRIEF_DATE = "2026-12-17";
// function getDefaultDate() {
//   return new Date().toISOString().split("T")[0];
// }

function toNum(value: string | number | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function formatPrice(value: string | number): string {
  return `₹${toNum(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatVolume(value: string | number): string {
  const n = toNum(value);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function getFlagStyle(level: string) {
  switch (level.toUpperCase()) {
    case "ALERT":
    case "HIGH":
    case "CRITICAL":
    case "DANGER":
      return "border-red-200 bg-red-50 text-red-700";
    case "CAUTION":
    case "WARNING":
    case "MEDIUM":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "POSITIVE":
    case "BULLISH":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    default:
      return "border-blue-200 bg-blue-50 text-blue-700";
  }
}

function getFlagDot(level: string) {
  switch (level.toUpperCase()) {
    case "ALERT":
    case "HIGH":
    case "CRITICAL":
    case "DANGER":
      return "bg-red-500";
    case "CAUTION":
    case "WARNING":
    case "MEDIUM":
      return "bg-amber-500";
    case "POSITIVE":
    case "BULLISH":
      return "bg-emerald-500";
    default:
      return "bg-blue-500";
  }
}

function RangeBar({
  label,
  low,
  high,
  current,
}: {
  label: string;
  low: number;
  high: number;
  current: number;
}) {
  const span = high - low;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((current - low) / span) * 100)) : 50;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-gray-500">{label}</span>
        <span className="font-medium text-gray-700">
          {formatPrice(low)} – {formatPrice(high)}
        </span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-gray-100">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-slate-300 via-blue-400 to-blue-600"
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue-600 shadow-sm"
          style={{ left: `${pct}%` }}
          title={`Close: ${formatPrice(current)}`}
        />
      </div>
    </div>
  );
}

function StockCard({ stock }: { stock: BriefStock }) {
  const isPositive = stock.dayChangePercent >= 0;
  const isHighVolume = stock.volumeRatio >= 1.5;

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 text-gray-900 shadow-sm transition-all hover:border-blue-200 hover:shadow-md">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-gray-900">
              {stock.symbol}
            </h2>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {stock.sector}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-gray-500">{stock.name}</p>
        </div>

        <div className="text-right">
          <div className="text-xl font-bold text-gray-900">
            {formatPrice(stock.close)}
          </div>
          <div
            className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isPositive
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span>{isPositive ? "▲" : "▼"}</span>
            <span>
              {isPositive ? "+" : ""}
              {stock.dayChangePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Flags */}
      {stock.flags?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {stock.flags.map((flag: BriefFlag, idx: number) => (
            <span
              key={`${flag.name}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getFlagStyle(
                flag.level
              )}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${getFlagDot(flag.level)}`} />
              <span>{flag.name}</span>
              <span className="opacity-70">· {flag.level}</span>
            </span>
          ))}
        </div>
      )}

      {/* Key Metrics */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
            Open
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-900">
            {formatPrice(stock.open)}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
            High / Low
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-900">
            {toNum(stock.high).toFixed(0)} / {toNum(stock.low).toFixed(0)}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
            Volume
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-900">
            {formatVolume(stock.volume)}
          </p>
        </div>

        <div
          className={`rounded-xl px-3 py-2.5 ${
            isHighVolume
              ? "border border-amber-200 bg-amber-50"
              : "bg-gray-50"
          }`}
        >
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
            Vol Ratio
          </p>
          <p
            className={`mt-0.5 text-sm font-semibold ${
              isHighVolume ? "text-amber-800" : "text-gray-900"
            }`}
          >
            {stock.volumeRatio.toFixed(2)}x
          </p>
        </div>
      </div>

      {/* Range Bars */}
      <div className="mt-5 grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
        <RangeBar
          label="Day Range"
          low={toNum(stock.low)}
          high={toNum(stock.high)}
          current={toNum(stock.close)}
        />
        <RangeBar
          label="20-Day Range"
          low={toNum(stock.low20Day)}
          high={toNum(stock.high20Day)}
          current={toNum(stock.close)}
        />
      </div>
    </div>
  );
}

export default function BriefPage() {
  const [date, setDate] = useState(DEFAULT_BRIEF_DATE);
  const [brief, setBrief] = useState<BriefResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  async function fetchBrief(selectedDate: string) {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${API_BASE_URL}/brief?date=${encodeURIComponent(selectedDate)}`
      );

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || errBody.message || "Failed to fetch brief");
      }

      const data = await res.json();
      const payload: BriefResponse = data.message ?? data;
      setBrief(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBrief(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBrief(date);
  }, [date]);

  const stocks = brief?.stocks ?? [];

  const filteredStocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stocks.filter((stock) => {
      if (flaggedOnly && (!stock.flags || stock.flags.length === 0)) {
        return false;
      }
      if (!q) return true;
      return (
        stock.symbol.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q) ||
        stock.sector.toLowerCase().includes(q)
      );
    });
  }, [stocks, search, flaggedOnly]);

  const stats = useMemo(() => {
    if (stocks.length === 0) {
      return { total: 0, flagged: 0, avgMove: 0, highVol: 0 };
    }
    const flagged = stocks.filter((s) => s.flags?.length > 0).length;
    const avgMove =
      stocks.reduce((sum, s) => sum + s.dayChangePercent, 0) / stocks.length;
    const highVol = stocks.filter((s) => s.volumeRatio >= 1.5).length;
    return { total: stocks.length, flagged, avgMove, highVol };
  }, [stocks]);

  return (
    <div className="space-y-6 text-gray-900">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
            Daily Market Digest
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
            Morning Brief
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {brief?.date ? `Showing data for ${brief.date}` : "Select a trading date"}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
          <label htmlFor="brief-date" className="text-xs font-medium text-gray-600">
            Date
          </label>
          <input
            id="brief-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Stocks Tracked</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Flagged Alerts</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.flagged}</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Avg Day Move</p>
          <p
            className={`mt-1 text-2xl font-bold ${
              stats.avgMove >= 0 ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {stats.avgMove >= 0 ? "+" : ""}
            {stats.avgMove.toFixed(2)}%
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Volume Spikes (≥1.5x)</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{stats.highVol}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search symbol, name, or sector..."
          className="w-full max-w-sm rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          onClick={() => setFlaggedOnly((prev) => !prev)}
          className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
            flaggedOnly
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
          }`}
        >
          {flaggedOnly ? "Showing Flagged Only" : "Filter: Flagged Only"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="grid gap-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="h-5 w-36 rounded bg-gray-200" />
              <div className="mt-2 h-4 w-52 rounded bg-gray-100" />
              <div className="mt-6 grid grid-cols-4 gap-3">
                <div className="h-14 rounded-xl bg-gray-100" />
                <div className="h-14 rounded-xl bg-gray-100" />
                <div className="h-14 rounded-xl bg-gray-100" />
                <div className="h-14 rounded-xl bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredStocks.length > 0 ? (
        <div className="grid gap-4">
          {filteredStocks.map((stock) => (
            <StockCard key={stock.id} stock={stock} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-gray-700">
            No brief data found for {date}.
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Try choosing another date (for example, 2026-12-17) or clearing your filters.
          </p>
        </div>
      )}
    </div>
  );
}