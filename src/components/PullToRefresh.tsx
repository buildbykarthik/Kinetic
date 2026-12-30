"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

interface PullToRefreshProps {
  disabled?: boolean;
  onRefresh: () => Promise<void>;
  children: ReactNode;
}

const TRIGGER_THRESHOLD = 58;
const MAX_PULL = 88;

export default function PullToRefresh({
  disabled = false,
  onRefresh,
  children,
}: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number>(0);
  const isPullingRef = useRef(false);
  const pullDistRef = useRef(0);
  const isRefreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (disabled || isRefreshingRef.current || e.touches.length !== 1) {
        startYRef.current = null;
        return;
      }
      if (window.scrollY > 2) {
        startYRef.current = null;
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest(".touch-none, input, select, textarea, [data-no-pull]")) {
        startYRef.current = null;
        return;
      }
      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      isPullingRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null || isRefreshingRef.current || disabled) return;
      if (e.touches.length !== 1) return;

      const dy = e.touches[0].clientY - startYRef.current;
      const dx = Math.abs(e.touches[0].clientX - startXRef.current);

      if (!isPullingRef.current) {
        if (dy < -6 || dx > dy) {
          startYRef.current = null;
          return;
        }
        if (dy <= 8 || window.scrollY > 2) return;
        isPullingRef.current = true;
      }

      if (dy <= 0) {
        pullDistRef.current = 0;
        setPullDistance(0);
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const damped = Math.min(MAX_PULL, Math.round(dy * 0.48));
      pullDistRef.current = damped;
      setPullDistance(damped);
    };

    const finishPull = () => {
      const pulled = pullDistRef.current;
      const wasPulling = isPullingRef.current;
      startYRef.current = null;
      isPullingRef.current = false;

      if (!wasPulling || isRefreshingRef.current) {
        pullDistRef.current = 0;
        setPullDistance(0);
        return;
      }

      if (pulled >= TRIGGER_THRESHOLD) {
        isRefreshingRef.current = true;
        setIsRefreshing(true);
        setPullDistance(52);
        pullDistRef.current = 52;

        const minSpin = new Promise<void>((resolve) => setTimeout(resolve, 450));
        Promise.all([onRefreshRef.current(), minSpin])
          .catch(() => {})
          .finally(() => {
            isRefreshingRef.current = false;
            pullDistRef.current = 0;
            setIsRefreshing(false);
            setPullDistance(0);
          });
      } else {
        pullDistRef.current = 0;
        setPullDistance(0);
      }
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", finishPull, { passive: true });
    el.addEventListener("touchcancel", finishPull, { passive: true });

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", finishPull);
      el.removeEventListener("touchcancel", finishPull);
    };
  }, [disabled]);

  const activeOffset = isRefreshing ? 52 : pullDistance;
  const readyToRelease = pullDistance >= TRIGGER_THRESHOLD;
  const progress = Math.min(1, activeOffset / TRIGGER_THRESHOLD);

  return (
    <div ref={containerRef} className="relative flex-1 flex flex-col">
      {/* Pull-to-refresh indicator */}
      <div
        aria-live="polite"
        className="pointer-events-none flex items-center justify-center overflow-hidden transition-all duration-150"
        style={{
          height: activeOffset > 0 ? `${activeOffset}px` : "0px",
          opacity: activeOffset > 6 ? Math.min(1, activeOffset / 36) : 0,
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 shadow-md text-[11px] font-mono font-bold text-zinc-700 dark:text-zinc-200">
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#FF4F00] ${
              isRefreshing ? "animate-spin" : "transition-transform duration-100"
            }`}
            style={
              isRefreshing
                ? undefined
                : { transform: `rotate(${Math.round(progress * 270)}deg)` }
            }
          />
          <span>
            {isRefreshing
              ? "Updating..."
              : readyToRelease
              ? "Release to refresh"
              : "Pull to refresh"}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}
