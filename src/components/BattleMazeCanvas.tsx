import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useBattlePathDrawing } from '@/hooks/useBattlePathDrawing';
import { useBattleKeyboard } from '@/hooks/useBattleKeyboard';
import { useBattleTimer } from '@/hooks/useBattleTimer';
import { useTheme } from '@/hooks/useTheme';
import { PathPoint, PlayerState } from '@/types';
import { Pause, Play } from 'lucide-react';

export interface BattleMazeCanvasRef {
  getCanvas: () => HTMLCanvasElement | null;
}

interface BattleMazeCanvasProps {
  player1Path: PathPoint[];
  player2Path: PathPoint[];
  player1State: PlayerState;
  player2State: PlayerState;
}

const PLAYER1_COLOR = '#22d3ee';
const PLAYER1_SHADOW = '#22d3ee';
const PLAYER2_COLOR = '#ec4899';
const PLAYER2_SHADOW = '#ec4899';

export const BattleMazeCanvas = forwardRef<BattleMazeCanvasRef, BattleMazeCanvasProps>(({
  player1Path,
  player2Path,
  player1State,
  player2State,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
  }));

  const containerRef = useRef<HTMLDivElement>(null);
  const { maze, gameStatus, togglePause } = useGameStore();
  const {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    setCanvasConfig,
    resetTouchMapping,
  } = useBattlePathDrawing(canvasRef);

  useBattleKeyboard();
  useBattleTimer();

  const { currentMazeTheme, getStartGradient, getEndGradient } = useTheme();

  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [cellSize, setCellSize] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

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

  const drawPath = useCallback((
    ctx: CanvasRenderingContext2D,
    path: PathPoint[],
    color: string,
    shadowColor: string,
    isFinished: boolean
  ) => {
    if (path.length < 2) {
      if (path.length === 1) {
        ctx.fillStyle = color;
        ctx.shadowColor = shadowColor;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(
          path[0].x * cellSize + cellSize / 2,
          path[0].y * cellSize + cellSize / 2,
          cellSize * 0.2,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      return;
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = cellSize * 0.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(
      path[0].x * cellSize + cellSize / 2,
      path[0].y * cellSize + cellSize / 2
    );

    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(
        path[i].x * cellSize + cellSize / 2,
        path[i].y * cellSize + cellSize / 2
      );
    }
    ctx.stroke();

    const lastPoint = path[path.length - 1];
    ctx.fillStyle = color;
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(
      lastPoint.x * cellSize + cellSize / 2,
      lastPoint.y * cellSize + cellSize / 2,
      cellSize * 0.25,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (isFinished) {
      const pulseRadius = Math.max(1, cellSize * 0.35 + Math.sin(Date.now() / 200) * 5);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.4 + Math.sin(Date.now() / 300) * 0.3;
      ctx.beginPath();
      ctx.arc(
        lastPoint.x * cellSize + cellSize / 2,
        lastPoint.y * cellSize + cellSize / 2,
        pulseRadius,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.shadowBlur = 0;
  }, [cellSize]);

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

    drawPath(ctx, player1Path, PLAYER1_COLOR, PLAYER1_SHADOW, player1State.finished);
    drawPath(ctx, player2Path, PLAYER2_COLOR, PLAYER2_SHADOW, player2State.finished);

    ctx.restore();
  }, [maze, cellSize, offset, currentMazeTheme, getStartGradient, getEndGradient, player1Path, player2Path, player1State, player2State, drawPath]);

  useEffect(() => {
    drawMaze();
    const animationId = requestAnimationFrame(function loop() {
      drawMaze();
      requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(animationId);
  }, [drawMaze]);

  useEffect(() => {
    if (gameStatus === 'idle') {
      resetTouchMapping();
    }
  }, [gameStatus, resetTouchMapping]);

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
          touchAction: 'none',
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
            <Pause className="w-16 h-16 text-neon-purple mx-auto mb-4 animate-pulse" />
            <div className="text-3xl font-display neon-text-purple mb-2">游戏暂停</div>
            <div className="text-sm text-gray-400 font-mono mb-6">按空格键或点击按钮继续</div>
            <button
              onClick={togglePause}
              className="btn-neon-purple flex items-center justify-center gap-2 px-8 py-3 mx-auto"
            >
              <Play className="w-5 h-5" />
              <span>继续游戏</span>
            </button>
          </div>
        </div>
      )}

      <div className="absolute top-2 left-2 flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-900/70 backdrop-blur-sm border border-cyan-400/30">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PLAYER1_COLOR, boxShadow: `0 0 8px ${PLAYER1_COLOR}` }} />
          <span className="text-xs font-mono text-cyan-300">P1</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-900/70 backdrop-blur-sm border border-pink-400/30">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PLAYER2_COLOR, boxShadow: `0 0 8px ${PLAYER2_COLOR}` }} />
          <span className="text-xs font-mono text-pink-300">P2</span>
        </div>
      </div>
    </div>
  );
});

BattleMazeCanvas.displayName = 'BattleMazeCanvas';
