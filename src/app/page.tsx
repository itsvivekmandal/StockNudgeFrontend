"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL, type Instrument, type WatchlistItem } from "@/lib/api";

export default function InstrumentsPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    try {
      setError(null);
      const [instRes, wlRes] = await Promise.all([
        fetch(`${API_BASE_URL}/instruments`),
        fetch(`${API_BASE_URL}/watchlist`),
      ]);

      if (!instRes.ok) throw new Error("Failed to fetch instruments");
      const instData = await instRes.json();
      setInstruments(instData.message ?? []);

      if (wlRes.ok) {
        const wlData = await wlRes.json();
        const ids = new Set<number>(
          (wlData.message ?? []).map((w: WatchlistItem) => w.instrument_id)
        );
        setWatchlistIds(ids);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddToWatchlist(instrumentId: number) {
    try {
      setAddingId(instrumentId);
      setError(null);

      const res = await fetch(`${API_BASE_URL}/watchlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instrument_id: instrumentId }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || errBody.message || "Failed to add");
      }

      setWatchlistIds((prev) => new Set(prev).add(instrumentId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add");
    } finally {
      setAddingId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading instruments...</p>;
  }

  return (
    <div className="space-y-6 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
            Market Universe
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
            Instruments
          </h1>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
          {instruments.length} total
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm text-gray-900">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Sector</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {instruments.map((inst) => {
              const inWatchlist = watchlistIds.has(inst.id);
              return (
                <tr key={inst.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    {inst.symbol}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{inst.name}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                      {inst.sector}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleAddToWatchlist(inst.id)}
                      disabled={inWatchlist || addingId === inst.id}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        inWatchlist
                          ? "cursor-not-allowed border border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                      }`}
                    >
                      {inWatchlist
                        ? "In Watchlist"
                        : addingId === inst.id
                        ? "Adding..."
                        : "Add to Watchlist"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {instruments.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-sm text-gray-500"
                >
                  No instruments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}