import { create } from 'zustand';
import { Maze, PathPoint, Difficulty, GameState, GameRecord } from '@/types';
import { generateMaze } from '@/utils/mazeGenerator';
import { getPlayerName, saveGameRecord, getBestRecord } from '@/utils/storage';
import { getTodayString } from '@/utils/dateUtils';

interface GameStore extends GameState {
  setDifficulty: (difficulty: Difficulty) => void;
  generateNewMaze: () => void;
  startDrawing: () => void;
  stopDrawing: () => void;
  addPathPoint: (point: PathPoint) => void;
  clearPath: () => void;
  startGame: () => void;
  completeGame: () => void;
  resetGame: () => void;
  setElapsedTime: (time: number) => void;
  startReplay: () => void;
  stopReplay: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  maze: null,
  currentPath: [],
  isDrawing: false,
  gameStatus: 'idle',
  elapsedTime: 0,
  startTime: null,
  difficulty: 'medium',
  bestRecord: null,

  setDifficulty: (difficulty) => {
    set({ difficulty });
    const state = get();
    if (state.maze) {
      const newMaze = generateMaze(difficulty);
      const best = getBestRecord(newMaze.id);
      set({ maze: newMaze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0 });
    }
  },

  generateNewMaze: () => {
    const state = get();
    const maze = generateMaze(state.difficulty);
    const best = getBestRecord(maze.id);
    set({ maze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null });
  },

  startDrawing: () => {
    const state = get();
    if (state.gameStatus === 'idle') {
      set({ gameStatus: 'playing', startTime: Date.now() });
    }
    if (state.gameStatus === 'playing') {
      set({ isDrawing: true });
    }
  },

  stopDrawing: () => {
    set({ isDrawing: false });
  },

  addPathPoint: (point) => {
    const state = get();
    if (state.isDrawing && state.gameStatus === 'playing') {
      const newPath = [...state.currentPath];
      const lastPoint = newPath[newPath.length - 1];
      
      if (!lastPoint || lastPoint.x !== point.x || lastPoint.y !== point.y) {
        const timestamp = Date.now() - (state.startTime || Date.now());
        newPath.push({ ...point, timestamp });
        set({ currentPath: newPath });

        if (state.maze && point.x === state.maze.end.x && point.y === state.maze.end.y) {
          get().completeGame();
        }
      }
    }
  },

  clearPath: () => {
    set({ currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null });
  },

  startGame: () => {
    set({ gameStatus: 'playing', startTime: Date.now(), currentPath: [] });
  },

  completeGame: () => {
    const state = get();
    const endTime = Date.now();
    const totalTime = state.startTime ? endTime - state.startTime : 0;

    const record: GameRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      mazeId: state.maze!.id,
      date: getTodayString(),
      difficulty: state.difficulty,
      playerName: getPlayerName(),
      time: totalTime,
      path: state.currentPath,
      createdAt: Date.now(),
    };

    saveGameRecord(record);
    const best = getBestRecord(state.maze!.id);

    set({
      gameStatus: 'completed',
      elapsedTime: totalTime,
      bestRecord: best,
    });
  },

  resetGame: () => {
    set({
      currentPath: [],
      isDrawing: false,
      gameStatus: 'idle',
      elapsedTime: 0,
      startTime: null,
    });
  },

  setElapsedTime: (time) => {
    set({ elapsedTime: time });
  },

  startReplay: () => {
    set({ gameStatus: 'replaying', currentPath: [] });
  },

  stopReplay: () => {
    set({ gameStatus: 'idle', currentPath: [] });
  },
}));
