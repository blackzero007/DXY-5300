import React, { useRef, useEffect } from 'react';
import { Cell, PathPoint, MazeVisualTheme } from '@/types';
import { drawMazeThumbnail } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';

interface MazeThumbnailProps {
  cells: Cell[][];
  path: PathPoint[];
  start: { x: number; y: number };
  end: { x: number; y: number };
  size?: number;
  className?: string;
}

export const MazeThumbnail: React.FC<MazeThumbnailProps> = ({
  cells,
  path,
  start,
  end,
  size = 80,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { currentMazeTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cells || cells.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawMazeThumbnail(ctx, cells, path, start, end, currentMazeTheme, size);
  }, [cells, path, start, end, size, currentMazeTheme]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={`rounded-lg ${className}`}
      style={{
        background: currentMazeTheme.canvasBackground,
      }}
    />
  );
};
