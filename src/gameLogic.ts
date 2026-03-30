// Game Logic module — pure functions, no DOM dependencies

export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Board = [Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell];

export type GameStatus =
  | { kind: 'playing' }
  | { kind: 'won'; winner: Mark }
  | { kind: 'draw' };

export interface GameState {
  board: Board;
  currentMark: Mark;
  status: GameStatus;
}

export const WIN_LINES: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],             // diagonals
];

export function initGame(): GameState {
  return {
    board: [null, null, null, null, null, null, null, null, null],
    currentMark: 'X',
    status: { kind: 'playing' },
  };
}

export function evaluateBoard(board: Board): GameStatus {
  for (const [a, b, c] of WIN_LINES) {
    const mark = board[a];
    if (mark !== null && board[b] === mark && board[c] === mark) {
      return { kind: 'won', winner: mark };
    }
  }
  if (board.every(cell => cell !== null)) {
    return { kind: 'draw' };
  }
  return { kind: 'playing' };
}

export function isMoveValid(state: GameState, cellIndex: number): boolean {
  return (
    state.status.kind === 'playing' &&
    cellIndex >= 0 &&
    cellIndex <= 8 &&
    state.board[cellIndex] === null
  );
}

export function applyMove(state: GameState, cellIndex: number): GameState {
  if (!isMoveValid(state, cellIndex)) {
    return state;
  }

  const newBoard = [...state.board] as Board;
  newBoard[cellIndex] = state.currentMark;

  const newStatus = evaluateBoard(newBoard);
  const newMark: Mark = newStatus.kind === 'playing'
    ? (state.currentMark === 'X' ? 'O' : 'X')
    : state.currentMark;

  return {
    board: newBoard,
    currentMark: newMark,
    status: newStatus,
  };
}
