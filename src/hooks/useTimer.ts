import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useTimer() {
  const { gameStatus, startTime, setElapsedTime } = useGameStore();
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const updateTimer = useCallback(() => {
    if (startTimeRef.current && gameStatus === 'playing') {
      const elapsed = Date.now() - startTimeRef.current;
      setElapsedTime(elapsed);
      animationRef.current = requestAnimationFrame(updateTimer);
    }
  }, [gameStatus, setElapsedTime]);

  useEffect(() => {
    if (gameStatus === 'playing' && startTime) {
      startTimeRef.current = startTime;
      animationRef.current = requestAnimationFrame(updateTimer);
    } else if (gameStatus !== 'playing') {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameStatus, startTime, updateTimer]);

  const stopTimer = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  return { stopTimer };
}
