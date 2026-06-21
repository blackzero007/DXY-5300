import { useRef, useCallback, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { canMoveBetween } from '@/utils/mazeGenerator';

export function usePathDrawing(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const {
    maze,
    isDrawing,
    currentPath,
    startDrawing,
    stopDrawing,
    addPathPoint,
    truncatePath,
    undo,
    redo,
    gameStatus,
    showHintPath,
    hintPath,
    togglePause,
  } = useGameStore();

  const cellSizeRef = useRef<number>(0);
  const offsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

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

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (!maze || gameStatus === 'completed' || gameStatus === 'replaying' || gameStatus === 'paused') return;

    const cell = getCellFromPosition(clientX, clientY);
    if (!cell) return;

    if (currentPath.length === 0) {
      if (cell.x === maze.start.x && cell.y === maze.start.y) {
        startDrawing();
        const timestamp = Date.now() - (useGameStore.getState().startTime || Date.now());
        addPathPoint({ x: cell.x, y: cell.y, timestamp });
      }
    } else {
      const lastPoint = currentPath[currentPath.length - 1];
      if (cell.x === lastPoint.x && cell.y === lastPoint.y) {
        startDrawing();
      }
    }
  }, [maze, currentPath, getCellFromPosition, startDrawing, addPathPoint, gameStatus]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDrawing || !maze || gameStatus === 'paused') return;

    const cell = getCellFromPosition(clientX, clientY);
    if (!cell) return;

    const lastPoint = currentPath[currentPath.length - 1];
    if (!lastPoint) return;

    if (cell.x === lastPoint.x && cell.y === lastPoint.y) return;

    const pathIndex = currentPath.findIndex(p => p.x === cell.x && p.y === cell.y);
    if (pathIndex !== -1 && pathIndex < currentPath.length - 1) {
      truncatePath(pathIndex);
      return;
    }

    if (isValidMove(lastPoint.x, lastPoint.y, cell.x, cell.y)) {
      const timestamp = Date.now() - (useGameStore.getState().startTime || Date.now());
      addPathPoint({ x: cell.x, y: cell.y, timestamp });
    }
  }, [isDrawing, maze, currentPath, getCellFromPosition, isValidMove, addPathPoint, gameStatus, truncatePath]);

  const handleEnd = useCallback(() => {
    stopDrawing();
  }, [stopDrawing]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY);
  }, [handleStart]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleMove(e.clientX, e.clientY);
  }, [handleMove]);

  const handleMouseUp = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      handleStart(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, [handleStart]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, [handleMove]);

  const handleTouchEnd = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  const setCanvasConfig = useCallback((cellSize: number, offset: { x: number; y: number }) => {
    cellSizeRef.current = cellSize;
    offsetRef.current = offset;
  }, []);

  useEffect(() => {
    const handleGlobalMouseUp = () => handleEnd();
    const handleGlobalTouchEnd = () => handleEnd();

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
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
        e.preventDefault();
        if (hintPath.length === 0) {
          showHintPath();
        }
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalTouchEnd);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleEnd, undo, redo, showHintPath, hintPath.length, togglePause]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    setCanvasConfig,
  };
}
