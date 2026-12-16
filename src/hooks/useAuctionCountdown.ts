import { useEffect, useState } from "react";

export interface CountdownState {
  hasTimer: boolean;
  isExpired: boolean;
  totalSeconds: number;
  formatted: string;
}

function formatRemaining(totalSeconds: number): string {
  if (totalSeconds <= 0) return "00:00:00";
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  if (days > 0) {
    return `${days}ي ${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}:${ss}`;
}

export function useAuctionCountdown(endAt?: string | null): CountdownState {
  const compute = (): CountdownState => {
    if (!endAt) {
      return { hasTimer: false, isExpired: false, totalSeconds: 0, formatted: "" };
    }
    const targetMs = new Date(endAt).getTime();
    if (Number.isNaN(targetMs)) {
      return { hasTimer: false, isExpired: false, totalSeconds: 0, formatted: "" };
    }
    const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    return {
      hasTimer: true,
      isExpired: diffSec <= 0,
      totalSeconds: diffSec,
      formatted: formatRemaining(diffSec),
    };
  };

  const [state, setState] = useState<CountdownState>(compute);

  useEffect(() => {
    setState(compute());
    if (!endAt) return;
    const interval = window.setInterval(() => {
      setState(compute());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [endAt]);

  return state;
}
