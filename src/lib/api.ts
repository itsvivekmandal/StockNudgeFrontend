export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export interface Instrument {
  id: number;
  symbol: string;
  name: string;
  sector: string;
  created_at: string;
  updated_at: string;
}

export interface WatchlistItem {
  instrument_id: number;
  symbol: string;
  name: string;
}

export interface BriefItem {
  symbol: string;
  name?: string;
  sector?: string;
  close?: number;
  prev_close?: number;
  daily_change?: number;
  daily_change_pct?: number;
  flag?: string;
  [key: string]: unknown;
}

export interface BriefFlag {
  name: string;
  level: string;
}

export interface BriefStock {
  id: number;
  symbol: string;
  name: string;
  sector: string;
  date: string;
  open: string | number;
  high: string | number;
  low: string | number;
  close: string | number;
  volume: string | number;
  dayChangePercent: number;
  volumeRatio: number;
  high20Day: string | number;
  low20Day: string | number;
  flags: BriefFlag[];
}

export interface BriefResponse {
  date: string;
  stocks: BriefStock[];
}