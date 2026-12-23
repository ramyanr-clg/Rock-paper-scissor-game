import {
  CHOICE_LIST,
  CHOICES,
  type Choice,
  type RoundOutcome,
  type ValidationMode,
  type ValidationResult,
} from './types';

const SYNONYM_SUGGESTIONS: Record<string, Choice> = {
  stone: 'rock',
  fist: 'rock',
  boulder: 'rock',
  pebble: 'rock',
  rok: 'rock',
  rck: 'rock',
  rockk: 'rock',
  r: 'rock',
  sheet: 'paper',
  palm: 'paper',
  hand: 'paper',
  leaf: 'paper',
  papr: 'paper',
  ppr: 'paper',
  paer: 'paper',
  p: 'paper',
  scissor: 'scissors',
  shears: 'scissors',
  blade: 'scissors',
  blades: 'scissors',
  cutters: 'scissors',
  peace: 'scissors',
  scisors: 'scissors',
  scissrs: 'scissors',
  scisor: 'scissors',
  sissors: 'scissors',
  s: 'scissors',
};

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function findSuggestion(lower: string): Choice | undefined {
  if (lower in SYNONYM_SUGGESTIONS) {
    return SYNONYM_SUGGESTIONS[lower];
  }

  let bestChoice: Choice | undefined;
  let bestDist = Infinity;

  for (const candidate of CHOICE_LIST) {
    const d = levenshtein(lower, candidate);
    if (d < bestDist && d <= 2) {
      bestDist = d;
      bestChoice = candidate;
    }
  }

  // Also check singular "scissor" distance
  const scissorDist = levenshtein(lower, 'scissor');
  if (scissorDist < bestDist && scissorDist <= 2) {
    bestChoice = 'scissors';
  }

  return bestChoice;
}

/**
 * Pure strict input validator ensuring user input resolves to exactly
 * 'rock', 'paper', or 'scissors'. Never coerces invalid entries.
 */
export function validateChoice(
  rawInput: string,
  mode: ValidationMode = 'standard'
): ValidationResult {
  const trimmed = rawInput.trim();

  if (trimmed.length === 0) {
    return {
      valid: false,
      rawInput,
      errorCode: 'EMPTY',
      errorMessage:
        'Input is empty. Type rock, paper, or scissors before playing.',
    };
  }

  if (/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      rawInput,
      errorCode: 'NUMERIC',
      errorMessage: `"${trimmed}" is a number, not a move. Enter rock, paper, or scissors.`,
    };
  }

  if (/\s+/.test(trimmed)) {
    const firstWord = trimmed.split(/\s+/)[0].toLowerCase();
    const suggested = findSuggestion(firstWord);
    return {
      valid: false,
      rawInput,
      errorCode: 'MULTIPLE_WORDS',
      errorMessage:
        'Enter only one choice per round: rock, paper, or scissors.',
      suggestion: suggested,
    };
  }

  if (/[^a-zA-Z]/.test(trimmed)) {
    const lettersOnly = trimmed.replace(/[^a-zA-Z]/g, '').toLowerCase();
    const suggested = lettersOnly ? findSuggestion(lettersOnly) : undefined;
    return {
      valid: false,
      rawInput,
      errorCode: 'INVALID_CHARS',
      errorMessage: `"${trimmed}" contains unsupported characters. Use letters only: rock, paper, or scissors.`,
      suggestion: suggested,
    };
  }

  const lower = trimmed.toLowerCase();

  if (lower === 'rock' || lower === 'paper' || lower === 'scissors') {
    const hadNormalization = rawInput !== lower;
    return {
      valid: true,
      rawInput,
      normalized: lower,
      note: hadNormalization
        ? `Trimmed and lowercased "${rawInput}" to "${lower}".`
        : undefined,
    };
  }

  if (lower === 'scissor') {
    if (mode === 'standard') {
      return {
        valid: true,
        rawInput,
        normalized: 'scissors',
        note: `Accepted singular "${trimmed}" and normalized to "scissors".`,
      };
    }
    return {
      valid: false,
      rawInput,
      errorCode: 'SINGULAR_STRICT',
      errorMessage:
        'Strict mode requires exact plural "scissors" (or switch to Standard mode).',
      suggestion: 'scissors',
    };
  }

  const suggestion = findSuggestion(lower);
  return {
    valid: false,
    rawInput,
    errorCode: 'UNKNOWN',
    errorMessage: suggestion
      ? `"${trimmed}" is not a valid move. Did you mean "${suggestion}"?`
      : `"${trimmed}" is not allowed. Choose rock, paper, or scissors.`,
    suggestion,
  };
}

export function pickComputerChoice(): Choice {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return CHOICE_LIST[buf[0] % CHOICE_LIST.length];
  }
  return CHOICE_LIST[Math.floor(Math.random() * CHOICE_LIST.length)];
}

export function evaluateRound(
  player: Choice,
  computer: Choice
): { outcome: RoundOutcome; ruleText: string } {
  if (player === computer) {
    return {
      outcome: 'tie',
      ruleText: `Both played ${CHOICES[player].label}`,
    };
  }
  if (CHOICES[player].beats === computer) {
    return {
      outcome: 'win',
      ruleText: `${CHOICES[player].label} ${CHOICES[player].verb} ${CHOICES[computer].label}`,
    };
  }
  return {
    outcome: 'loss',
    ruleText: `${CHOICES[computer].label} ${CHOICES[computer].verb} ${CHOICES[player].label}`,
  };
}
