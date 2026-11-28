"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const BURST_MS = 1200;

export function useMascotCelebration(observeRewards = false) {
  const [celebration, setCelebration] = useState(0);
  const nextCelebration = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setCelebration(0);
  }, []);

  const celebrate = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    setCelebration(++nextCelebration.current);
    timer.current = setTimeout(() => {
      setCelebration(0);
      timer.current = null;
    }, BURST_MS);
  }, []);

  useEffect(() => {
    if (observeRewards) window.addEventListener("treat-coins-change", celebrate);
    return () => {
      if (observeRewards) window.removeEventListener("treat-coins-change", celebrate);
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, [celebrate, observeRewards]);

  return { celebration, celebrate, reset };
}
