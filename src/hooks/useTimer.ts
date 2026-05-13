import { useState, useEffect } from 'react';

export function useTimer(startTimestamp: number | null): string {
  const [elapsed, setElapsed] = useState('00:00');

  useEffect(() => {
    if (startTimestamp === null) {
      setElapsed('00:00');
      return;
    }

    function tick() {
      const diff = Date.now() - startTimestamp!;
      const totalSeconds = Math.floor(diff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const pad = (n: number) => n.toString().padStart(2, '0');

      if (hours > 0) {
        setElapsed(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
      } else {
        setElapsed(`${pad(minutes)}:${pad(seconds)}`);
      }
    }

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startTimestamp]);

  return elapsed;
}
