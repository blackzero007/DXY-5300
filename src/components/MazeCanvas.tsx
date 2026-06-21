import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { useGameStore } from '@/store/gameStore';
import { usePathDrawing } from '@/hooks/usePathDrawing';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useTimer } from '@/hooks/useTimer';
import { useTheme } from '@/hooks/useTheme';
import { PathPoint, HeatmapCell } from '@/types';
import { Pause, Play } from 'lucide-react';

export interface MarkerScreenPositions {
  start: { x: number; y: number };
  end: { x: number; y: number };
}

export interface MazeCanvasRef {
  getCanvas: () => HTMLCanvasElement | null;
  getMarkerScreenPositions: () => MarkerScreenPositions | null;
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
    getMarkerScreenPositions: () => {
      const canvas = canvasRef.current;
      if (!canvas || !maze || cellSize === 0) return null;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const startCanvasX = offset.x + maze.start.x * cellSize + cellSize / 2;
      const startCanvasY = offset.y + maze.start.y * cellSize + cellSize / 2;
      const endCanvasX = offset.x + maze.end.x * cellSize + cellSize / 2;
      const endCanvasY = offset.y + maze.end.y * cellSize + cellSize / 2;
      return {
        start: {
          x: rect.left + startCanvasX / scaleX,
          y: rect.top + startCanvasY / scaleY,
        },
        end: {
          x: rect.left + endCanvasX / scaleX,
          y: rect.top + endCanvasY / scaleY,
        },
      };
    },
  }));
  const containerRef = useRef<HTMLDivElement>(null);
  const { maze, currentPath, gameStatus, startReplay, stopReplay, hintPath, heatmapEnabled, heatmapData, togglePause } = useGameStore();
  const {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    setCanvasConfig,
  } = usePathDrawing(canvasRef);
  const { currentMazeTheme, getStartGradient, getEndGradient, getCompletionPulseGradient, hexToRgba } = useTheme();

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

    ctx.strokeStyle = currentMazeTheme.wallColor;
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

    const startGlowGradient = getStartGradient(ctx, startX, startY, markerRadius);
    ctx.fillStyle = startGlowGradient;
    ctx.beginPath();
    ctx.arc(startX, startY, markerRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = currentMazeTheme.startColor;
    ctx.shadowColor = currentMazeTheme.startShadowColor;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(startX, startY, markerRadius, 0, Math.PI * 2);
    ctx.fill();

    const endGlowGradient = getEndGradient(ctx, endX, endY, markerRadius);
    ctx.fillStyle = endGlowGradient;
    ctx.beginPath();
    ctx.arc(endX, endY, markerRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = currentMazeTheme.endColor;
    ctx.shadowColor = currentMazeTheme.endShadowColor;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(endX, endY, markerRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    const getHeatmapColor = (count: number, maxCount: number): string => {
      const ratio = maxCount > 0 ? count / maxCount : 0;
      const r = Math.round(ratio * 255);
      const b = Math.round((1 - ratio) * 255);
      const g = Math.round(100 * (1 - Math.abs(ratio - 0.5) * 2));
      return `rgba(${r}, ${g}, ${b}, 0.4)`;
    };

    if (heatmapEnabled && heatmapData.length > 0 && maze) {
      const maxCount = Math.max(...heatmapData.map(cell => cell.count));
      const heatmapMap = new Map<string, HeatmapCell>();
      heatmapData.forEach(cell => {
        heatmapMap.set(`${cell.x},${cell.y}`, cell);
      });

      for (let y = 0; y < maze.size.height; y++) {
        for (let x = 0; x < maze.size.width; x++) {
          const key = `${x},${y}`;
          const cellData = heatmapMap.get(key);
          if (cellData) {
            const color = getHeatmapColor(cellData.count, maxCount);
            ctx.fillStyle = color;
            ctx.fillRect(
              x * cellSize + 1,
              y * cellSize + 1,
              cellSize - 2,
              cellSize - 2
            );
          }
        }
      }
    }

    if (hintPath.length > 1) {
      ctx.strokeStyle = currentMazeTheme.hintPathColor;
      ctx.lineWidth = cellSize * 0.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([cellSize * 0.3, cellSize * 0.2]);
      ctx.shadowColor = currentMazeTheme.hintPathColor;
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
      ctx.strokeStyle = currentMazeTheme.pathColor;
      ctx.lineWidth = cellSize * 0.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = currentMazeTheme.pathShadowColor;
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
        const pulseGradient = getCompletionPulseGradient(
          ctx,
          lastPoint.x * cellSize + cellSize / 2,
          lastPoint.y * cellSize + cellSize / 2,
          pulseRadius
        );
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
  }, [maze, currentPath, cellSize, offset, gameStatus, replayPath, replayIndex, hintPath, heatmapEnabled, heatmapData, currentMazeTheme, getStartGradient, getEndGradient, getCompletionPulseGradient, hexToRgba]);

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
        className="rounded-xl cursor-crosshair transition-all duration-500"
        style={{
          background: currentMazeTheme.canvasBackground,
          boxShadow: currentMazeTheme.canvasBoxShadow,
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />

      {gameStatus === 'paused' && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-dark-900/95 backdrop-blur-md z-10">
          <div className="text-center">
            <Pause className="w-16 h-16 text-neon-cyan mx-auto mb-4 animate-pulse" />
            <div className="text-3xl font-display neon-text-cyan mb-2">游戏暂停</div>
            <div className="text-sm text-gray-400 font-mono mb-6">按空格键或点击按钮继续</div>
            <button
              onClick={togglePause}
              className="btn-neon-cyan flex items-center justify-center gap-2 px-8 py-3 mx-auto"
            >
              <Play className="w-5 h-5" />
              <span>继续游戏</span>
            </button>
          </div>
        </div>
      )}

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
