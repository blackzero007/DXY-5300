import { create } from 'zustand';
import { PathPoint, Difficulty, Algorithm, GameState, GameRecord, CheckInData, Achievement, PlayerState, GameMode, CustomMazeConfig, HeatmapCell, Maze } from '@/types';
import { generateMaze, findShortestPath, canMoveBetween, generateCustomMaze, generateMazeForDate, generateCustomMazeWithSeed } from '@/utils/mazeGenerator';
import { getPlayerName, saveGameRecord, getBestRecord, checkInToday, getCheckInData, getSoundSettings, saveSoundSettings, saveCustomMazeRecord, getHeatmapData, getDifficultyCompletionCount, getCustomMazeRecords } from '@/utils/storage';
import { getTodayString } from '@/utils/dateUtils';
import { audioManager } from '@/utils/audioManager';
import { checkAchievements } from '@/utils/achievementService';

const initialPlayerState = (): PlayerState => ({
  path: [],
  isDrawing: false,
  elapsedTime: 0,
  finished: false,
  finishTime: null,
});

interface GameStore extends GameState {
  undoStack: PathPoint[][];
  redoStack: PathPoint[][];
  hintPath: { x: number; y: number }[];
  checkInData: CheckInData;
  soundEnabled: boolean;
  volume: number;
  newlyUnlockedAchievements: Achievement[];
  heatmapEnabled: boolean;
  heatmapData: HeatmapCell[];
  previousStatus: 'idle' | 'playing' | 'completed' | 'replaying' | 'paused' | null;
  difficultyCompletionCount: Record<'easy' | 'medium' | 'hard', number>;
  pendingRechallengeRecord: GameRecord | null;
  isDifficultyUnlocked: (difficulty: Difficulty) => boolean;
  refreshDifficultyCompletionCount: () => void;
  setDifficulty: (difficulty: Difficulty, force?: boolean) => void;
  setAlgorithm: (algorithm: Algorithm) => void;
  generateNewMaze: () => void;
  generateNewCustomMaze: (config: CustomMazeConfig) => void;
  setGamePlayMode: (mode: 'standard' | 'custom') => void;
  setPendingRechallengeRecord: (record: GameRecord | null) => void;
  loadMazeFromRecord: (record: GameRecord) => void;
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
  pauseGame: () => void;
  resumeGame: () => void;
  togglePause: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  showHintPath: () => void;
  hideHintPath: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  clearNewlyUnlockedAchievements: () => void;
  addNewlyUnlockedAchievement: (achievement: Achievement) => void;
  moveByDirection: (direction: 'up' | 'down' | 'left' | 'right') => void;
  setGameMode: (mode: GameMode) => void;
  battleStartDrawing: (player: 1 | 2) => void;
  battleStopDrawing: (player: 1 | 2) => void;
  battleAddPathPoint: (player: 1 | 2, point: PathPoint) => void;
  battleTruncatePath: (player: 1 | 2, index: number) => void;
  battleCompletePlayer: (player: 1 | 2) => void;
  battleSetElapsedTime: (player: 1 | 2, time: number) => void;
  resetBattleGame: () => void;
  toggleHeatmap: () => void;
  refreshHeatmapData: () => void;
}

export const useGameStore = create<GameStore>((set, get) => {
  const soundSettings = getSoundSettings();
  audioManager.setVolume(soundSettings.volume);
  audioManager.setMuted(!soundSettings.enabled);

  return {
    maze: null,
    currentPath: [],
    undoStack: [],
    redoStack: [],
    hintPath: [],
    isDrawing: false,
    gameStatus: 'idle',
    elapsedTime: 0,
    startTime: null,
    difficulty: 'easy',
    algorithm: 'prim',
    bestRecord: null,
    checkInData: getCheckInData(),
    soundEnabled: soundSettings.enabled,
    volume: soundSettings.volume,
    newlyUnlockedAchievements: [],
    gameMode: 'single',
    player1: initialPlayerState(),
    player2: initialPlayerState(),
    winner: null,
    customMazeConfig: null,
    gamePlayMode: 'standard',
    heatmapEnabled: false,
    heatmapData: getHeatmapData(),
    previousStatus: null,
    difficultyCompletionCount: {
      easy: getDifficultyCompletionCount('easy'),
      medium: getDifficultyCompletionCount('medium'),
      hard: getDifficultyCompletionCount('hard'),
    },
    pendingRechallengeRecord: null,

    isDifficultyUnlocked: (difficulty) => {
      if (difficulty === 'easy' || difficulty === 'custom') return true;
      const state = get();
      if (difficulty === 'medium') {
        return state.difficultyCompletionCount.easy >= 3;
      }
      if (difficulty === 'hard') {
        return state.difficultyCompletionCount.medium >= 3;
      }
      return false;
    },

    refreshDifficultyCompletionCount: () => {
      set({
        difficultyCompletionCount: {
          easy: getDifficultyCompletionCount('easy'),
          medium: getDifficultyCompletionCount('medium'),
          hard: getDifficultyCompletionCount('hard'),
        },
      });
    },

    setDifficulty: (difficulty, force = false) => {
      const state = get();
      if (state.gameStatus === 'paused') return;
      if (!force && !state.isDifficultyUnlocked(difficulty)) return;
      set({ difficulty });
      const newState = get();
      if (newState.maze) {
        const newMaze = generateMaze(difficulty, newState.algorithm);
        const best = getBestRecord(newMaze.id);
        set({ maze: newMaze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, undoStack: [], redoStack: [], hintPath: [], previousStatus: null });
      }
    },

    setAlgorithm: (algorithm) => {
      const state = get();
      if (state.gameStatus === 'paused') return;
      set({ algorithm });
      const newState = get();
      if (newState.maze && newState.gamePlayMode === 'standard') {
        const newMaze = generateMaze(newState.difficulty, algorithm);
        const best = getBestRecord(newMaze.id);
        set({ maze: newMaze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, undoStack: [], redoStack: [], hintPath: [], previousStatus: null });
      }
    },

    generateNewMaze: () => {
      const state = get();
      if (state.gameStatus === 'paused') return;
      const maze = generateMaze(state.difficulty, state.algorithm);
      const best = getBestRecord(maze.id);
      set({ maze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null, undoStack: [], redoStack: [], hintPath: [], previousStatus: null });
    },

    generateNewCustomMaze: (config) => {
      const state = get();
      if (state.gameStatus === 'paused') return;
      const maze = generateCustomMaze(config);
      const best = getBestRecord(maze.id);
      set({
        maze,
        bestRecord: best,
        customMazeConfig: config,
        currentPath: [],
        gameStatus: 'idle',
        elapsedTime: 0,
        startTime: null,
        undoStack: [],
        redoStack: [],
        hintPath: [],
        difficulty: 'custom',
        gamePlayMode: 'custom',
        previousStatus: null,
      });
    },

    setGamePlayMode: (mode) => {
      const state = get();
      if (state.gameStatus === 'paused') return;
      if (mode === 'standard' && state.difficulty === 'custom') {
        set({ difficulty: 'easy', customMazeConfig: null });
        const newMaze = generateMaze('easy');
        const best = getBestRecord(newMaze.id);
        set({ maze: newMaze, bestRecord: best, currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null, undoStack: [], redoStack: [], hintPath: [], gamePlayMode: mode, previousStatus: null });
      } else {
        set({ gamePlayMode: mode });
      }
    },

    setPendingRechallengeRecord: (record) => {
      set({ pendingRechallengeRecord: record });
    },

    loadMazeFromRecord: (record) => {
      const state = get();
      if (state.gameStatus === 'paused') return;

      let maze: Maze;

      if (record.difficulty === 'custom') {
        const customRecords = getCustomMazeRecords();
        const customRecord = customRecords.find(
          (cr) => cr.time === record.time && cr.pathLength === record.path.length
        );
        if (!customRecord) return;
        maze = generateCustomMazeWithSeed(customRecord.config, customRecord.seed);
        set({
          maze,
          bestRecord: getBestRecord(maze.id),
          difficulty: record.difficulty,
          customMazeConfig: customRecord.config,
          currentPath: [],
          gameStatus: 'idle',
          elapsedTime: 0,
          startTime: null,
          undoStack: [],
          redoStack: [],
          hintPath: [],
          previousStatus: null,
          pendingRechallengeRecord: null,
          gamePlayMode: 'custom',
        });
      } else {
        const algorithm = (() => {
          const parts = record.mazeId.split('-');
          const algo = parts[parts.length - 1] as Algorithm;
          if (['prim', 'dfs', 'kruskal', 'wilson'].includes(algo)) {
            return algo;
          }
          return 'prim';
        })();
        maze = generateMazeForDate(record.difficulty, algorithm, record.date);
        const best = getBestRecord(maze.id);
        set({
          maze,
          bestRecord: best,
          difficulty: record.difficulty,
          currentPath: [],
          gameStatus: 'idle',
          elapsedTime: 0,
          startTime: null,
          undoStack: [],
          redoStack: [],
          hintPath: [],
          previousStatus: null,
          pendingRechallengeRecord: null,
          gamePlayMode: 'standard',
        });
      }
    },

    startDrawing: () => {
      const state = get();
      if (state.gameStatus === 'paused') return;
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

          if (state.soundEnabled) {
            audioManager.playMove();
          }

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
      set({ currentPath: [], gameStatus: 'idle', elapsedTime: 0, startTime: null, undoStack: [], redoStack: [], hintPath: [], previousStatus: null });
    },

    startGame: () => {
      set({ gameStatus: 'playing', startTime: Date.now(), currentPath: [], undoStack: [], redoStack: [], hintPath: [], previousStatus: null });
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

      if (state.gamePlayMode === 'custom' && state.customMazeConfig && state.maze) {
        saveCustomMazeRecord({
          config: state.customMazeConfig,
          seed: state.maze.seed,
          size: state.maze.size,
          start: state.maze.start,
          end: state.maze.end,
          time: totalTime,
          pathLength: state.currentPath.length,
        });
      }

      const best = getBestRecord(state.maze!.id);
      const updatedCheckIn = checkInToday();

      if (state.soundEnabled) {
        audioManager.playVictory();
      }

      const gameAchievements = checkAchievements('game_completion', {
        record,
        maze: state.maze!,
        difficulty: state.difficulty,
        elapsedTime: totalTime,
      });

      const checkInAchievements = checkAchievements('check_in', {
        streak: updatedCheckIn.streak,
      });

      const allNewAchievements = [...gameAchievements, ...checkInAchievements];

      get().refreshDifficultyCompletionCount();

      set({
        gameStatus: 'completed',
        elapsedTime: totalTime,
        bestRecord: best,
        checkInData: updatedCheckIn,
        newlyUnlockedAchievements: allNewAchievements,
        heatmapData: getHeatmapData(),
        previousStatus: null,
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
        hintPath: [],
        previousStatus: null,
      });
    },

    setElapsedTime: (time) => {
      set({ elapsedTime: time });
    },

    startReplay: () => {
      set({ gameStatus: 'replaying', currentPath: [], undoStack: [], redoStack: [], hintPath: [] });
    },

    stopReplay: () => {
      set({ gameStatus: 'idle', currentPath: [], undoStack: [], redoStack: [], hintPath: [] });
    },

    pauseGame: () => {
      const state = get();
      if (state.gameStatus !== 'playing' && state.gameStatus !== 'idle') return;
      set({
        previousStatus: state.gameStatus,
        gameStatus: 'paused',
        isDrawing: false,
        player1: { ...state.player1, isDrawing: false },
        player2: { ...state.player2, isDrawing: false },
      });
    },

    resumeGame: () => {
      const state = get();
      if (state.gameStatus !== 'paused') return;
      const pausedElapsed = state.gameMode === 'battle'
        ? Math.max(state.player1.elapsedTime, state.player2.elapsedTime)
        : state.elapsedTime;
      set({
        gameStatus: state.previousStatus || 'idle',
        previousStatus: null,
        startTime: Date.now() - pausedElapsed,
      });
    },

    togglePause: () => {
      const state = get();
      if (state.gameStatus === 'paused') {
        get().resumeGame();
      } else if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
        get().pauseGame();
      }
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

    showHintPath: () => {
      const state = get();
      if (!state.maze || state.gameStatus !== 'playing') return;

      const shortestPath = findShortestPath(
        state.maze.cells,
        state.maze.start,
        state.maze.end
      );
      set({ hintPath: shortestPath });

      setTimeout(() => {
        set({ hintPath: [] });
      }, 3000);
    },

    hideHintPath: () => {
      set({ hintPath: [] });
    },

    setSoundEnabled: (enabled) => {
      audioManager.setMuted(!enabled);
      saveSoundSettings({ enabled, volume: get().volume });
      set({ soundEnabled: enabled });
      if (enabled) {
        audioManager.playClick();
      }
    },

    setVolume: (volume) => {
      const clampedVolume = Math.max(0, Math.min(1, volume));
      audioManager.setVolume(clampedVolume);
      saveSoundSettings({ enabled: get().soundEnabled, volume: clampedVolume });
      set({ volume: clampedVolume });
      if (get().soundEnabled) {
        audioManager.playClick();
      }
    },

    clearNewlyUnlockedAchievements: () => {
      set({ newlyUnlockedAchievements: [] });
    },

    addNewlyUnlockedAchievement: (achievement: Achievement) => {
      const state = get();
      set({
        newlyUnlockedAchievements: [...state.newlyUnlockedAchievements, achievement],
      });
    },

    moveByDirection: (direction) => {
      const state = get();
      if (!state.maze || state.gameStatus === 'completed' || state.gameStatus === 'replaying' || state.gameStatus === 'paused') return;

      const { maze, currentPath, gameStatus } = state;
      const directionDelta: Record<string, { dx: number; dy: number }> = {
        up: { dx: 0, dy: -1 },
        down: { dx: 0, dy: 1 },
        left: { dx: -1, dy: 0 },
        right: { dx: 1, dy: 0 },
      };

      const delta = directionDelta[direction];
      let lastPoint = currentPath[currentPath.length - 1];

      if (!lastPoint) {
        if (gameStatus === 'idle') {
          lastPoint = { x: maze.start.x, y: maze.start.y, timestamp: 0 };
          state.startDrawing();
          const timestamp = Date.now() - (state.startTime || Date.now());
          state.addPathPoint({ x: lastPoint.x, y: lastPoint.y, timestamp });
          return;
        }
        return;
      }

      const newX = lastPoint.x + delta.dx;
      const newY = lastPoint.y + delta.dy;

      if (!canMoveBetween(maze.cells, lastPoint.x, lastPoint.y, newX, newY)) {
        return;
      }

      const pathIndex = currentPath.findIndex(p => p.x === newX && p.y === newY);
      if (pathIndex !== -1 && pathIndex < currentPath.length - 1) {
        state.truncatePath(pathIndex);
        return;
      }

      if (!state.isDrawing) {
        state.startDrawing();
      }

      const timestamp = Date.now() - (state.startTime || Date.now());
      state.addPathPoint({ x: newX, y: newY, timestamp });
    },

    setGameMode: (mode) => {
      set({
        gameMode: mode,
        currentPath: [],
        isDrawing: false,
        gameStatus: 'idle',
        elapsedTime: 0,
        startTime: null,
        undoStack: [],
        redoStack: [],
        hintPath: [],
        player1: initialPlayerState(),
        player2: initialPlayerState(),
        winner: null,
        previousStatus: null,
      });
    },

    battleStartDrawing: (player) => {
      const state = get();
      if (state.gameStatus === 'completed' || state.gameStatus === 'paused') return;
      if (state.gameStatus === 'idle') {
        set({ gameStatus: 'playing', startTime: Date.now() });
      }
      if (player === 1) {
        set({ player1: { ...state.player1, isDrawing: true } });
      } else {
        set({ player2: { ...state.player2, isDrawing: true } });
      }
    },

    battleStopDrawing: (player) => {
      const state = get();
      if (player === 1) {
        set({ player1: { ...state.player1, isDrawing: false } });
      } else {
        set({ player2: { ...state.player2, isDrawing: false } });
      }
    },

    battleAddPathPoint: (player, point) => {
      const state = get();
      if (state.gameStatus !== 'playing') return;

      const playerState = player === 1 ? state.player1 : state.player2;
      if (!playerState.isDrawing) return;

      const newPath = [...playerState.path];
      const lastPoint = newPath[newPath.length - 1];

      if (!lastPoint || lastPoint.x !== point.x || lastPoint.y !== point.y) {
        const timestamp = Date.now() - (state.startTime || Date.now());
        newPath.push({ ...point, timestamp });

        if (player === 1) {
          set({ player1: { ...state.player1, path: newPath } });
        } else {
          set({ player2: { ...state.player2, path: newPath } });
        }

        if (state.soundEnabled) {
          audioManager.playMove();
        }

        if (state.maze && point.x === state.maze.end.x && point.y === state.maze.end.y) {
          get().battleCompletePlayer(player);
        }
      }
    },

    battleTruncatePath: (player, index) => {
      const state = get();
      if (state.gameStatus !== 'playing') return;
      const playerState = player === 1 ? state.player1 : state.player2;
      const newPath = playerState.path.slice(0, index + 1);
      if (newPath.length !== playerState.path.length) {
        if (player === 1) {
          set({ player1: { ...state.player1, path: newPath } });
        } else {
          set({ player2: { ...state.player2, path: newPath } });
        }
      }
    },

    battleCompletePlayer: (player) => {
      const state = get();
      if (state.gameStatus !== 'playing') return;

      const finishTime = Date.now() - (state.startTime || Date.now());
      const otherPlayer = player === 1 ? state.player2 : state.player1;

      if (player === 1) {
        set({
          player1: { ...state.player1, finished: true, finishTime, isDrawing: false },
        });
      } else {
        set({
          player2: { ...state.player2, finished: true, finishTime, isDrawing: false },
        });
      }

      if (!otherPlayer.finished) {
        set({ winner: player, gameStatus: 'completed', previousStatus: null });
      }

      if (state.soundEnabled) {
        audioManager.playVictory();
      }
    },

    battleSetElapsedTime: (player, time) => {
      const state = get();
      if (player === 1) {
        set({ player1: { ...state.player1, elapsedTime: time } });
      } else {
        set({ player2: { ...state.player2, elapsedTime: time } });
      }
    },

    resetBattleGame: () => {
      set({
        currentPath: [],
        isDrawing: false,
        gameStatus: 'idle',
        elapsedTime: 0,
        startTime: null,
        undoStack: [],
        redoStack: [],
        hintPath: [],
        player1: initialPlayerState(),
        player2: initialPlayerState(),
        winner: null,
        previousStatus: null,
      });
    },

    toggleHeatmap: () => {
      const state = get();
      const newEnabled = !state.heatmapEnabled;
      if (newEnabled) {
        set({ heatmapEnabled: true, heatmapData: getHeatmapData() });
      } else {
        set({ heatmapEnabled: false });
      }
      if (state.soundEnabled) {
        audioManager.playClick();
      }
    },

    refreshHeatmapData: () => {
      set({ heatmapData: getHeatmapData() });
    },
  };
});
