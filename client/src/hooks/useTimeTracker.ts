import { useEffect, useRef } from 'react';
import api from '../lib/api';

const IDLE_THRESHOLD_MS = 3 * 60 * 1000; // Pause tracking after 3 minutes of inactivity

export function useTimeTracker() {
  const lastActivityRef = useRef<number>(Date.now());

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const pingTime = async () => {
      const isActiveRecently = Date.now() - lastActivityRef.current < IDLE_THRESHOLD_MS;
      if (document.visibilityState === 'visible' && isActiveRecently) {
        try {
          await api.post('/study-sessions/ping', { durationMinutes: 1 });
        } catch (error) {
          console.error('Failed to log time:', error);
        }
      }
    };

    const startTimer = () => {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(pingTime, 60000);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        markActive();
        startTimer();
      } else if (intervalId) {
        clearInterval(intervalId);
        intervalId = undefined;
      }
    };

    if (document.visibilityState === 'visible') {
      startTimer();
    }

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const;
    events.forEach(ev => window.addEventListener(ev, markActive, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (intervalId) clearInterval(intervalId);
      events.forEach(ev => window.removeEventListener(ev, markActive));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}
