"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL, type WatchlistItem } from "@/lib/api";

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchWatchlist() {
    try {
      setError(null);
      const res = await fetch(`${API_BASE_URL}/watchlist`);
      if (!res.ok) throw new Error("Failed to fetch watchlist");
      const data = await res.json();
      setItems(data.message ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWatchlist();
  }, []);

  async function handleRemove(instrumentId: number) {
    try {
      setRemovingId(instrumentId);
      setError(null);

      const res = await fetch(`${API_BASE_URL}/watchlist/${instrumentId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || errBody.message || "Failed to remove");
      }

      setItems((prev) =>
        prev.filter((item) => item.instrument_id !== instrumentId)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading watchlist...</p>;
  }

  return (
    <div className="space-y-6 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
            Tracked Symbols
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
            Watchlist
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            {items.length} saved
          </span>
          <Link
            href="/"
            className="rounded-xl border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            + Browse Instruments
          </Link>
        </div>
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
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item) => {
              const isRemoving = removingId === item.instrument_id;
              return (
                <tr
                  key={item.instrument_id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    {item.symbol}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{item.name}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleRemove(item.instrument_id)}
                      disabled={isRemoving}
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                    >
                      {isRemoving ? "Removing..." : "Remove"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-10 text-center text-sm text-gray-500"
                >
                  Your watchlist is empty.{" "}
                  <Link
                    href="/"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    Add instruments
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}