// Pure game logic: no DOM, so it can be tested with `node --test web/*.test.js`.

// Guesses per puzzle (D-043). Running out ends the game and reveals the answer.
export const MAX_TRIES = 3;

export function newGame(puzzle) {
  return { puzzleId: puzzle.id, answer: puzzle.answer, guesses: [], solved: false };
}

// Rebuilds a saved game. Games solved in 4 or 5 tries before the limit existed stay solved.
export function restoreGame(puzzle, guesses) {
  const found = guesses.indexOf(puzzle.answer);
  return { ...newGame(puzzle), guesses: found < 0 ? [...guesses] : guesses.slice(0, found + 1), solved: found >= 0 };
}

export function isOver(state) {
  return state.solved || state.guesses.length >= MAX_TRIES;
}

export function guessesLeft(state) {
  return isOver(state) ? 0 : MAX_TRIES - state.guesses.length;
}

// Returns a new state. Guessing a struck-out option, or after the game is over, changes nothing.
export function guess(state, optionKey) {
  if (isOver(state) || state.guesses.includes(optionKey)) return state;
  const guesses = [...state.guesses, optionKey];
  return { ...state, guesses, solved: optionKey === state.answer };
}

export function isStruckOut(state, optionKey) {
  return state.guesses.includes(optionKey) && optionKey !== state.answer;
}

export function tries(state) {
  return state.guesses.length;
}

// One square per try: red for a wrong pick, green for the solve (D-021).
export function resultRow(state) {
  return state.guesses.map((key) => (key === state.answer ? "🟩" : "🟥")).join("");
}

// While playing: the row so far, plus an empty square for each guess left.
export function progressRow(state) {
  return resultRow(state) + "⬜".repeat(guessesLeft(state));
}

// A spoiler-free result that explains itself to someone who has never played:
//   Whydle #12: got it in 3 tries
//   🟥🟥🟩  🔥 4-day streak
//   Five things, ranked in a hidden order. Can you work out why?
//   https://whydle.app/
export function shareText(puzzleNumber, state, url, streak = 0) {
  const count = tries(state);
  const headline = !state.solved ? "it stumped me" : count === 1 ? "got it first try!" : `got it in ${count} tries`;
  const squares = resultRow(state) + (streak >= 2 ? `  🔥 ${streak}-day streak` : "");
  return [
    `Whydle #${puzzleNumber}: ${headline}`,
    squares,
    "Five things, ranked in a hidden order. Can you work out why?",
    url,
  ]
    .filter(Boolean)
    .join("\n");
}

// For the reveal: does this option's ranking match the displayed order?
// "Population" → "population" mid-sentence, but "GDP (US$)" stays as it is.
export function inSentence(label) {
  return /^[A-Z]{2}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
}

export function matchesOrder(option) {
  return option.ranks.every((rank, index) => rank === index + 1);
}
