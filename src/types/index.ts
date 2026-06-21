export type Difficulty = 'easy' | 'medium' | 'hard' | 'custom';

export type Algorithm = 'prim' | 'dfs' | 'kruskal' | 'wilson';

export type CornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface CustomMazeConfig {
  width: number;
  height: number;
  algorithm: Algorithm;
  startCorner: CornerPosition;
  endCorner: CornerPosition;
}

export interface CustomMazeRecord {
  id: string;
  config: CustomMazeConfig;
  seed: number;
  size: { width: number; height: number };
  start: { x: number; y: number };
  end: { x: number; y: number };
  completedAt: number;
  time: number;
  pathLength: number;
}

export interface Cell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited?: boolean;
}

export interface PathPoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface Maze {
  id: string;
  date: string;
  difficulty: Difficulty;
  size: {
    width: number;
    height: number;
  };
  cells: Cell[][];
  start: {
    x: number;
    y: number;
  };
  end: {
    x: number;
    y: number;
  };
  algorithm: Algorithm;
  seed: number;
}

export interface GameRecord {
  id: string;
  mazeId: string;
  date: string;
  difficulty: Difficulty;
  playerName: string;
  time: number;
  path: PathPoint[];
  createdAt: number;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  time: number;
  date: string;
  difficulty: Difficulty;
}

export type LeaderboardType = 'daily' | 'weekly';

export type GameMode = 'single' | 'battle';

export interface PlayerState {
  path: PathPoint[];
  isDrawing: boolean;
  elapsedTime: number;
  finished: boolean;
  finishTime: number | null;
}

export interface GameState {
  maze: Maze | null;
  currentPath: PathPoint[];
  isDrawing: boolean;
  gameStatus: 'idle' | 'playing' | 'completed' | 'replaying' | 'paused';
  elapsedTime: number;
  startTime: number | null;
  difficulty: Difficulty;
  algorithm: Algorithm;
  bestRecord: GameRecord | null;
  gameMode: GameMode;
  player1: PlayerState;
  player2: PlayerState;
  winner: 1 | 2 | null;
  customMazeConfig: CustomMazeConfig | null;
  gamePlayMode: 'standard' | 'custom';
}

export const DIFFICULTY_CONFIG: Record<Difficulty, { width: number; height: number; label: string }> = {
  easy: { width: 10, height: 10, label: '简单' },
  medium: { width: 20, height: 20, label: '中等' },
  hard: { width: 30, height: 30, label: '困难' },
  custom: { width: 0, height: 0, label: '自定义' },
};

export interface CheckInData {
  lastCheckInDate: string;
  streak: number;
}

export interface SoundSettings {
  enabled: boolean;
  volume: number;
}

export type AchievementId =
  | 'first_clear'
  | 'speed_master'
  | 'maze_master'
  | 'perfect_path'
  | 'streak_7';

export interface MazeVisualTheme {
  id: string;
  name: string;
  description: string;
  wallColor: string;
  pathColor: string;
  pathShadowColor: string;
  startColor: string;
  startShadowColor: string;
  endColor: string;
  endShadowColor: string;
  hintPathColor: string;
  canvasBackground: string;
  canvasBoxShadow: string;
  completionPulseColor: string;
  previewColors: string[];
}

export type MazeThemeId = 'cyberpunk' | 'terminal' | 'sakura' | 'minimal';

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'completion' | 'speed' | 'skill' | 'social';
}

export interface UnlockedAchievement {
  id: AchievementId;
  unlockedAt: number;
}

export interface HeatmapCell {
  x: number;
  y: number;
  count: number;
}

export const STORAGE_KEYS = {
  GAME_RECORDS: 'maze_game_records',
  LEADERBOARD: 'maze_leaderboard',
  PLAYER_NAME: 'maze_player_name',
  TODAY_MAZE: 'maze_today',
  CHECK_IN: 'maze_check_in',
  SOUND_SETTINGS: 'maze_sound_settings',
  ACHIEVEMENTS: 'maze_achievements',
  MAZE_THEME: 'maze_visual_theme',
  CUSTOM_MAZE_RECORDS: 'maze_custom_records',
  TUTORIAL_COMPLETED: 'maze_tutorial_completed',
};
