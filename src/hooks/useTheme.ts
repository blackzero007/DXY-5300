import { create } from 'zustand';
import { MazeVisualTheme, MazeThemeId, STORAGE_KEYS } from '@/types';

type Theme = 'light' | 'dark';

export const MAZE_THEMES: Record<MazeThemeId, MazeVisualTheme> = {
  cyberpunk: {
    id: 'cyberpunk',
    name: '赛博朋克霓虹',
    description: '霓虹闪烁，未来都市的迷幻色彩',
    wallColor: '#475569',
    pathColor: '#22d3ee',
    pathShadowColor: '#22d3ee',
    startColor: '#22d3ee',
    startShadowColor: '#22d3ee',
    endColor: '#ec4899',
    endShadowColor: '#ec4899',
    hintPathColor: 'rgba(251, 191, 36, 0.5)',
    canvasBackground: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    canvasBoxShadow: '0 0 30px rgba(34, 211, 238, 0.2), inset 0 0 60px rgba(0, 0, 0, 0.3)',
    completionPulseColor: 'rgba(168, 85, 247, 0.8)',
    previewColors: ['#22d3ee', '#ec4899', '#a855f7', '#1e293b'],
  },
  terminal: {
    id: 'terminal',
    name: '经典绿屏终端',
    description: '复古终端风格，绿色字符矩阵',
    wallColor: '#22543d',
    pathColor: '#4ade80',
    pathShadowColor: '#4ade80',
    startColor: '#86efac',
    startShadowColor: '#86efac',
    endColor: '#f87171',
    endShadowColor: '#f87171',
    hintPathColor: 'rgba(250, 204, 21, 0.5)',
    canvasBackground: 'linear-gradient(135deg, #0a0f0a 0%, #052e16 100%)',
    canvasBoxShadow: '0 0 30px rgba(74, 222, 128, 0.15), inset 0 0 60px rgba(0, 50, 0, 0.5)',
    completionPulseColor: 'rgba(34, 197, 94, 0.8)',
    previewColors: ['#4ade80', '#86efac', '#f87171', '#052e16'],
  },
  sakura: {
    id: 'sakura',
    name: '樱花和风',
    description: '粉色樱花漫舞，温柔的日式美学',
    wallColor: '#b08968',
    pathColor: '#f472b6',
    pathShadowColor: '#ec4899',
    startColor: '#a7f3d0',
    startShadowColor: '#6ee7b7',
    endColor: '#fb7185',
    endShadowColor: '#f43f5e',
    hintPathColor: 'rgba(251, 146, 60, 0.5)',
    canvasBackground: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fce7f3 100%)',
    canvasBoxShadow: '0 0 30px rgba(244, 114, 182, 0.15), inset 0 0 60px rgba(255, 228, 230, 0.5)',
    completionPulseColor: 'rgba(251, 191, 36, 0.8)',
    previewColors: ['#f472b6', '#fb7185', '#a7f3d0', '#fdf2f8'],
  },
  minimal: {
    id: 'minimal',
    name: '极简黑白',
    description: '纯粹的黑白灰，极简主义的优雅',
    wallColor: '#374151',
    pathColor: '#111827',
    pathShadowColor: '#374151',
    startColor: '#6b7280',
    startShadowColor: '#4b5563',
    endColor: '#1f2937',
    endShadowColor: '#111827',
    hintPathColor: 'rgba(107, 114, 128, 0.5)',
    canvasBackground: 'linear-gradient(135deg, #f9fafb 0%, #e5e7eb 100%)',
    canvasBoxShadow: '0 0 30px rgba(0, 0, 0, 0.08), inset 0 0 60px rgba(255, 255, 255, 0.5)',
    completionPulseColor: 'rgba(75, 85, 99, 0.8)',
    previewColors: ['#111827', '#6b7280', '#f9fafb', '#e5e7eb'],
  },
};

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface ThemeStore {
  theme: Theme;
  mazeTheme: MazeThemeId;
  toggleTheme: () => void;
  setMazeTheme: (id: MazeThemeId) => void;
}

const savedMazeTheme = (() => {
  const saved = localStorage.getItem(STORAGE_KEYS.MAZE_THEME) as MazeThemeId;
  return saved && MAZE_THEMES[saved] ? saved : 'cyberpunk';
})();

const savedTheme = (() => {
  const saved = localStorage.getItem('theme') as Theme;
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
})();

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: savedTheme,
  mazeTheme: savedMazeTheme,
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(next);
      localStorage.setItem('theme', next);
      return { theme: next };
    }),
  setMazeTheme: (id: MazeThemeId) => {
    localStorage.setItem(STORAGE_KEYS.MAZE_THEME, id);
    set({ mazeTheme: id });
  },
}));

if (typeof document !== 'undefined') {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(savedTheme);
}

export function useTheme() {
  const { theme, mazeTheme, toggleTheme, setMazeTheme } = useThemeStore();

  const currentMazeTheme = MAZE_THEMES[mazeTheme];

  const getStartGradient = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    gradient.addColorStop(0, hexToRgba(currentMazeTheme.startColor, 0.8));
    gradient.addColorStop(0.5, hexToRgba(currentMazeTheme.startColor, 0.3));
    gradient.addColorStop(1, hexToRgba(currentMazeTheme.startColor, 0));
    return gradient;
  };

  const getEndGradient = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    gradient.addColorStop(0, hexToRgba(currentMazeTheme.endColor, 0.8));
    gradient.addColorStop(0.5, hexToRgba(currentMazeTheme.endColor, 0.3));
    gradient.addColorStop(1, hexToRgba(currentMazeTheme.endColor, 0));
    return gradient;
  };

  const getCompletionPulseGradient = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number
  ) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, currentMazeTheme.completionPulseColor);
    gradient.addColorStop(1, hexToRgba(currentMazeTheme.endColor.startsWith('rgba') ? '#111827' : currentMazeTheme.endColor, 0));
    return gradient;
  };

  return {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
    mazeTheme,
    setMazeTheme,
    currentMazeTheme,
    mazeThemeList: Object.values(MAZE_THEMES),
    getStartGradient,
    getEndGradient,
    getCompletionPulseGradient,
    hexToRgba,
  };
}
