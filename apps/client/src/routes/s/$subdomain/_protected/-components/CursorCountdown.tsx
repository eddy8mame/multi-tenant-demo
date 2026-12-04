import { useEffect, useRef, useState } from 'react';

const SECONDS_BEFORE_SHOWING = 5;
const CURSOR_GAP = 16;

interface CursorCountdownProps {
  timeout: number;
  getRemainingTime: () => number;
}

export function CursorCountdown({
  timeout,
  getRemainingTime,
}: CursorCountdownProps) {
  const labelRef = useRef<HTMLDivElement>(null);
  const [secondsLeft, setSecondsLeft] = useState(timeout / 1000);

  useEffect(() => {
    const interval = setInterval(
      () => setSecondsLeft(Math.ceil(getRemainingTime() / 1000)),
      250,
    );
    return () => clearInterval(interval);
  }, [getRemainingTime]);

  useEffect(() => {
    const followCursor = (event: PointerEvent) => {
      const label = labelRef.current;
      if (!label || event.pointerType !== 'mouse') return;
      label.style.left = `${event.clientX + CURSOR_GAP}px`;
      label.style.top = `${event.clientY + CURSOR_GAP}px`;
    };
    window.addEventListener('pointermove', followCursor);
    return () => window.removeEventListener('pointermove', followCursor);
  }, []);

  const isVisible = secondsLeft <= timeout / 1000 - SECONDS_BEFORE_SHOWING;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      ref={labelRef}
      aria-hidden
      className={`pointer-events-none fixed -top-full left-0 z-100 rounded-md bg-foreground px-2 py-1 text-xs text-background tabular-nums ring-1 ring-background/40 ${
        isVisible ? '' : 'invisible'
      }`}
    >
      {minutes}:{seconds}
    </div>
  );
}
