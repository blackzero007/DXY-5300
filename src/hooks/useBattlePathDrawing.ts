import { useRef, useCallback, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { canMoveBetween } from '@/utils/mazeGenerator';

export function useBattlePathDrawing(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const {
    maze,
    gameStatus,
    player1,
    player2,
    battleStartDrawing,
    battleStopDrawing,
    battleAddPathPoint,
    battleTruncatePath,
    togglePause,
  } = useGameStore();

  const cellSizeRef = useRef<number>(0);
  const offsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchPlayerMapRef = useRef<Map<number, 1 | 2>>(new Map());
  const nextPlayerRef = useRef<1 | 2>(1);

  const getPlayerState = useCallback((player: 1 | 2) => {
    return player === 1 ? player1 : player2;
  }, [player1, player2]);

  const getCellFromPosition = useCallback((clientX: number, clientY: number): { x: number; y: number } | null => {
    if (!canvasRef.current || !maze) return null;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = clientX - rect.left - offsetRef.current.x;
    const y = clientY - rect.top - offsetRef.current.y;

    const cellX = Math.floor(x / cellSizeRef.current);
    const cellY = Math.floor(y / cellSizeRef.current);

    if (cellX >= 0 && cellX < maze.size.width && cellY >= 0 && cellY < maze.size.height) {
      return { x: cellX, y: cellY };
    }
    return null;
  }, [canvasRef, maze]);

  const isValidMove = useCallback((fromX: number, fromY: number, toX: number, toY: number): boolean => {
    if (!maze) return false;
    return canMoveBetween(maze.cells, fromX, fromY, toX, toY);
  }, [maze]);

  const handleStart = useCallback((clientX: number, clientY: number, player: 1 | 2) => {
    if (!maze || gameStatus === 'completed' || gameStatus === 'paused') return;

    const cell = getCellFromPosition(clientX, clientY);
    if (!cell) return;

    const ps = getPlayerState(player);

    if (ps.path.length === 0) {
      if (cell.x === maze.start.x && cell.y === maze.start.y) {
        battleStartDrawing(player);
        const timestamp = Date.now() - (useGameStore.getState().startTime || Date.now());
        battleAddPathPoint(player, { x: cell.x, y: cell.y, timestamp });
      }
    } else {
      const lastPoint = ps.path[ps.path.length - 1];
      if (cell.x === lastPoint.x && cell.y === lastPoint.y) {
        battleStartDrawing(player);
      }
    }
  }, [maze, gameStatus, getCellFromPosition, getPlayerState, battleStartDrawing, battleAddPathPoint]);

  const handleMove = useCallback((clientX: number, clientY: number, player: 1 | 2) => {
    if (!maze || gameStatus !== 'playing') return;

    const ps = getPlayerState(player);
    if (!ps.isDrawing) return;

    const cell = getCellFromPosition(clientX, clientY);
    if (!cell) return;

    const lastPoint = ps.path[ps.path.length - 1];
    if (!lastPoint) return;

    if (cell.x === lastPoint.x && cell.y === lastPoint.y) return;

    const pathIndex = ps.path.findIndex(p => p.x === cell.x && p.y === cell.y);
    if (pathIndex !== -1 && pathIndex < ps.path.length - 1) {
      battleTruncatePath(player, pathIndex);
      return;
    }

    if (isValidMove(lastPoint.x, lastPoint.y, cell.x, cell.y)) {
      const timestamp = Date.now() - (useGameStore.getState().startTime || Date.now());
      battleAddPathPoint(player, { x: cell.x, y: cell.y, timestamp });
    }
  }, [maze, gameStatus, getPlayerState, getCellFromPosition, isValidMove, battleAddPathPoint, battleTruncatePath]);

  const handleEnd = useCallback((player: 1 | 2) => {
    battleStopDrawing(player);
  }, [battleStopDrawing]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY, 1);
  }, [handleStart]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleMove(e.clientX, e.clientY, 1);
  }, [handleMove]);

  const handleMouseUp = useCallback(() => {
    handleEnd(1);
  }, [handleEnd]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (!touchPlayerMapRef.current.has(touch.identifier)) {
        const assignedPlayer: 1 | 2 = nextPlayerRef.current;
        touchPlayerMapRef.current.set(touch.identifier, assignedPlayer);
        nextPlayerRef.current = assignedPlayer === 1 ? 2 : 1;
        handleStart(touch.clientX, touch.clientY, assignedPlayer);
      }
    }
  }, [handleStart]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i];
      const player = touchPlayerMapRef.current.get(touch.identifier);
      if (player) {
        handleMove(touch.clientX, touch.clientY, player);
      }
    }
  }, [handleMove]);

  const handleTouchEnd = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const player = touchPlayerMapRef.current.get(touch.identifier);
      if (player) {
        handleEnd(player);
        touchPlayerMapRef.current.delete(touch.identifier);
      }
    }
  }, [handleEnd]);

  const setCanvasConfig = useCallback((cellSize: number, offset: { x: number; y: number }) => {
    cellSizeRef.current = cellSize;
    offsetRef.current = offset;
  }, []);

  const resetTouchMapping = useCallback(() => {
    touchPlayerMapRef.current.clear();
    nextPlayerRef.current = 1;
  }, []);

  useEffect(() => {
    const isEditableElement = (target: EventTarget | null): boolean => {
      if (!target || !(target instanceof HTMLElement)) return false;
      const tagName = target.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return true;
      }
      return target.isContentEditable;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    setCanvasConfig,
    resetTouchMapping,
  };
}
