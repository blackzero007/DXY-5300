import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { canMoveBetween } from '@/utils/mazeGenerator';

export function useBattleKeyboard() {
  const { gameStatus } = useGameStore();

  const p1KeysPressed = useRef<Set<string>>(new Set());
  const p2KeysPressed = useRef<Set<string>>(new Set());
  const p1MoveInterval = useRef<number | null>(null);
  const p2MoveInterval = useRef<number | null>(null);
  const p1Shift = useRef(false);
  const p2Shift = useRef(false);

  const NORMAL_DELAY = 120;
  const FAST_DELAY = 50;

  const isEditableElement = useCallback((target: EventTarget | null): boolean => {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tagName = target.tagName.toLowerCase();
    return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || target.isContentEditable;
  }, []);

  const getP1Direction = useCallback((key: string): 'up' | 'down' | 'left' | 'right' | null => {
    switch (key) {
      case 'w': case 'W': return 'up';
      case 's': case 'S': return 'down';
      case 'a': case 'A': return 'left';
      case 'd': case 'D': return 'right';
      default: return null;
    }
  }, []);

  const getP2Direction = useCallback((key: string): 'up' | 'down' | 'left' | 'right' | null => {
    switch (key) {
      case 'ArrowUp': return 'up';
      case 'ArrowDown': return 'down';
      case 'ArrowLeft': return 'left';
      case 'ArrowRight': return 'right';
      default: return null;
    }
  }, []);

  const movePlayer = useCallback((player: 1 | 2, direction: 'up' | 'down' | 'left' | 'right') => {
    const state = useGameStore.getState();
    if (!state.maze || state.gameStatus === 'completed' || state.gameStatus === 'paused') return;

    const ps = player === 1 ? state.player1 : state.player2;
    if (ps.finished) return;

    const directionDelta: Record<string, { dx: number; dy: number }> = {
      up: { dx: 0, dy: -1 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 },
      right: { dx: 1, dy: 0 },
    };

    const delta = directionDelta[direction];
    let lastPoint = ps.path[ps.path.length - 1];

    if (!lastPoint) {
      if (state.gameStatus === 'idle' || state.gameStatus === 'playing') {
        lastPoint = { x: state.maze.start.x, y: state.maze.start.y, timestamp: 0 };
        if (state.gameStatus === 'idle') {
          state.battleStartDrawing(player);
        }
        const timestamp = Date.now() - (state.startTime || Date.now());
        state.battleAddPathPoint(player, { x: lastPoint.x, y: lastPoint.y, timestamp });
      }
      return;
    }

    const newX = lastPoint.x + delta.dx;
    const newY = lastPoint.y + delta.dy;

    if (!canMoveBetween(state.maze.cells, lastPoint.x, lastPoint.y, newX, newY)) return;

    const pathIndex = ps.path.findIndex(p => p.x === newX && p.y === newY);
    if (pathIndex !== -1 && pathIndex < ps.path.length - 1) {
      state.battleTruncatePath(player, pathIndex);
      return;
    }

    if (!ps.isDrawing) {
      state.battleStartDrawing(player);
    }

    const timestamp = Date.now() - (state.startTime || Date.now());
    state.battleAddPathPoint(player, { x: newX, y: newY, timestamp });
  }, []);

  const startP1Moving = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (p1MoveInterval.current) clearInterval(p1MoveInterval.current);
    movePlayer(1, direction);
    const delay = p1Shift.current ? FAST_DELAY : NORMAL_DELAY;
    p1MoveInterval.current = window.setInterval(() => {
      const keys = Array.from(p1KeysPressed.current);
      for (const key of keys) {
        const dir = getP1Direction(key);
        if (dir) { movePlayer(1, dir); break; }
      }
    }, delay);
  }, [movePlayer, getP1Direction]);

  const startP2Moving = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (p2MoveInterval.current) clearInterval(p2MoveInterval.current);
    movePlayer(2, direction);
    const delay = p2Shift.current ? FAST_DELAY : NORMAL_DELAY;
    p2MoveInterval.current = window.setInterval(() => {
      const keys = Array.from(p2KeysPressed.current);
      for (const key of keys) {
        const dir = getP2Direction(key);
        if (dir) { movePlayer(2, dir); break; }
      }
    }, delay);
  }, [movePlayer, getP2Direction]);

  const stopP1Moving = useCallback(() => {
    if (p1MoveInterval.current) { clearInterval(p1MoveInterval.current); p1MoveInterval.current = null; }
    const keys = Array.from(p1KeysPressed.current);
    for (const key of keys) {
      const dir = getP1Direction(key);
      if (dir) { startP1Moving(dir); return; }
    }
  }, [getP1Direction, startP1Moving]);

  const stopP2Moving = useCallback(() => {
    if (p2MoveInterval.current) { clearInterval(p2MoveInterval.current); p2MoveInterval.current = null; }
    const keys = Array.from(p2KeysPressed.current);
    for (const key of keys) {
      const dir = getP2Direction(key);
      if (dir) { startP2Moving(dir); return; }
    }
  }, [getP2Direction, startP2Moving]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus === 'completed' || gameStatus === 'paused') return;
      if (isEditableElement(e.target)) return;

      const p1Dir = getP1Direction(e.key);
      if (p1Dir) {
        e.preventDefault();
        if (!p1KeysPressed.current.has(e.key)) {
          p1KeysPressed.current.add(e.key);
          startP1Moving(p1Dir);
        }
        return;
      }

      const p2Dir = getP2Direction(e.key);
      if (p2Dir) {
        e.preventDefault();
        if (!p2KeysPressed.current.has(e.key)) {
          p2KeysPressed.current.add(e.key);
          startP2Moving(p2Dir);
        }
        return;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;

      if (p1KeysPressed.current.has(e.key)) {
        p1KeysPressed.current.delete(e.key);
        stopP1Moving();
      }
      if (p2KeysPressed.current.has(e.key)) {
        p2KeysPressed.current.delete(e.key);
        stopP2Moving();
      }
    };

    const handleBlur = () => {
      p1KeysPressed.current.clear();
      p2KeysPressed.current.clear();
      if (p1MoveInterval.current) { clearInterval(p1MoveInterval.current); p1MoveInterval.current = null; }
      if (p2MoveInterval.current) { clearInterval(p2MoveInterval.current); p2MoveInterval.current = null; }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (p1MoveInterval.current) clearInterval(p1MoveInterval.current);
      if (p2MoveInterval.current) clearInterval(p2MoveInterval.current);
    };
  }, [gameStatus, isEditableElement, getP1Direction, getP2Direction, startP1Moving, startP2Moving, stopP1Moving, stopP2Moving]);
}
