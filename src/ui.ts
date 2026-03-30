// UI module — DOM interaction only, no game logic
import type { GameState } from './gameLogic';

export function render(state: GameState): void {
  const { board, currentMark, status } = state;

  // Update each of the 9 cell elements
  const cells = document.querySelectorAll<HTMLButtonElement>('.cell');
  cells.forEach((cell, i) => {
    cell.textContent = board[i] ?? '';
  });

  // Update status message
  const statusEl = document.getElementById('status')!;
  if (status.kind === 'playing') {
    statusEl.textContent = `Player ${currentMark}'s turn`;
  } else if (status.kind === 'won') {
    statusEl.textContent = `Player ${status.winner} wins!`;
  } else {
    statusEl.textContent = "It's a draw!";
  }

  // Toggle game-over class on board to disable pointer events
  const boardEl = document.getElementById('board')!;
  boardEl.classList.toggle('game-over', status.kind !== 'playing');

  // Show/hide "New Game" button
  const newGameBtn = document.getElementById('new-game') as HTMLButtonElement;
  newGameBtn.hidden = status.kind === 'playing';
}

export function init(dispatchMove: (index: number) => void, onNewGame: () => void): void {
  // Attach click listeners to all 9 cell elements
  const cells = document.querySelectorAll<HTMLButtonElement>('.cell');
  cells.forEach((cell, i) => {
    cell.addEventListener('click', () => dispatchMove(i));
  });

  // Attach click listener to the "New Game" button
  const newGameBtn = document.getElementById('new-game') as HTMLButtonElement;
  newGameBtn.addEventListener('click', () => onNewGame());
}
