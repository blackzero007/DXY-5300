import { Achievement, AchievementId } from '@/types';

export const ACHIEVEMENTS: Record<AchievementId, Achievement> = {
  first_clear: {
    id: 'first_clear',
    name: '初次通关',
    description: '首次完成任意迷宫',
    icon: '🏆',
    rarity: 'common',
    category: 'completion',
  },
  speed_master: {
    id: 'speed_master',
    name: '速度达人',
    description: '30秒内完成简单难度迷宫',
    icon: '⚡',
    rarity: 'rare',
    category: 'speed',
  },
  maze_master: {
    id: 'maze_master',
    name: '迷宫大师',
    description: '完成困难难度迷宫',
    icon: '👑',
    rarity: 'epic',
    category: 'completion',
  },
  perfect_path: {
    id: 'perfect_path',
    name: '完美路径',
    description: '路径步数不超过最短路径的120%',
    icon: '🎯',
    rarity: 'epic',
    category: 'skill',
  },
  streak_7: {
    id: 'streak_7',
    name: '连击×7',
    description: '连续7天签到',
    icon: '🔥',
    rarity: 'legendary',
    category: 'social',
  },
};

export const ACHIEVEMENT_LIST: Achievement[] = Object.values(ACHIEVEMENTS);

export const RARITY_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  common: {
    bg: 'bg-gray-100 dark:bg-gray-800',
    border: 'border-gray-300 dark:border-gray-600',
    text: 'text-gray-700 dark:text-gray-300',
    glow: '',
  },
  rare: {
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    border: 'border-blue-400 dark:border-blue-500',
    text: 'text-blue-700 dark:text-blue-300',
    glow: 'shadow-blue-500/30',
  },
  epic: {
    bg: 'bg-purple-100 dark:bg-purple-900/30',
    border: 'border-purple-400 dark:border-purple-500',
    text: 'text-purple-700 dark:text-purple-300',
    glow: 'shadow-purple-500/30',
  },
  legendary: {
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    border: 'border-amber-400 dark:border-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    glow: 'shadow-amber-500/50',
  },
};

export const RARITY_LABELS: Record<string, string> = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
};

export const CATEGORY_LABELS: Record<string, string> = {
  completion: '通关',
  speed: '速度',
  skill: '技巧',
  social: '社交',
};
