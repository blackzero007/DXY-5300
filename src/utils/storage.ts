import { GameRecord, LeaderboardEntry, LeaderboardType, Difficulty, STORAGE_KEYS, CheckInData, SoundSettings, UnlockedAchievement, AchievementId, CustomMazeRecord, HeatmapCell, Maze, Cell, Algorithm, DIFFICULTY_CONFIG } from '@/types';
import { getTodayString, isSameDay, isSameWeek, isConsecutiveDay, generateDailySeed } from './dateUtils';
import { generatePrimMaze, generateDFSMaze, generateKruskalMaze, generateWilsonMaze, cornerToPosition } from './mazeGenerator';

type StandardDifficulty = Exclude<Difficulty, 'custom'>;

function safeParse<T>(json: string | null, defaultValue: T): T {
  if (!json) return defaultValue;
  try {
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}

export function saveGameRecord(record: GameRecord): void {
  const records = getGameRecords();
  records.push(record);
  localStorage.setItem(STORAGE_KEYS.GAME_RECORDS, JSON.stringify(records));
  if (record.difficulty !== 'custom') {
    updateLeaderboard(record);
  }
}

export function getGameRecords(): GameRecord[] {
  return safeParse<GameRecord[]>(localStorage.getItem(STORAGE_KEYS.GAME_RECORDS), []);
}

export function getRecordsByDate(date: string, difficulty?: Difficulty): GameRecord[] {
  const records = getGameRecords();
  return records.filter(r => {
    const dateMatch = isSameDay(r.date, date);
    const difficultyMatch = !difficulty || r.difficulty === difficulty;
    return dateMatch && difficultyMatch;
  });
}

export function getRecordsByWeek(date: string, difficulty?: Difficulty): GameRecord[] {
  const records = getGameRecords();
  return records.filter(r => {
    const weekMatch = isSameWeek(r.date, date);
    const difficultyMatch = !difficulty || r.difficulty === difficulty;
    return weekMatch && difficultyMatch;
  });
}

export function getBestRecord(mazeId: string): GameRecord | null {
  const records = getGameRecords().filter(r => r.mazeId === mazeId);
  if (records.length === 0) return null;
  return records.reduce((best, current) => current.time < best.time ? current : best);
}

export function getPersonalBest(difficulty: Difficulty): GameRecord | null {
  const records = getGameRecords().filter(r => r.difficulty === difficulty);
  if (records.length === 0) return null;
  return records.reduce((best, current) => current.time < best.time ? current : best);
}

function updateLeaderboard(record: GameRecord): void {
  const leaderboard = getLeaderboardData();
  const dateKey = record.date;
  const weekKey = record.date.substring(0, 7);
  const difficulty = record.difficulty as StandardDifficulty;

  if (!leaderboard.daily[dateKey]) {
    leaderboard.daily[dateKey] = { easy: [], medium: [], hard: [] };
  }
  if (!leaderboard.weekly[weekKey]) {
    leaderboard.weekly[weekKey] = { easy: [], medium: [], hard: [] };
  }

  addToLeaderboardList(leaderboard.daily[dateKey][difficulty], record, difficulty);
  addToLeaderboardList(leaderboard.weekly[weekKey][difficulty], record, difficulty);

  localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(leaderboard));
}

function addToLeaderboardList(list: LeaderboardEntry[], record: GameRecord, difficulty: StandardDifficulty): void {
  const entry: LeaderboardEntry = {
    rank: 0,
    playerName: record.playerName,
    time: record.time,
    date: record.date,
    difficulty,
  };

  list.push(entry);
  list.sort((a, b) => a.time - b.time);
  list.splice(10);
  list.forEach((e, i) => e.rank = i + 1);
}

interface LeaderboardData {
  daily: Record<string, Record<StandardDifficulty, LeaderboardEntry[]>>;
  weekly: Record<string, Record<StandardDifficulty, LeaderboardEntry[]>>;
}

function getLeaderboardData(): LeaderboardData {
  return safeParse<LeaderboardData>(
    localStorage.getItem(STORAGE_KEYS.LEADERBOARD),
    { daily: {}, weekly: {} }
  );
}

export function getLeaderboard(
  type: LeaderboardType,
  difficulty: Difficulty,
  date?: string
): LeaderboardEntry[] {
  if (difficulty === 'custom') {
    return [];
  }
  const leaderboard = getLeaderboardData();
  const targetDate = date || getTodayString();
  const key = type === 'daily' ? targetDate : targetDate.substring(0, 7);
  const data = type === 'daily' ? leaderboard.daily : leaderboard.weekly;
  const stdDifficulty = difficulty as StandardDifficulty;

  if (!data[key] || !data[key][stdDifficulty]) {
    return [];
  }
  return data[key][stdDifficulty];
}

export function getFullLeaderboard(
  type: LeaderboardType,
  difficulty: Difficulty,
  date?: string
): LeaderboardEntry[] {
  if (difficulty === 'custom') {
    return [];
  }
  const targetDate = date || getTodayString();
  const records = type === 'daily'
    ? getRecordsByDate(targetDate, difficulty)
    : getRecordsByWeek(targetDate, difficulty);

  const bestByPlayer = new Map<string, GameRecord>();
  records.forEach(record => {
    const existing = bestByPlayer.get(record.playerName);
    if (!existing || record.time < existing.time) {
      bestByPlayer.set(record.playerName, record);
    }
  });

  const sorted = Array.from(bestByPlayer.values())
    .sort((a, b) => a.time - b.time)
    .map((record, index) => ({
      rank: index + 1,
      playerName: record.playerName,
      time: record.time,
      date: record.date,
      difficulty: record.difficulty as StandardDifficulty,
    }));

  return sorted;
}

export function getPlayerRank(
  type: LeaderboardType,
  difficulty: Difficulty,
  playerName: string,
  date?: string
): { rank: number; entry: LeaderboardEntry | null; totalPlayers: number } {
  const fullLeaderboard = getFullLeaderboard(type, difficulty, date);
  const playerEntry = fullLeaderboard.find(e => e.playerName === playerName);
  return {
    rank: playerEntry ? playerEntry.rank : 0,
    entry: playerEntry || null,
    totalPlayers: fullLeaderboard.length,
  };
}

export function getPlayerName(): string {
  const name = localStorage.getItem(STORAGE_KEYS.PLAYER_NAME);
  if (!name) {
    const defaultName = `玩家${Math.floor(Math.random() * 10000)}`;
    savePlayerName(defaultName);
    return defaultName;
  }
  return name;
}

export function savePlayerName(name: string): void {
  localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, name);
}

export function getCheckInData(): CheckInData {
  const data = safeParse<CheckInData>(
    localStorage.getItem(STORAGE_KEYS.CHECK_IN),
    { lastCheckInDate: '', streak: 0 }
  );
  const today = getTodayString();

  if (!data.lastCheckInDate) {
    return data;
  }

  if (isSameDay(data.lastCheckInDate, today)) {
    return data;
  }

  if (isConsecutiveDay(data.lastCheckInDate, today)) {
    return data;
  }

  const resetData: CheckInData = { lastCheckInDate: '', streak: 0 };
  localStorage.setItem(STORAGE_KEYS.CHECK_IN, JSON.stringify(resetData));
  return resetData;
}

export function checkInToday(): CheckInData {
  const data = getCheckInData();
  const today = getTodayString();

  if (isSameDay(data.lastCheckInDate, today)) {
    return data;
  }

  let newStreak: number;
  if (data.lastCheckInDate && isConsecutiveDay(data.lastCheckInDate, today)) {
    newStreak = data.streak + 1;
  } else {
    newStreak = 1;
  }

  const newData: CheckInData = {
    lastCheckInDate: today,
    streak: newStreak,
  };
  localStorage.setItem(STORAGE_KEYS.CHECK_IN, JSON.stringify(newData));
  return newData;
}

export function isCheckedInToday(): boolean {
  const data = getCheckInData();
  return isSameDay(data.lastCheckInDate, getTodayString());
}

export function getSoundSettings(): SoundSettings {
  return safeParse<SoundSettings>(
    localStorage.getItem(STORAGE_KEYS.SOUND_SETTINGS),
    { enabled: true, volume: 0.7 }
  );
}

export function saveSoundSettings(settings: SoundSettings): void {
  localStorage.setItem(STORAGE_KEYS.SOUND_SETTINGS, JSON.stringify(settings));
}

export function getUnlockedAchievements(): UnlockedAchievement[] {
  return safeParse<UnlockedAchievement[]>(
    localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS),
    []
  );
}

export function isAchievementUnlocked(id: AchievementId): boolean {
  const unlocked = getUnlockedAchievements();
  return unlocked.some(a => a.id === id);
}

export function unlockAchievement(id: AchievementId): UnlockedAchievement | null {
  if (isAchievementUnlocked(id)) {
    return null;
  }

  const unlocked = getUnlockedAchievements();
  const newAchievement: UnlockedAchievement = {
    id,
    unlockedAt: Date.now(),
  };
  unlocked.push(newAchievement);
  localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(unlocked));
  return newAchievement;
}

export function saveCustomMazeRecord(record: Omit<CustomMazeRecord, 'id' | 'completedAt'>): CustomMazeRecord {
  const records = getCustomMazeRecords();
  const newRecord: CustomMazeRecord = {
    ...record,
    id: `custom-record-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    completedAt: Date.now(),
  };
  records.push(newRecord);
  localStorage.setItem(STORAGE_KEYS.CUSTOM_MAZE_RECORDS, JSON.stringify(records));
  return newRecord;
}

export function getCustomMazeRecords(): CustomMazeRecord[] {
  return safeParse<CustomMazeRecord[]>(localStorage.getItem(STORAGE_KEYS.CUSTOM_MAZE_RECORDS), []);
}

export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}

export function getDifficultyCompletionCount(difficulty: Difficulty): number {
  const records = getGameRecords();
  return records.filter(r => r.difficulty === difficulty).length;
}

export function getHeatmapData(): HeatmapCell[] {
  const records = getGameRecords();
  const frequencyMap = new Map<string, number>();

  records.forEach(record => {
    const uniqueCells = new Set<string>();
    record.path.forEach(point => {
      const key = `${point.x},${point.y}`;
      uniqueCells.add(key);
    });
    uniqueCells.forEach(key => {
      frequencyMap.set(key, (frequencyMap.get(key) || 0) + 1);
    });
  });

  const heatmapData: HeatmapCell[] = [];
  frequencyMap.forEach((count, key) => {
    const [x, y] = key.split(',').map(Number);
    heatmapData.push({ x, y, count });
  });

  return heatmapData;
}

function parseAlgorithmFromMazeId(mazeId: string): Algorithm {
  const parts = mazeId.split('-');
  const algorithm = parts[parts.length - 1] as Algorithm;
  if (['prim', 'dfs', 'kruskal', 'wilson'].includes(algorithm)) {
    return algorithm;
  }
  return 'prim';
}

function generateCellsByAlgorithm(
  width: number,
  height: number,
  seed: number,
  algorithm: Algorithm
): Cell[][] {
  switch (algorithm) {
    case 'prim':
      return generatePrimMaze(width, height, seed);
    case 'dfs':
      return generateDFSMaze(width, height, seed);
    case 'kruskal':
      return generateKruskalMaze(width, height, seed);
    case 'wilson':
      return generateWilsonMaze(width, height, seed);
    default:
      return generatePrimMaze(width, height, seed);
  }
}

export function getDailyRankPercentile(time: number, difficulty: Difficulty, date?: string): number {
  const targetDate = date || getTodayString();
  const records = getRecordsByDate(targetDate, difficulty);
  if (records.length === 0) return 50;

  const allTimes = records.map(r => r.time).sort((a, b) => a - b);
  const betterOrEqualCount = allTimes.filter(t => t <= time).length;
  const percentile = (betterOrEqualCount / allTimes.length) * 100;

  return Math.round(percentile);
}

export function getDailyTotalRecords(difficulty: Difficulty, date?: string): number {
  const targetDate = date || getTodayString();
  const records = getRecordsByDate(targetDate, difficulty);
  return records.length;
}

export function getMazeDataForRecord(record: GameRecord): {
  cells: Cell[][];
  start: { x: number; y: number };
  end: { x: number; y: number };
} | null {
  if (record.difficulty === 'custom') {
    const customRecords = getCustomMazeRecords();
    const customRecord = customRecords.find(
      cr => cr.time === record.time && cr.pathLength === record.path.length
    );
    if (!customRecord) return null;

    const { width, height } = customRecord.size;
    const cells = generateCellsByAlgorithm(
      width,
      height,
      customRecord.seed,
      customRecord.config.algorithm
    );
    return {
      cells,
      start: customRecord.start,
      end: customRecord.end,
    };
  } else {
    const algorithm = parseAlgorithmFromMazeId(record.mazeId);
    const { width, height } = DIFFICULTY_CONFIG[record.difficulty];
    const seed = generateDailySeed(record.date, record.difficulty);
    const cells = generateCellsByAlgorithm(width, height, seed, algorithm);
    return {
      cells,
      start: { x: 0, y: 0 },
      end: { x: width - 1, y: height - 1 },
    };
  }
}

export function isTutorialCompleted(): boolean {
  return localStorage.getItem(STORAGE_KEYS.TUTORIAL_COMPLETED) === 'true';
}

export function markTutorialCompleted(): void {
  localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETED, 'true');
}
