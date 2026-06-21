import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { useGameStore } from '@/store/gameStore';
import { usePathDrawing } from '@/hooks/usePathDrawing';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useTimer } from '@/hooks/useTimer';
import { PathPoint } from '@/types';

export interface MazeCanvasRef {
  getCanvas: () => HTMLCanvasElement | null;
}

interface MazeCanvasProps {
  replayPath?: PathPoint[];
  replaySpeed?: number;
  onReplayComplete?: () => void;
}

export const MazeCanvas = forwardRef<MazeCanvasRef, MazeCanvasProps>(({
  replayPath,
  replaySpeed = 1,
  onReplayComplete,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
  }));
  const containerRef = useRef<HTMLDivElement>(null);
  const { maze, currentPath, gameStatus, startReplay, stopReplay, hintPath } = useGameStore();
  const {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    setCanvasConfig,
  } = usePathDrawing(canvasRef);
  
  useKeyboardNavigation();
  useTimer();
  
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [cellSize, setCellSize] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [replayIndex, setReplayIndex] = useState(0);
  const animationFrameRef = useRef<number | null>(null);
  const lastReplayTimeRef = useRef<number>(0);

  const updateCanvasSize = useCallback(() => {
    if (!containerRef.current || !maze) return;

    const container = containerRef.current;
    const padding = 40;
    const maxWidth = container.clientWidth - padding;
    const maxHeight = container.clientHeight - padding;

    const aspectRatio = maze.size.width / maze.size.height;
    let width = maxWidth;
    let height = width / aspectRatio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    const newCellSize = Math.floor(Math.min(width / maze.size.width, height / maze.size.height));
    const newOffset = {
      x: (width - maze.size.width * newCellSize) / 2,
      y: (height - maze.size.height * newCellSize) / 2,
    };

    setCanvasSize({ width, height });
    setCellSize(newCellSize);
    setOffset(newOffset);
    setCanvasConfig(newCellSize, newOffset);
  }, [maze, setCanvasConfig]);

  useEffect(() => {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [updateCanvasSize]);

  const drawMaze = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !maze || cellSize === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offset.x, offset.y);

    const wallWidth = Math.max(2, cellSize * 0.1);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = wallWidth;
    ctx.lineCap = 'round';

    maze.cells.forEach((row, y) => {
      row.forEach((cell, x) => {
        const px = x * cellSize;
        const py = y * cellSize;

        if (cell.walls.top) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + cellSize, py);
          ctx.stroke();
        }
        if (cell.walls.right) {
          ctx.beginPath();
          ctx.moveTo(px + cellSize, py);
          ctx.lineTo(px + cellSize, py + cellSize);
          ctx.stroke();
        }
        if (cell.walls.bottom) {
          ctx.beginPath();
          ctx.moveTo(px, py + cellSize);
          ctx.lineTo(px + cellSize, py + cellSize);
          ctx.stroke();
        }
        if (cell.walls.left) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + cellSize);
          ctx.stroke();
        }
      });
    });

    const startX = maze.start.x * cellSize + cellSize / 2;
    const startY = maze.start.y * cellSize + cellSize / 2;
    const endX = maze.end.x * cellSize + cellSize / 2;
    const endY = maze.end.y * cellSize + cellSize / 2;
    const markerRadius = Math.max(2, cellSize * 0.35);

    const startGradient = ctx.createRadialGradient(startX, startY, 0, startX, startY, markerRadius * 2);
    startGradient.addColorStop(0, 'rgba(34, 211, 238, 0.8)');
    startGradient.addColorStop(0.5, 'rgba(34, 211, 238, 0.3)');
    startGradient.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = startGradient;
    ctx.beginPath();
    ctx.arc(startX, startY, markerRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22d3ee';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(startX, startY, markerRadius, 0, Math.PI * 2);
    ctx.fill();

    const endGradient = ctx.createRadialGradient(endX, endY, 0, endX, endY, markerRadius * 2);
    endGradient.addColorStop(0, 'rgba(236, 72, 153, 0.8)');
    endGradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.3)');
    endGradient.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = endGradient;
    ctx.beginPath();
    ctx.arc(endX, endY, markerRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ec4899';
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(endX, endY, markerRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    if (hintPath.length > 1) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = cellSize * 0.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([cellSize * 0.3, cellSize * 0.2]);
      ctx.shadowColor = 'rgba(251, 191, 36, 0.5)';
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.moveTo(
        hintPath[0].x * cellSize + cellSize / 2,
        hintPath[0].y * cellSize + cellSize / 2
      );

      for (let i = 1; i < hintPath.length; i++) {
        ctx.lineTo(
          hintPath[i].x * cellSize + cellSize / 2,
          hintPath[i].y * cellSize + cellSize / 2
        );
      }
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
    }

    const pathToDraw = gameStatus === 'replaying' && replayPath
      ? replayPath.slice(0, replayIndex)
      : currentPath;

    if (pathToDraw.length > 1) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = cellSize * 0.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 10;

      ctx.beginPath();
      const firstPoint = pathToDraw[0];
      ctx.moveTo(
        firstPoint.x * cellSize + cellSize / 2,
        firstPoint.y * cellSize + cellSize / 2
      );

      for (let i = 1; i < pathToDraw.length; i++) {
        const point = pathToDraw[i];
        ctx.lineTo(
          point.x * cellSize + cellSize / 2,
          point.y * cellSize + cellSize / 2
        );
      }
      ctx.stroke();

      if (gameStatus === 'completed') {
        const lastPoint = pathToDraw[pathToDraw.length - 1];
        const pulseRadius = Math.max(1, cellSize * 0.4 + Math.sin(Date.now() / 200) * 5);
        const pulseGradient = ctx.createRadialGradient(
          lastPoint.x * cellSize + cellSize / 2,
          lastPoint.y * cellSize + cellSize / 2,
          0,
          lastPoint.x * cellSize + cellSize / 2,
          lastPoint.y * cellSize + cellSize / 2,
          pulseRadius
        );
        pulseGradient.addColorStop(0, 'rgba(168, 85, 247, 0.8)');
        pulseGradient.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = pulseGradient;
        ctx.beginPath();
        ctx.arc(
          lastPoint.x * cellSize + cellSize / 2,
          lastPoint.y * cellSize + cellSize / 2,
          pulseRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    ctx.restore();
  }, [maze, currentPath, cellSize, offset, gameStatus, replayPath, replayIndex, hintPath]);

  useEffect(() => {
    drawMaze();
    const animationId = requestAnimationFrame(function loop() {
      drawMaze();
      requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(animationId);
  }, [drawMaze]);

  useEffect(() => {
    if (gameStatus === 'replaying' && replayPath && replayIndex < replayPath.length) {
      const animate = (timestamp: number) => {
        if (!lastReplayTimeRef.current) {
          lastReplayTimeRef.current = timestamp;
        }

        const elapsed = timestamp - lastReplayTimeRef.current;
        const targetInterval = 30 / replaySpeed;

        if (elapsed >= targetInterval) {
          setReplayIndex(prev => {
            const next = prev + 1;
            if (next >= replayPath.length) {
              onReplayComplete?.();
              return prev;
            }
            return next;
          });
          lastReplayTimeRef.current = timestamp;
        }

        animationFrameRef.current = requestAnimationFrame(animate);
      };

      animationFrameRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameStatus, replayPath, replayIndex, replaySpeed, onReplayComplete]);

  const startReplayMode = useCallback(() => {
    setReplayIndex(0);
    lastReplayTimeRef.current = 0;
    startReplay();
  }, [startReplay]);

  const stopReplayMode = useCallback(() => {
    setReplayIndex(0);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    stopReplay();
  }, [stopReplay]);

  useEffect(() => {
    if (replayPath && gameStatus !== 'replaying') {
      startReplayMode();
    }
  }, [replayPath, gameStatus, startReplayMode]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="rounded-xl cursor-crosshair"
        style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          boxShadow: '0 0 30px rgba(34, 211, 238, 0.2), inset 0 0 60px rgba(0, 0, 0, 0.3)',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
      
      {gameStatus === 'replaying' && (
        <button
          onClick={stopReplayMode}
          className="absolute bottom-4 right-4 btn-neon-purple text-sm px-4 py-2"
        >
          停止回放
        </button>
      )}
    </div>
  );
});

MazeCanvas.displayName = 'MazeCanvas';
