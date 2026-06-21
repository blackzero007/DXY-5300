import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Cell, PathPoint, MazeVisualTheme } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function drawMazeThumbnail(
  ctx: CanvasRenderingContext2D,
  cells: Cell[][],
  path: PathPoint[],
  start: { x: number; y: number },
  end: { x: number; y: number },
  theme: MazeVisualTheme,
  size: number
): void {
  const width = cells[0].length
  const height = cells.length
  const cellSize = Math.floor(size / Math.max(width, height))
  const offsetX = (size - width * cellSize) / 2
  const offsetY = (size - height * cellSize) / 2

  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.translate(offsetX, offsetY)

  const wallWidth = Math.max(1, cellSize * 0.15)
  ctx.strokeStyle = theme.wallColor
  ctx.lineWidth = wallWidth
  ctx.lineCap = 'round'

  cells.forEach((row, y) => {
    row.forEach((cell, x) => {
      const px = x * cellSize
      const py = y * cellSize

      if (cell.walls.top) {
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px + cellSize, py)
        ctx.stroke()
      }
      if (cell.walls.right) {
        ctx.beginPath()
        ctx.moveTo(px + cellSize, py)
        ctx.lineTo(px + cellSize, py + cellSize)
        ctx.stroke()
      }
      if (cell.walls.bottom) {
        ctx.beginPath()
        ctx.moveTo(px, py + cellSize)
        ctx.lineTo(px + cellSize, py + cellSize)
        ctx.stroke()
      }
      if (cell.walls.left) {
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px, py + cellSize)
        ctx.stroke()
      }
    })
  })

  const markerRadius = Math.max(2, cellSize * 0.35)

  const startX = start.x * cellSize + cellSize / 2
  const startY = start.y * cellSize + cellSize / 2
  ctx.fillStyle = theme.startColor
  ctx.beginPath()
  ctx.arc(startX, startY, markerRadius, 0, Math.PI * 2)
  ctx.fill()

  const endX = end.x * cellSize + cellSize / 2
  const endY = end.y * cellSize + cellSize / 2
  ctx.fillStyle = theme.endColor
  ctx.beginPath()
  ctx.arc(endX, endY, markerRadius, 0, Math.PI * 2)
  ctx.fill()

  if (path.length > 1) {
    ctx.strokeStyle = theme.pathColor
    ctx.lineWidth = Math.max(1, cellSize * 0.4)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.beginPath()
    ctx.moveTo(
      path[0].x * cellSize + cellSize / 2,
      path[0].y * cellSize + cellSize / 2
    )

    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(
        path[i].x * cellSize + cellSize / 2,
        path[i].y * cellSize + cellSize / 2
      )
    }
    ctx.stroke()
  }

  ctx.restore()
}

export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function getPlayerColor(playerName: string): string {
  const hash = hashString(playerName);
  const hue = hash % 360;
  const saturation = 65 + (hash % 20);
  const lightness = 50 + (hash % 15);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

export function getPlayerInitial(playerName: string): string {
  if (!playerName || playerName.length === 0) return '?';
  const trimmed = playerName.trim();
  if (trimmed.length === 0) return '?';
  return trimmed.charAt(0).toUpperCase();
}
