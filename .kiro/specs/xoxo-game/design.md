# Design Document: XOXO (Tic-Tac-Toe) Game

## Overview

The XOXO game is a local two-player Tic-Tac-Toe implementation. Two players alternate placing marks (X and O) on a 3×3 grid. The game detects win and draw conditions after each move, announces the result, and offers a new game without requiring an application restart.

The implementation targets a web browser environment using plain HTML, CSS, and TypeScript (compiled to JS). No backend or persistence is required — all state lives in memory for the duration of a session.

**Key design decisions:**
- Pure functional core: game logic is implemented as pure functions over immutable-style state, making it easy to test without a DOM.
- Thin UI layer: the DOM layer only reads state and dispatches events; it contains no game logic.
- No frameworks: keeps the footprint minimal and the logic portable.

---

## Architecture

```mermaid
graph TD
    UI["UI Layer (DOM)"]
    Logic["Game Logic (pure functions)"]
    State["Game State (in-memory object)"]

    UI -->|"user click → dispatchMove(cell)"| Logic
    Logic -->|"returns new GameState"| State
    State -->|"render(state)"| UI
```

The flow is strictly one-directional:
1. User clicks a cell → `dispatchMove` is called with the cell index.
2. `dispatchMove` calls pure logic functions to produce a new `GameState`.
3. The new state is stored and `render` re-draws the UI from scratch.

This means the entire game can be tested by calling pure functions — no DOM required for logic tests.

---

## Components and Interfaces

### Game Logic Module (`gameLogic.ts`)

Pure functions with no side effects.

```typescript
// The 9-cell board: null = empty, 'X' | 'O' = marked
type Mark = 'X' | 'O';
type Cell = Mark | null;
type Board = [Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell]; // length 9

type GameStatus =
  | { kind: 'playing' }
  | { kind: 'won'; winner: Mark }
  | { kind: 'draw' };

interface GameState {
  board: Board;
  currentMark: Mark;   // whose turn it is
  status: GameStatus;
}

// Create a fresh initial state
function initGame(): GameState;

// Attempt to place currentMark at cellIndex (0–8).
// Returns the same state unchanged if the move is invalid.
function applyMove(state: GameState, cellIndex: number): GameState;

// Evaluate the board and return the resulting status
function evaluateBoard(board: Board): GameStatus;

// Returns true if cellIndex is a valid, empty cell in a playing game
function isMoveValid(state: GameState, cellIndex: number): boolean;
```

### UI Module (`ui.ts`)

Handles DOM interaction. Calls logic functions and re-renders on each state change.

```typescript
// Re-render the entire UI from the given state
function render(state: GameState): void;

// Wire up event listeners; called once on page load
function init(): void;
```

### Entry Point (`main.ts`)

```typescript
let state: GameState = initGame();

function dispatchMove(cellIndex: number): void {
  state = applyMove(state, cellIndex);
  render(state);
}

init(); // attach listeners, initial render
```

---

## Data Models

### Board

A fixed-length tuple of 9 `Cell` values, indexed 0–8 in row-major order:

```
0 | 1 | 2
---------
3 | 4 | 5
---------
6 | 7 | 8
```

### Win Lines

All eight winning combinations (rows, columns, diagonals) are expressed as a static constant:

```typescript
const WIN_LINES: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],             // diagonals
];
```

### GameState

| Field         | Type         | Description                              |
|---------------|--------------|------------------------------------------|
| `board`       | `Board`      | Current cell values                      |
| `currentMark` | `Mark`       | The mark of the player whose turn it is  |
| `status`      | `GameStatus` | `playing`, `won` (with winner), or `draw`|

### GameStatus variants

| Variant   | Extra data      | Meaning                          |
|-----------|-----------------|----------------------------------|
| `playing` | —               | Game is ongoing                  |
| `won`     | `winner: Mark`  | A player has achieved a win line |
| `draw`    | —               | All cells filled, no winner      |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Fresh board is fully empty

*For any* call to `initGame()`, the returned board must contain exactly 9 cells and every cell must be `null`.

**Validates: Requirements 1.1, 5.2**

---

### Property 2: Valid move places the correct mark

*For any* game state with status `playing` and any empty cell index, calling `applyMove` must result in that cell containing the mark that was `currentMark` before the call.

**Validates: Requirements 2.1**

---

### Property 3: Valid move transfers the turn

*For any* game state with status `playing` and any valid (empty) cell index, after `applyMove` the `currentMark` must be the opposite of what it was before the call.

**Validates: Requirements 2.2**

---

### Property 4: Invalid move is rejected (state unchanged)

*For any* game state and any cell index that is already occupied, `applyMove` must return a state that is deeply equal to the input state (board, currentMark, and status all unchanged).

**Validates: Requirements 2.3**

---

### Property 5: Win detection covers all eight win lines

*For any* mark (`X` or `O`) and any of the eight win lines, a board where all three cells of that line contain that mark must cause `evaluateBoard` to return `{ kind: 'won', winner: <that mark> }`.

**Validates: Requirements 3.1, 3.2, 3.4, 3.5, 3.6**

---

### Property 6: Finished game rejects all moves

*For any* game state whose status is `won` or `draw`, calling `applyMove` with any cell index must return a state deeply equal to the input (no changes allowed after the game ends).

**Validates: Requirements 3.3, 4.2**

---

### Property 7: Full board with no winner is a draw

*For any* fully-filled board (no `null` cells) that contains no winning line for either mark, `evaluateBoard` must return `{ kind: 'draw' }`.

**Validates: Requirements 4.1**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| Move on occupied cell | `applyMove` returns the original state unchanged; UI re-renders with no change |
| Move on out-of-range index (< 0 or > 8) | `isMoveValid` returns `false`; `applyMove` returns state unchanged |
| Move after game over (won or draw) | `applyMove` returns state unchanged; UI shows the end-game result |
| Unexpected state shape | TypeScript's type system prevents invalid states at compile time |

No exceptions are thrown by the logic layer. All invalid inputs silently produce a no-op, keeping the UI consistent.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, deterministic initial conditions, and integration between the logic and UI layers.
- **Property-based tests** verify universal rules across randomly generated inputs, catching edge cases that hand-written examples miss.

### Unit Tests (examples and integration)

- `initGame()` returns `currentMark === 'X'` and all cells `null` (Requirements 1.2, 1.3).
- A complete winning game sequence (e.g., X wins top row) produces `status.kind === 'won'` with `winner === 'X'`.
- A complete draw game sequence produces `status.kind === 'draw'`.
- Clicking an occupied cell in the UI does not change the displayed board.

### Property-Based Tests

Use a property-based testing library appropriate for the target language (e.g., **fast-check** for TypeScript/JavaScript). Each test must run a minimum of **100 iterations**.

Each test must include a comment in the format:
`// Feature: xoxo-game, Property <N>: <property_text>`

| Test | Property | Iterations |
|---|---|---|
| Fresh board is fully empty | Property 1 | 100 |
| Valid move places the correct mark | Property 2 | 100 |
| Valid move transfers the turn | Property 3 | 100 |
| Invalid move is rejected | Property 4 | 100 |
| Win detection covers all eight win lines | Property 5 | 100 |
| Finished game rejects all moves | Property 6 | 100 |
| Full board with no winner is a draw | Property 7 | 100 |

**Generator notes for fast-check:**
- `fc.integer({ min: 0, max: 8 })` for cell indices.
- A custom `boardArbitrary` that generates random `Board` values (mix of `null`, `'X'`, `'O'`).
- A `playingStateArbitrary` that generates `GameState` values with `status.kind === 'playing'` and at least one empty cell.
- A `finishedStateArbitrary` that generates states with `status.kind === 'won'` or `'draw'`.
