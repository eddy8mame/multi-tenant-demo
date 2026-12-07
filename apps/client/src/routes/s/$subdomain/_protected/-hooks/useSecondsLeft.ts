import { useEffect, useState } from 'react';

export function useSecondsLeft(
  getRemainingTime: () => number,
  initialSeconds: number,
) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  useEffect(() => {
    const id = setInterval(
      () => setSecondsLeft(Math.ceil(getRemainingTime() / 1000)),
      250,
    );
    return () => clearInterval(id);
  }, [getRemainingTime]);
  return secondsLeft;
}

export function formatMinSec(total: number) {
  const s = Math.max(0, total);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
