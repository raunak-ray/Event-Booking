"use client";

import { useEffect, useState } from "react";

const TICK_MS = 1000;

export function formatHoldCountdown(remainingMs: number | null): string {
  if (remainingMs === null) {
    return "--:--";
  }

  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function useHoldCountdown(
  expiresAt: string | null | undefined,
  active = true,
) {
  const expiresAtMs = expiresAt ? new Date(expiresAt).getTime() : null;
  const hasValidExpiry = expiresAtMs !== null && !Number.isNaN(expiresAtMs);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!active || !hasValidExpiry) {
      setNow(null);
      return;
    }

    const updateNow = () => setNow(Date.now());
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        updateNow();
      }
    };

    updateNow();
    const timer = window.setInterval(updateNow, TICK_MS);

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", updateNow);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", updateNow);
    };
  }, [active, hasValidExpiry]);

  const remainingMs =
    active && hasValidExpiry && expiresAtMs !== null && now !== null
      ? Math.max(0, expiresAtMs - now)
      : null;

  return {
    remainingMs,
    isReady: remainingMs !== null,
    isExpired: remainingMs !== null && remainingMs <= 0,
    label: formatHoldCountdown(remainingMs),
  };
}
