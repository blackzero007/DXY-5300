import { Difficulty, DIFFICULTY_CONFIG } from '@/types';
import { formatTime } from './dateUtils';

export interface WatermarkOptions {
  date: string;
  difficulty: Difficulty;
  time: number;
  playerName?: string;
}

export async function canvasToBlob(canvas: HTMLCanvasElement, type: string = 'image/png', quality: number = 0.95): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert canvas to blob'));
        }
      },
      type,
      quality
    );
  });
}

export function addWatermark(
  canvas: HTMLCanvasElement,
  options: WatermarkOptions
): HTMLCanvasElement {
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const ctx = tempCanvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get 2D context');
  }

  ctx.drawImage(canvas, 0, 0);

  const padding = 20;
  const fontSize = Math.max(12, Math.floor(canvas.width / 45));
  const lineHeight = fontSize * 1.4;
  const difficultyLabel = DIFFICULTY_CONFIG[options.difficulty].label;

  ctx.save();
  ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;
  ctx.textBaseline = 'bottom';

  const lines = [
    `日期: ${options.date}`,
    `难度: ${difficultyLabel}`,
    `用时: ${formatTime(options.time)}`,
  ];

  if (options.playerName) {
    lines.push(`玩家: ${options.playerName}`);
  }

  const maxWidth = Math.max(...lines.map(line => ctx.measureText(line).width));
  const boxWidth = maxWidth + padding * 2;
  const boxHeight = lines.length * lineHeight + padding * 2;
  const boxX = canvas.width - boxWidth - padding;
  const boxY = canvas.height - boxHeight - padding;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 8);
  ctx.fill();

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const gradient = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxHeight);
  gradient.addColorStop(0, '#22d3ee');
  gradient.addColorStop(1, '#a855f7');
  ctx.fillStyle = gradient;

  lines.forEach((line, index) => {
    const textY = boxY + padding + (index + 1) * lineHeight;
    ctx.fillText(line, boxX + padding, textY);
  });

  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.font = `bold ${fontSize * 2.5}px 'Press Start 2P', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MAZE', canvas.width / 2, canvas.height / 2);

  ctx.restore();

  return tempCanvas;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(blob: Blob): Promise<void> {
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob,
      }),
    ]);
  } catch {
    console.warn('Clipboard API failed, trying fallback...');
    const item = new ClipboardItem({ 'image/png': blob });
    await navigator.clipboard.write([item]);
  }
}

export async function exportMazeAsImage(
  canvas: HTMLCanvasElement,
  watermarkOptions: WatermarkOptions,
  filename?: string
): Promise<void> {
  const watermarkedCanvas = addWatermark(canvas, watermarkOptions);
  const blob = await canvasToBlob(watermarkedCanvas);
  const defaultFilename = `maze-${watermarkOptions.date}-${watermarkOptions.difficulty}.png`;
  downloadBlob(blob, filename || defaultFilename);
}

export async function copyMazeToClipboard(
  canvas: HTMLCanvasElement,
  watermarkOptions: WatermarkOptions
): Promise<void> {
  const watermarkedCanvas = addWatermark(canvas, watermarkOptions);
  const blob = await canvasToBlob(watermarkedCanvas);
  await copyToClipboard(blob);
}

export function generateFilename(options: WatermarkOptions): string {
  const timeStr = formatTime(options.time).replace(/[.:]/g, '-');
  return `maze-${options.date}-${options.difficulty}-${timeStr}.png`;
}
