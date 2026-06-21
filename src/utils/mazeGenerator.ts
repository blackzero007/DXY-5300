import { Cell, Maze, Difficulty, Algorithm, CustomMazeConfig, CornerPosition } from '@/types';
import { getTodayString, generateDailySeed } from './dateUtils';

class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}

function createGrid(width: number, height: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        y,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
      });
    }
    grid.push(row);
  }
  return grid;
}

function getNeighbors(cells: Cell[][], x: number, y: number): { cell: Cell; direction: string }[] {
  const neighbors: { cell: Cell; direction: string }[] = [];
  const height = cells.length;
  const width = cells[0].length;

  if (y > 0) neighbors.push({ cell: cells[y - 1][x], direction: 'top' });
  if (x < width - 1) neighbors.push({ cell: cells[y][x + 1], direction: 'right' });
  if (y < height - 1) neighbors.push({ cell: cells[y + 1][x], direction: 'bottom' });
  if (x > 0) neighbors.push({ cell: cells[y][x - 1], direction: 'left' });

  return neighbors;
}

function removeWall(current: Cell, next: Cell, direction: string): void {
  const opposite: Record<string, string> = {
    top: 'bottom',
    right: 'left',
    bottom: 'top',
    left: 'right',
  };
  current.walls[direction as keyof typeof current.walls] = false;
  next.walls[opposite[direction] as keyof typeof next.walls] = false;
}

export function generatePrimMaze(width: number, height: number, seed: number): Cell[][] {
  const random = new SeededRandom(seed);
  const cells = createGrid(width, height);
  const walls: { current: Cell; next: Cell; direction: string }[] = [];

  const startX = random.nextInt(0, width - 1);
  const startY = random.nextInt(0, height - 1);
  const startCell = cells[startY][startX];
  startCell.visited = true;

  getNeighbors(cells, startX, startY).forEach(({ cell, direction }) => {
    walls.push({ current: startCell, next: cell, direction });
  });

  while (walls.length > 0) {
    const randomIndex = random.nextInt(0, walls.length - 1);
    const wall = walls[randomIndex];
    walls.splice(randomIndex, 1);

    if (!wall.next.visited) {
      wall.next.visited = true;
      removeWall(wall.current, wall.next, wall.direction);

      getNeighbors(cells, wall.next.x, wall.next.y).forEach(({ cell, direction }) => {
        if (!cell.visited) {
          walls.push({ current: wall.next, next: cell, direction });
        }
      });
    }
  }

  return cells;
}

export function generateDFSMaze(width: number, height: number, seed: number): Cell[][] {
  const random = new SeededRandom(seed);
  const cells = createGrid(width, height);
  const stack: Cell[] = [];

  const startX = random.nextInt(0, width - 1);
  const startY = random.nextInt(0, height - 1);
  const startCell = cells[startY][startX];
  startCell.visited = true;
  stack.push(startCell);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getNeighbors(cells, current.x, current.y).filter(({ cell }) => !cell.visited);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const shuffled = random.shuffle(neighbors);
      const { cell: next, direction } = shuffled[0];

      next.visited = true;
      removeWall(current, next, direction);
      stack.push(next);
    }
  }

  return cells;
}

class UnionFind {
  private parent: number[];
  private rank: number[];

  constructor(size: number) {
    this.parent = new Array(size);
    this.rank = new Array(size).fill(0);
    for (let i = 0; i < size; i++) {
      this.parent[i] = i;
    }
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(x: number, y: number): boolean {
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX === rootY) return false;

    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
    return true;
  }
}

export function generateKruskalMaze(width: number, height: number, seed: number): Cell[][] {
  const random = new SeededRandom(seed);
  const cells = createGrid(width, height);

  interface Wall {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    direction: string;
  }

  const walls: Wall[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < width - 1) {
        walls.push({ x1: x, y1: y, x2: x + 1, y2: y, direction: 'right' });
      }
      if (y < height - 1) {
        walls.push({ x1: x, y1: y, x2: x, y2: y + 1, direction: 'bottom' });
      }
    }
  }

  const shuffledWalls = random.shuffle(walls);
  const uf = new UnionFind(width * height);
  const cellIndex = (x: number, y: number) => y * width + x;

  for (const wall of shuffledWalls) {
    const idx1 = cellIndex(wall.x1, wall.y1);
    const idx2 = cellIndex(wall.x2, wall.y2);

    if (uf.union(idx1, idx2)) {
      removeWall(cells[wall.y1][wall.x1], cells[wall.y2][wall.x2], wall.direction);
    }
  }

  return cells;
}

export function generateWilsonMaze(width: number, height: number, seed: number): Cell[][] {
  const random = new SeededRandom(seed);
  const cells = createGrid(width, height);

  const inMaze: boolean[][] = [];
  for (let y = 0; y < height; y++) {
    inMaze.push(new Array(width).fill(false));
  }

  const startX = random.nextInt(0, width - 1);
  const startY = random.nextInt(0, height - 1);
  inMaze[startY][startX] = true;

  const unvisitedCells: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!inMaze[y][x]) {
        unvisitedCells.push({ x, y });
      }
    }
  }

  const shuffledUnvisited = random.shuffle(unvisitedCells);

  for (const startCell of shuffledUnvisited) {
    if (inMaze[startCell.y][startCell.x]) continue;

    const path: { x: number; y: number; direction: string }[] = [];
    let currentX = startCell.x;
    let currentY = startCell.y;

    while (!inMaze[currentY][currentX]) {
      const neighbors = getNeighbors(cells, currentX, currentY);
      const randomNeighbor = neighbors[random.nextInt(0, neighbors.length - 1)];

      const pathIndex = path.findIndex((p) => p.x === currentX && p.y === currentY);
      if (pathIndex !== -1) {
        path.splice(pathIndex, path.length - pathIndex);
      }

      path.push({ x: currentX, y: currentY, direction: randomNeighbor.direction });
      currentX = randomNeighbor.cell.x;
      currentY = randomNeighbor.cell.y;
    }

    for (let i = 0; i < path.length; i++) {
      const step = path[i];
      inMaze[step.y][step.x] = true;
      const next = i < path.length - 1 ? path[i + 1] : { x: currentX, y: currentY };
      const neighbors = getNeighbors(cells, step.x, step.y);
      const neighbor = neighbors.find((n) => n.cell.x === next.x && n.cell.y === next.y);
      if (neighbor) {
        removeWall(cells[step.y][step.x], cells[neighbor.cell.y][neighbor.cell.x], neighbor.direction);
      }
    }
  }

  return cells;
}

export function cornerToPosition(corner: CornerPosition, width: number, height: number): { x: number; y: number } {
  switch (corner) {
    case 'top-left':
      return { x: 0, y: 0 };
    case 'top-right':
      return { x: width - 1, y: 0 };
    case 'bottom-left':
      return { x: 0, y: height - 1 };
    case 'bottom-right':
      return { x: width - 1, y: height - 1 };
  }
}

export function generateCustomMaze(config: CustomMazeConfig): Maze {
  const { width, height, algorithm, startCorner, endCorner } = config;
  const seed = Date.now() + Math.floor(Math.random() * 1000000);
  const timestamp = Date.now();

  let cells: Cell[][];
  switch (algorithm) {
    case 'prim':
      cells = generatePrimMaze(width, height, seed);
      break;
    case 'dfs':
      cells = generateDFSMaze(width, height, seed);
      break;
    case 'kruskal':
      cells = generateKruskalMaze(width, height, seed);
      break;
    case 'wilson':
      cells = generateWilsonMaze(width, height, seed);
      break;
  }

  const start = cornerToPosition(startCorner, width, height);
  const end = cornerToPosition(endCorner, width, height);

  return {
    id: `custom-${timestamp}`,
    date: getTodayString(),
    difficulty: 'custom',
    size: { width, height },
    cells,
    start,
    end,
    algorithm,
    seed,
  };
}

export function generateMaze(difficulty: Difficulty, algorithm: Algorithm = 'prim'): Maze {
  return generateMazeForDate(difficulty, algorithm, getTodayString());
}

export function generateMazeForDate(difficulty: Difficulty, algorithm: Algorithm, date: string): Maze {
  const seed = generateDailySeed(date, difficulty);

  let width: number, height: number;
  switch (difficulty) {
    case 'easy':
      width = 10;
      height = 10;
      break;
    case 'medium':
      width = 20;
      height = 20;
      break;
    case 'hard':
      width = 30;
      height = 30;
      break;
    case 'custom':
      width = 15;
      height = 15;
      break;
  }

  let cells: Cell[][];
  switch (algorithm) {
    case 'prim':
      cells = generatePrimMaze(width, height, seed);
      break;
    case 'dfs':
      cells = generateDFSMaze(width, height, seed);
      break;
    case 'kruskal':
      cells = generateKruskalMaze(width, height, seed);
      break;
    case 'wilson':
      cells = generateWilsonMaze(width, height, seed);
      break;
  }

  return {
    id: `${date}-${difficulty}-${algorithm}`,
    date,
    difficulty,
    size: { width, height },
    cells,
    start: { x: 0, y: 0 },
    end: { x: width - 1, y: height - 1 },
    algorithm,
    seed,
  };
}

export function generateCustomMazeWithSeed(config: CustomMazeConfig, seed: number): Maze {
  const { width, height, algorithm, startCorner, endCorner } = config;
  const timestamp = Date.now();

  let cells: Cell[][];
  switch (algorithm) {
    case 'prim':
      cells = generatePrimMaze(width, height, seed);
      break;
    case 'dfs':
      cells = generateDFSMaze(width, height, seed);
      break;
    case 'kruskal':
      cells = generateKruskalMaze(width, height, seed);
      break;
    case 'wilson':
      cells = generateWilsonMaze(width, height, seed);
      break;
  }

  const start = cornerToPosition(startCorner, width, height);
  const end = cornerToPosition(endCorner, width, height);

  return {
    id: `custom-${timestamp}`,
    date: getTodayString(),
    difficulty: 'custom',
    size: { width, height },
    cells,
    start,
    end,
    algorithm,
    seed,
  };
}

export function canMoveBetween(cells: Cell[][], fromX: number, fromY: number, toX: number, toY: number): boolean {
  if (fromX < 0 || fromY < 0 || toX < 0 || toY < 0) return false;
  if (fromY >= cells.length || toY >= cells.length) return false;
  if (fromX >= cells[0].length || toX >= cells[0].length) return false;

  const dx = toX - fromX;
  const dy = toY - fromY;

  if (Math.abs(dx) + Math.abs(dy) !== 1) return false;

  const fromCell = cells[fromY][fromX];

  if (dx === 1) return !fromCell.walls.right;
  if (dx === -1) return !fromCell.walls.left;
  if (dy === 1) return !fromCell.walls.bottom;
  if (dy === -1) return !fromCell.walls.top;

  return false;
}

interface BFSNode {
  x: number;
  y: number;
  path: { x: number; y: number }[];
}

export function findShortestPath(
  cells: Cell[][],
  start: { x: number; y: number },
  end: { x: number; y: number }
): { x: number; y: number }[] {
  const height = cells.length;
  const width = cells[0].length;

  const visited = new Set<string>();
  const queue: BFSNode[] = [];

  queue.push({ x: start.x, y: start.y, path: [{ x: start.x, y: start.y }] });
  visited.add(`${start.x},${start.y}`);

  const directions = [
    { dx: 0, dy: -1, wall: 'top' },
    { dx: 1, dy: 0, wall: 'right' },
    { dx: 0, dy: 1, wall: 'bottom' },
    { dx: -1, dy: 0, wall: 'left' },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.x === end.x && current.y === end.y) {
      return current.path;
    }

    const currentCell = cells[current.y][current.x];

    for (const dir of directions) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      const key = `${nx},${ny}`;

      if (
        nx >= 0 && nx < width &&
        ny >= 0 && ny < height &&
        !visited.has(key) &&
        !currentCell.walls[dir.wall as keyof typeof currentCell.walls]
      ) {
        visited.add(key);
        queue.push({
          x: nx,
          y: ny,
          path: [...current.path, { x: nx, y: ny }],
        });
      }
    }
  }

  return [];
}
