import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { MoveHorizontal } from "lucide-react";
import { getMediaAsset } from "../../config/publicData";

export interface BeforeAfterRevealProps {
  beforeMediaId: string;
  afterMediaId: string;
  beforeLabel?: string;
  afterLabel?: string;
  priority?: boolean;
  className?: string;
}

interface PointerDragState {
  pointerId: number | null;
  startX: number;
  startY: number;
  isCaptured: boolean;
  isVerticalScroll: boolean;
}

const HORIZONTAL_CAPTURE_THRESHOLD_PX = 8;

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}

function easeInOutCosine(progress: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * progress);
}

function hasExplicitSizingClass(className: string): boolean {
  return /(?:^|\s)(?:[a-z]+:)*(?:h-|min-h-|aspect-)/.test(className);
}

export function BeforeAfterReveal({
  beforeMediaId,
  afterMediaId,
  beforeLabel = "Natural",
  afterLabel = "Studio",
  priority = false,
  className = "",
}: BeforeAfterRevealProps) {
  const beforeAsset = getMediaAsset(beforeMediaId);
  const afterAsset = getMediaAsset(afterMediaId);

  const [position, setPosition] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasInteractedRef = useRef<boolean>(false);
  const dragStateRef = useRef<PointerDragState>({
    pointerId: null,
    startX: 0,
    startY: 0,
    isCaptured: false,
    isVerticalScroll: false,
  });

  const cancelDiscoveryAnimation = useCallback(() => {
    hasInteractedRef.current = true;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || hasInteractedRef.current) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const keyframes = [50, 38, 62, 50] as const;
    const totalDurationMs = 1800;
    const segmentCount = keyframes.length - 1;
    const segmentDurationMs = totalDurationMs / segmentCount;
    let startTimestamp: number | null = null;

    const step = (timestamp: number) => {
      if (hasInteractedRef.current) {
        return;
      }

      if (startTimestamp === null) {
        startTimestamp = timestamp;
      }

      const elapsed = timestamp - startTimestamp;

      if (elapsed >= totalDurationMs) {
        setPosition(50);
        rafRef.current = null;
        return;
      }

      const segmentIndex = Math.min(
        segmentCount - 1,
        Math.floor(elapsed / segmentDurationMs),
      );
      const localProgress =
        (elapsed - segmentIndex * segmentDurationMs) / segmentDurationMs;
      const eased = easeInOutCosine(Math.min(1, Math.max(0, localProgress)));

      const fromValue = keyframes[segmentIndex];
      const toValue = keyframes[segmentIndex + 1];
      if (fromValue === undefined || toValue === undefined) {
        return;
      }

      setPosition(fromValue + (toValue - fromValue) * eased);
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;

    const nextPercentage = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPercentage(nextPercentage));
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    cancelDiscoveryAnimation();

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      isCaptured: false,
      isVerticalScroll: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== event.pointerId || state.isVerticalScroll) {
      return;
    }

    if (!state.isCaptured) {
      const dx = Math.abs(event.clientX - state.startX);
      const dy = Math.abs(event.clientY - state.startY);

      if (dy > HORIZONTAL_CAPTURE_THRESHOLD_PX && dy > dx) {
        state.isVerticalScroll = true;
        return;
      }

      if (dx >= HORIZONTAL_CAPTURE_THRESHOLD_PX && dx >= dy) {
        event.currentTarget.setPointerCapture(event.pointerId);
        state.isCaptured = true;
        updatePositionFromClientX(event.clientX);
      }

      return;
    }

    updatePositionFromClientX(event.clientX);
  };

  const resetPointerDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== event.pointerId) {
      return;
    }

    if (
      !state.isCaptured &&
      !state.isVerticalScroll &&
      event.type === "pointerup" &&
      event.pointerType === "mouse"
    ) {
      updatePositionFromClientX(event.clientX);
    }

    if (
      state.isCaptured &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      startY: 0,
      isCaptured: false,
      isVerticalScroll: false,
    };
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 5;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      cancelDiscoveryAnimation();
      setPosition((prev) => clampPercentage(prev - step));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      cancelDiscoveryAnimation();
      setPosition((prev) => clampPercentage(prev + step));
    } else if (event.key === "Home") {
      event.preventDefault();
      cancelDiscoveryAnimation();
      setPosition(0);
    } else if (event.key === "End") {
      event.preventDefault();
      cancelDiscoveryAnimation();
      setPosition(100);
    }
  };

  if (!beforeAsset?.src || !afterAsset?.src) {
    return null;
  }

  const roundedPosition = Math.round(position);
  const defaultAspectClass = hasExplicitSizingClass(className)
    ? ""
    : "";

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Comparador antes y después: ${beforeLabel} y ${afterLabel}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedPosition}
      aria-valuetext={`${roundedPosition}% ${beforeLabel}, ${100 - roundedPosition}% ${afterLabel}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={resetPointerDrag}
      onPointerCancel={resetPointerDrag}
      onKeyDown={handleKeyDown}
      style={{ touchAction: "pan-y" }}
      className={[
        "relative w-full cursor-ew-resize overflow-hidden bg-sand select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-accent",
        defaultAspectClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Base Layer: After (Studio) */}
      <img
        src={afterAsset.src}
        alt={afterAsset.alt || afterLabel}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable={false}
        className="pointer-events-none block h-full w-full object-cover object-[50%_22%]"
      />

      {/* Clipped Overlay Layer: Before (Natural) */}
      <div
        aria-hidden="true"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src={beforeAsset.src}
          alt={beforeAsset.alt || beforeLabel}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="block h-full w-full object-cover object-[50%_22%]"
        />
      </div>

      {/* Discreet Corner Labels */}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute bottom-3.5 left-3.5 border border-[#F3EFE8]/25 bg-for-men-surface/65 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#F3EFE8] backdrop-blur-sm transition-opacity duration-150",
          position < 14 ? "opacity-0" : "opacity-100",
        ].join(" ")}
      >
        {beforeLabel}
      </span>

      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute right-3.5 bottom-3.5 border border-[#F3EFE8]/25 bg-for-men-surface/65 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#F3EFE8] backdrop-blur-sm transition-opacity duration-150",
          position > 86 ? "opacity-0" : "opacity-100",
        ].join(" ")}
      >
        {afterLabel}
      </span>

      {/* Fine Vertical Divider + 44x44 Touch Handle */}
      <div
        aria-hidden="true"
        style={{ left: `${position}%` }}
        className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
      >
        <div className="mx-auto h-full w-[1.5px] bg-[#F3EFE8]/90" />

        <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F3EFE8]/85 bg-for-men-surface/75 text-[#F3EFE8] shadow-sm backdrop-blur-sm">
            <MoveHorizontal size={16} strokeWidth={1.5} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BeforeAfterReveal;