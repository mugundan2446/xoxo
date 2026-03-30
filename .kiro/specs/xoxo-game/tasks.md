# Implementation Plan: XOXO (Tic-Tac-Toe) Game

## Overview

Implement a browser-based two-player Tic-Tac-Toe game using plain HTML, CSS, and TypeScript. The architecture follows a pure functional core (game logic) with a thin DOM-only UI layer, compiled to JS with no frameworks.

## Tasks

- [x] 1. Set up project structure and TypeScript configuration
  - Create `index.html` with a 3×3 grid scaffold and status display area
  - Create `tsconfig.json` targeting ES2020 with strict mode enabled
  - Create `src/gameLogic.ts`, `src/ui.ts`, and `src/main.ts` as empty module stubs
  - _Requirements: 1.1, 6.1_

- [ ] 2. Implement core game logic
  - [x] 2.1 Define types and implement `initGame`
    - Define `Mark`, `Cell`, `Board`, `GameStatus`, and `GameState` types in `src/gameLogic.ts`
    - Implement `initGame()` returning a fresh state: 9 null cells, `currentMark: 'X'`, `status: { kind: 'playing' }`
    - Define the `WIN_LINES` constant with all 8 winning combinations
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ]* 2.2 Write property test for `initGame` (Property 1)
    - **Property 1: Fresh board is fully empty**
    - **Validates: Requirements 1.1, 5.2**
    - Use fast-check; run 100 iterations
    - Comment: `// Feature: xoxo-game, Property 1: Fresh board is fully empty`

  - [x] 2.3 Implement `evaluateBoard`
    - Iterate over `WIN_LINES`; if all three cells match a non-null mark, return `{ kind: 'won', winner: mark }`
    - If no winner and no null cells remain, return `{ kind: 'draw' }`
    - Otherwise return `{ kind: 'playing' }`
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 3.6, 4.1_

  - [ ] 2.4 Write property test for `evaluateBoard` — win lines (Property 5)
    - **Property 5: Win detection covers all eight win lines**
    - **Validates: Requirements 3.1, 3.2, 3.4, 3.5, 3.6**
    - Comment: `// Feature: xoxo-game, Property 5: Win detection covers all eight win lines`

  - [ ]* 2.5 Write property test for `evaluateBoard` — draw (Property 7)
    - **Property 7: Full board with no winner is a draw**
    - **Validates: Requirements 4.1**
    - Comment: `// Feature: xoxo-game, Property 7: Full board with no winner is a draw`

  - [x] 2.6 Implement `isMoveValid` and `applyMove`
    - `isMoveValid`: return `true` only when `status.kind === 'playing'`, index is 0–8, and cell is `null`
    - `applyMove`: if move is invalid return state unchanged; otherwise place mark, call `evaluateBoard`, flip `currentMark` if still playing
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.3, 4.2_

  - [ ]* 2.7 Write property test for valid move places correct mark (Property 2)
    - **Property 2: Valid move places the correct mark**
    - **Validates: Requirements 2.1**
    - Comment: `// Feature: xoxo-game, Property 2: Valid move places the correct mark`

  - [ ]* 2.8 Write property test for valid move transfers the turn (Property 3)
    - **Property 3: Valid move transfers the turn**
    - **Validates: Requirements 2.2**
    - Comment: `// Feature: xoxo-game, Property 3: Valid move transfers the turn`

  - [ ]* 2.9 Write property test for invalid move is rejected (Property 4)
    - **Property 4: Invalid move is rejected (state unchanged)**
    - **Validates: Requirements 2.3**
    - Comment: `// Feature: xoxo-game, Property 4: Invalid move is rejected`

  - [ ]* 2.10 Write property test for finished game rejects all moves (Property 6)
    - **Property 6: Finished game rejects all moves**
    - **Validates: Requirements 3.3, 4.2**
    - Comment: `// Feature: xoxo-game, Property 6: Finished game rejects all moves`

- [x] 3. Checkpoint — Ensure all logic tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implement the UI layer
  - [x] 4.1 Implement `render` in `src/ui.ts`
    - Update each of the 9 cell elements with the current board mark (or empty)
    - Display current player's turn when `status.kind === 'playing'`
    - Display winner message when `status.kind === 'won'`
    - Display draw message when `status.kind === 'draw'`
    - Show/hide a "New Game" button when the game is over
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 4.2 Implement `init` in `src/ui.ts`
    - Attach click listeners to all 9 cell elements, each calling `dispatchMove(cellIndex)`
    - Attach click listener to the "New Game" button to reset state via `initGame()` and re-render
    - _Requirements: 2.1, 5.1, 5.2, 5.3_

  - [ ]* 4.3 Write unit tests for UI rendering
    - Test that clicking an occupied cell does not change the displayed board (uses jsdom or similar)
    - Test that the "New Game" button resets the board to 9 empty cells with Player 1's turn
    - _Requirements: 2.3, 5.2, 5.3_

- [x] 5. Wire everything together in `src/main.ts`
  - Declare module-level `state: GameState = initGame()`
  - Implement `dispatchMove(cellIndex)`: call `applyMove`, store new state, call `render`
  - Call `init()` on `DOMContentLoaded` to attach listeners and perform the initial render
  - _Requirements: 1.3, 2.1, 2.2, 5.3_

- [x] 6. Add CSS styling
  - Style the 3×3 grid with visible cell borders and hover effect on empty cells
  - Style the status bar and "New Game" button
  - Disable pointer events on cells when game is over
  - _Requirements: 6.1, 6.2_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use **fast-check**; each must run a minimum of 100 iterations
- All game logic is pure and testable without a DOM
- The UI layer only reads state and dispatches events — no logic lives there
