import { useEffect } from 'react';
import api from '../lib/api';

export function useTimeTracker() {
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    const pingTime = async () => {
      if (document.visibilityState === 'visible') {
        try {
          await api.post('/study-sessions/ping', { durationMinutes: 1 });
        } catch (error) {
          console.error('Failed to log time:', error);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Start tracking
        intervalId = setInterval(pingTime, 60000);
      } else {
        // Pause tracking when tab is hidden
        clearInterval(intervalId);
      }
    };

    // Initial setup
    if (document.visibilityState === 'visible') {
      intervalId = setInterval(pingTime, 60000);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}
