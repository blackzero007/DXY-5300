import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useBattleTimer() {
  const { gameStatus, startTime, battleSetElapsedTime } = useGameStore();
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (gameStatus === 'playing' && startTime) {
      startTimeRef.current = startTime;
      const updateTimer = () => {
        if (startTimeRef.current) {
          const elapsed = Date.now() - startTimeRef.current;
          battleSetElapsedTime(1, elapsed);
          battleSetElapsedTime(2, elapsed);
          animationRef.current = requestAnimationFrame(updateTimer);
        }
      };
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
  }, [gameStatus, startTime, battleSetElapsedTime]);
}
