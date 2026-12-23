export type Choice = 'rock' | 'paper' | 'scissors';

export type RoundOutcome = 'win' | 'loss' | 'tie';

export type GamePhase = 'IDLE' | 'SHAKING' | 'REVEAL' | 'MATCH_OVER';

export type MatchMode = 'endless' | 'bo3' | 'bo5';

export type ValidationMode = 'standard' | 'strict';

export interface ChoiceMeta {
  id: Choice;
  label: string;
  keyHint: string;
  beats: Choice;
  verb: string;
  losesTo: Choice;
  accent: string;
  softBg: string;
  borderActive: string;
  image: string;
  alt: string;
}

export const CHOICE_ASSETS: Record<Choice, string> = {
  rock: '/src/assets/images/choice_rock_1797997046505.jpg',
  paper: '/src/assets/images/choice_paper_1797997065932.jpg',
  scissors: '/src/assets/images/choice_scissors_1797997045972.jpg',
};

export const CHOICES: Record<Choice, ChoiceMeta> = {
  rock: {
    id: 'rock',
    label: 'Rock',
    keyHint: 'R',
    beats: 'scissors',
    verb: 'crushes',
    losesTo: 'paper',
    accent: '#334155',
    softBg: '#ECEFF3',
    borderActive: '#334155',
    image: CHOICE_ASSETS.rock,
    alt: 'Illustrated clenched fist representing Rock',
  },
  paper: {
    id: 'paper',
    label: 'Paper',
    keyHint: 'P',
    beats: 'rock',
    verb: 'wraps',
    losesTo: 'scissors',
    accent: '#B45309',
    softBg: '#FEF3C7',
    borderActive: '#D97706',
    image: CHOICE_ASSETS.paper,
    alt: 'Illustrated open palm representing Paper',
  },
  scissors: {
    id: 'scissors',
    label: 'Scissors',
    keyHint: 'S',
    beats: 'paper',
    verb: 'cuts',
    losesTo: 'rock',
    accent: '#DC2626',
    softBg: '#FEE2E2',
    borderActive: '#DC2626',
    image: CHOICE_ASSETS.scissors,
    alt: 'Illustrated two-finger victory hand representing Scissors',
  },
};

export const CHOICE_LIST: Choice[] = ['rock', 'paper', 'scissors'];

export type ValidationErrorCode =
  | 'EMPTY'
  | 'NUMERIC'
  | 'INVALID_CHARS'
  | 'MULTIPLE_WORDS'
  | 'SINGULAR_STRICT'
  | 'UNKNOWN';

export interface ValidationResult {
  valid: boolean;
  rawInput: string;
  normalized?: Choice;
  note?: string;
  errorCode?: ValidationErrorCode;
  errorMessage?: string;
  suggestion?: Choice;
}

export interface RoundRecord {
  id: string;
  roundNumber: number;
  timestamp: string;
  source: 'card' | 'input' | 'keyboard';
  rawInput: string;
  playerChoice: Choice;
  computerChoice: Choice;
  outcome: RoundOutcome;
  ruleText: string;
  normalizedNote?: string;
}

export interface InvalidAttemptRecord {
  id: string;
  timestamp: string;
  rawInput: string;
  errorCode: ValidationErrorCode;
  reason: string;
  suggestion?: Choice;
}

export interface PersistedStats {
  wins: number;
  losses: number;
  ties: number;
  currentStreak: number;
  bestStreak: number;
  validThrows: number;
  invalidAttempts: number;
  roundHistory: RoundRecord[];
  invalidHistory: InvalidAttemptRecord[];
}
