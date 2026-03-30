import { describe, it, expect } from 'vitest';
import { initGame, applyMove } from './gameLogic';

describe('initGame', () => {
  it('returns currentMark === "X"', () => {
    const state = initGame();
    expect(state.currentMark).toBe('X');
  });

  it('returns all cells as null', () => {
    const state = initGame();
    expect(state.board).toHaveLength(9);
    state.board.forEach(cell => expect(cell).toBeNull());
  });

  it('returns status.kind === "playing"', () => {
    const state = initGame();
    expect(state.status.kind).toBe('playing');
  });
});

describe('winning game sequence', () => {
  it('X wins top row produces status.kind === "won" with winner === "X"', () => {
    // X: 0, O: 3, X: 1, O: 4, X: 2 → X wins top row [0,1,2]
    let state = initGame();
    state = applyMove(state, 0); // X at 0
    state = applyMove(state, 3); // O at 3
    state = applyMove(state, 1); // X at 1
    state = applyMove(state, 4); // O at 4
    state = applyMove(state, 2); // X at 2 — wins

    expect(state.status.kind).toBe('won');
    if (state.status.kind === 'won') {
      expect(state.status.winner).toBe('X');
    }
  });
});

describe('draw game sequence', () => {
  it('full board with no winner produces status.kind === "draw"', () => {
    // Board after moves:
    // X O X
    // X X O
    // O X O
    // Move order: X=0, O=1, X=2, O=5, X=3, O=6, X=4, O=8, X=7
    let state = initGame();
    state = applyMove(state, 0); // X
    state = applyMove(state, 1); // O
    state = applyMove(state, 2); // X
    state = applyMove(state, 5); // O
    state = applyMove(state, 3); // X
    state = applyMove(state, 6); // O
    state = applyMove(state, 4); // X
    state = applyMove(state, 8); // O
    state = applyMove(state, 7); // X

    expect(state.status.kind).toBe('draw');
  });
});

describe('occupied cell rejection', () => {
  it('clicking an occupied cell does not change state', () => {
    let state = initGame();
    state = applyMove(state, 4); // X at center

    const stateBefore = state;
    const stateAfter = applyMove(state, 4); // try to place on occupied cell

    expect(stateAfter).toBe(stateBefore); // same reference — state unchanged
    expect(stateAfter.board[4]).toBe('X');
    expect(stateAfter.currentMark).toBe('O');
  });
});
