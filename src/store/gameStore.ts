import { create } from 'zustand';
import { Maze, PathPoint, Difficulty, GameState, GameRecord } from '@/types';
import { generateMaze } from '@/utils/mazeGenerator';
import { getPlayerName, saveGameRecord, getBestRecord } from '@/utils/storage';
import { getTodayString } from '@/utils/dateUtils';

interface GameStore extends GameState {
  undoStack: PathPoint[][];
  redoStack: PathPoint[][];
  setDifficulty: (difficulty: Difficulty) => void;
  generateNewMaze: () => void;
  startDrawing: () => void;
  stopDrawing: () => void;
  addPathPoint: (point: PathPoint) => void;
  truncatePath: (index: number) => void;
  clearPath: () => void;
  startGame: () => void;
  completeGame: () => void;
  resetGame: () => void;
  setElapsedTime: (time: number) => void;
  startReplay: () => void;
  stopReplay: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useGameStore = create<GameStore>((set, get) => ({
  maze: null,
  currentPath: [],
  undoStack: [],
  redoStack: [],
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
      set({ maze: newMaze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, undoStack: [], redoStack: [] });
    }
  },

  generateNewMaze: () => {
    const state = get();
    const maze = generateMaze(state.difficulty);
    const best = getBestRecord(maze.id);
    set({ maze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null, undoStack: [], redoStack: [] });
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
        set({ 
          currentPath: newPath, 
          undoStack: [...state.undoStack, state.currentPath],
          redoStack: []
        });

        if (state.maze && point.x === state.maze.end.x && point.y === state.maze.end.y) {
          get().completeGame();
        }
      }
    }
  },

  truncatePath: (index) => {
    const state = get();
    if (state.gameStatus !== 'playing') return;
    const newPath = state.currentPath.slice(0, index + 1);
    if (newPath.length !== state.currentPath.length) {
      set({
        currentPath: newPath,
        undoStack: [...state.undoStack, state.currentPath],
        redoStack: []
      });
    }
  },

  clearPath: () => {
    set({ currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null, undoStack: [], redoStack: [] });
  },

  startGame: () => {
    set({ gameStatus: 'playing', startTime: Date.now(), currentPath: [], undoStack: [], redoStack: [] });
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
      undoStack: [],
      redoStack: [],
    });
  },

  setElapsedTime: (time) => {
    set({ elapsedTime: time });
  },

  startReplay: () => {
    set({ gameStatus: 'replaying', currentPath: [], undoStack: [], redoStack: [] });
  },

  stopReplay: () => {
    set({ gameStatus: 'idle', currentPath: [], undoStack: [], redoStack: [] });
  },

  undo: () => {
    const state = get();
    if (state.undoStack.length === 0 || state.gameStatus !== 'playing') return;
    const previousPath = state.undoStack[state.undoStack.length - 1];
    const newUndoStack = state.undoStack.slice(0, -1);
    set({
      currentPath: previousPath,
      undoStack: newUndoStack,
      redoStack: [...state.redoStack, state.currentPath],
    });
  },

  redo: () => {
    const state = get();
    if (state.redoStack.length === 0 || state.gameStatus !== 'playing') return;
    const nextPath = state.redoStack[state.redoStack.length - 1];
    const newRedoStack = state.redoStack.slice(0, -1);
    set({
      currentPath: nextPath,
      redoStack: newRedoStack,
      undoStack: [...state.undoStack, state.currentPath],
    });
  },

  canUndo: () => {
    const state = get();
    return state.undoStack.length > 0 && state.gameStatus === 'playing';
  },

  canRedo: () => {
    const state = get();
    return state.redoStack.length > 0 && state.gameStatus === 'playing';
  },
}));
