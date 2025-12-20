import { useEffect, useRef } from 'react';

export function usePolling<T>(
  callback: () => Promise<T> | void,
  interval: number,
  enabled: boolean = true
) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled || interval <= 0) return;

    let timeoutId: any;

    const poll = async () => {
      try {
        await savedCallback.current();
      } catch (error) {
        console.error('[Polling] Error:', error);
      } finally {
        timeoutId = setTimeout(poll, interval);
      }
    };

    // Initial call
    poll();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [interval, enabled]);
}

