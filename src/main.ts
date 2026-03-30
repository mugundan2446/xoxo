// Entry point — wires game logic and UI together
import { initGame, applyMove, type GameState } from './gameLogic';
import { init, render } from './ui';

let state: GameState = initGame();

function dispatchMove(cellIndex: number): void {
  state = applyMove(state, cellIndex);
  render(state);
}

function onNewGame(): void {
  state = initGame();
  render(state);
}

document.addEventListener('DOMContentLoaded', () => {
  init(dispatchMove, onNewGame);
  render(state);
});
