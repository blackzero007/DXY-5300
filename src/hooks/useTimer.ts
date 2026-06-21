import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { audioManager } from '@/utils/audioManager';

const TIME_MILESTONES = [30000, 60000, 120000, 180000];
const WARNING_THRESHOLD = 180000;

export function useTimer() {
  const { gameStatus, startTime, setElapsedTime, soundEnabled } = useGameStore();
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastMilestoneRef = useRef<number>(0);
  const warningPlayedRef = useRef<boolean>(false);

  const playMilestoneSound = useCallback(() => {
    if (soundEnabled) {
      audioManager.playCountdown();
    }
  }, [soundEnabled]);

  const playWarningSound = useCallback(() => {
    if (soundEnabled && !warningPlayedRef.current) {
      warningPlayedRef.current = true;
      audioManager.playTimeWarning();
    }
  }, [soundEnabled]);

  const updateTimer = useCallback(() => {
    if (startTimeRef.current && gameStatus === 'playing') {
      const elapsed = Date.now() - startTimeRef.current;
      setElapsedTime(elapsed);

      for (const milestone of TIME_MILESTONES) {
        if (elapsed >= milestone && lastMilestoneRef.current < milestone) {
          lastMilestoneRef.current = milestone;
          playMilestoneSound();
          break;
        }
      }

      if (elapsed >= WARNING_THRESHOLD) {
        playWarningSound();
      }

      animationRef.current = requestAnimationFrame(updateTimer);
    }
  }, [gameStatus, setElapsedTime, playMilestoneSound, playWarningSound]);

  useEffect(() => {
    if (gameStatus === 'playing' && startTime) {
      startTimeRef.current = startTime;
      lastMilestoneRef.current = 0;
      warningPlayedRef.current = false;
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
