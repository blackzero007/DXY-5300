import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useKeyboardNavigation() {
  const { moveByDirection, gameStatus } = useGameStore();

  const keysPressed = useRef<Set<string>>(new Set());
  const moveIntervalRef = useRef<number | null>(null);
  const isShiftPressed = useRef(false);

  const NORMAL_DELAY = 120;
  const FAST_DELAY = 50;

  const isEditableElement = useCallback((target: EventTarget | null): boolean => {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tagName = target.tagName.toLowerCase();
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
      return true;
    }
    return target.isContentEditable;
  }, []);

  const getDirectionFromKey = useCallback((key: string): 'up' | 'down' | 'left' | 'right' | null => {
    switch (key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        return 'up';
      case 'ArrowDown':
      case 's':
      case 'S':
        return 'down';
      case 'ArrowLeft':
      case 'a':
      case 'A':
        return 'left';
      case 'ArrowRight':
      case 'd':
      case 'D':
        return 'right';
      default:
        return null;
    }
  }, []);

  const getCurrentDirection = useCallback((): 'up' | 'down' | 'left' | 'right' | null => {
    const keys = Array.from(keysPressed.current);
    for (const key of keys) {
      const direction = getDirectionFromKey(key);
      if (direction) return direction;
    }
    return null;
  }, [getDirectionFromKey]);

  const startMoving = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
    }

    moveByDirection(direction);

    const delay = isShiftPressed.current ? FAST_DELAY : NORMAL_DELAY;
    moveIntervalRef.current = window.setInterval(() => {
      const currentDir = getCurrentDirection();
      if (currentDir) {
        moveByDirection(currentDir);
      }
    }, delay);
  }, [moveByDirection, getCurrentDirection]);

  const stopMoving = useCallback(() => {
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }

    const remainingDirection = getCurrentDirection();
    if (remainingDirection) {
      startMoving(remainingDirection);
    }
  }, [getCurrentDirection, startMoving]);

  const updateMoveSpeed = useCallback(() => {
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      const currentDir = getCurrentDirection();
      if (currentDir) {
        const delay = isShiftPressed.current ? FAST_DELAY : NORMAL_DELAY;
        moveIntervalRef.current = window.setInterval(() => {
          const dir = getCurrentDirection();
          if (dir) {
            moveByDirection(dir);
          }
        }, delay);
      }
    }
  }, [getCurrentDirection, moveByDirection]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus === 'completed' || gameStatus === 'replaying' || gameStatus === 'paused') return;
      if (isEditableElement(e.target)) return;

      if (e.key === 'Shift') {
        isShiftPressed.current = true;
        updateMoveSpeed();
        return;
      }

      const direction = getDirectionFromKey(e.key);
      if (direction) {
        e.preventDefault();
        if (!keysPressed.current.has(e.key)) {
          keysPressed.current.add(e.key);
          startMoving(direction);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;

      if (e.key === 'Shift') {
        isShiftPressed.current = false;
        updateMoveSpeed();
        return;
      }

      const direction = getDirectionFromKey(e.key);
      if (direction) {
        keysPressed.current.delete(e.key);
        stopMoving();
      }
    };

    const handleBlur = () => {
      keysPressed.current.clear();
      isShiftPressed.current = false;
      stopMoving();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
      }
    };
  }, [gameStatus, isEditableElement, getDirectionFromKey, startMoving, stopMoving, updateMoveSpeed]);
}
