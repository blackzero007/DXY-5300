import { GameRecord, Maze, Difficulty, AchievementId, Achievement } from '@/types';
import { ACHIEVEMENTS } from './achievements';
import { unlockAchievement, getGameRecords, isAchievementUnlocked } from './storage';
import { findShortestPath } from './mazeGenerator';

export interface GameCompletionContext {
  record: GameRecord;
  maze: Maze;
  difficulty: Difficulty;
  elapsedTime: number;
}

export interface CheckInContext {
  streak: number;
}

export type AchievementContext = GameCompletionContext | CheckInContext;

export function checkGameCompletionAchievements(
  context: GameCompletionContext
): Achievement[] {
  const newlyUnlocked: Achievement[] = [];
  const { record, maze, difficulty, elapsedTime } = context;

  if (!isAchievementUnlocked('first_clear')) {
    if (getGameRecords().length >= 1) {
      const unlocked = unlockAchievement('first_clear');
      if (unlocked) {
        newlyUnlocked.push(ACHIEVEMENTS.first_clear);
      }
    }
  }

  if (!isAchievementUnlocked('speed_master')) {
    if (difficulty === 'easy' && elapsedTime <= 30000) {
      const unlocked = unlockAchievement('speed_master');
      if (unlocked) {
        newlyUnlocked.push(ACHIEVEMENTS.speed_master);
      }
    }
  }

  if (!isAchievementUnlocked('maze_master')) {
    if (difficulty === 'hard') {
      const unlocked = unlockAchievement('maze_master');
      if (unlocked) {
        newlyUnlocked.push(ACHIEVEMENTS.maze_master);
      }
    }
  }

  if (!isAchievementUnlocked('perfect_path')) {
    const shortestPath = findShortestPath(maze.cells, maze.start, maze.end);
    const shortestPathLength = shortestPath.length;
    const playerPathLength = record.path.length;

    if (shortestPathLength > 0 && playerPathLength <= shortestPathLength * 1.2) {
      const unlocked = unlockAchievement('perfect_path');
      if (unlocked) {
        newlyUnlocked.push(ACHIEVEMENTS.perfect_path);
      }
    }
  }

  return newlyUnlocked;
}

export function checkCheckInAchievements(
  context: CheckInContext
): Achievement[] {
  const newlyUnlocked: Achievement[] = [];
  const { streak } = context;

  if (!isAchievementUnlocked('streak_7')) {
    if (streak >= 7) {
      const unlocked = unlockAchievement('streak_7');
      if (unlocked) {
        newlyUnlocked.push(ACHIEVEMENTS.streak_7);
      }
    }
  }

  return newlyUnlocked;
}

export function checkAchievements(type: 'game_completion', context: GameCompletionContext): Achievement[];
export function checkAchievements(type: 'check_in', context: CheckInContext): Achievement[];
export function checkAchievements(type: string, context: AchievementContext): Achievement[] {
  switch (type) {
    case 'game_completion':
      return checkGameCompletionAchievements(context as GameCompletionContext);
    case 'check_in':
      return checkCheckInAchievements(context as CheckInContext);
    default:
      return [];
  }
}

export function getAchievementProgress(id: AchievementId): { current: number; target: number } | null {
  switch (id) {
    case 'first_clear': {
      const records = getGameRecords();
      return { current: records.length > 0 ? 1 : 0, target: 1 };
    }
    case 'streak_7': {
      const checkInData = JSON.parse(localStorage.getItem('maze_check_in') || '{"streak": 0}');
      return { current: Math.min(checkInData.streak, 7), target: 7 };
    }
    default:
      return null;
  }
}
