import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Header } from './components/Header';
import { DuelStage } from './components/DuelStage';
import { ChoiceControls } from './components/ChoiceControls';
import { RulesSection } from './components/RulesSection';
import { HistorySection } from './components/HistorySection';
import {
  type Choice,
  type GamePhase,
  type InvalidAttemptRecord,
  type MatchMode,
  type PersistedStats,
  type RoundOutcome,
  type RoundRecord,
  type ValidationMode,
  type ValidationResult,
} from './game/types';
import {
  evaluateRound,
  pickComputerChoice,
  validateChoice,
} from './game/validator';
import {
  playCountdownTick,
  playInvalidBuzz,
  playLossTone,
  playMatchVictoryFanfare,
  playTieTone,
  playWinChime,
} from './game/sound';
import { EMPTY_STATS, loadStats, saveStats } from './game/storage';

const COUNTDOWN_STEPS = ['Rock...', 'Paper...', 'Scissors...', 'Shoot!'];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [stats, setStats] = useState<PersistedStats>(() => loadStats());
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [matchMode, setMatchMode] = useState<MatchMode>('bo3');
  const [validationMode, setValidationMode] =
    useState<ValidationMode>('standard');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [matchPlayerWins, setMatchPlayerWins] = useState(0);
  const [matchComputerWins, setMatchComputerWins] = useState(0);
  const [matchTies, setMatchTies] = useState(0);
  const [invalidDuringMatch, setInvalidDuringMatch] = useState(0);
  const [matchWinner, setMatchWinner] = useState<'player' | 'computer' | null>(
    null
  );

  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const [ruleText, setRuleText] = useState('');

  const [countdownLabel, setCountdownLabel] = useState('Rock...');
  const [countdownKey, setCountdownKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);

  const [inputValue, setInputValue] = useState('');
  const [lastError, setLastError] = useState<ValidationResult | null>(null);
  const [lastAcceptedNote, setLastAcceptedNote] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const timersRef = useRef<number[]>([]);
  const soundEnabledRef = useRef(soundEnabled);
  const statsRef = useRef(stats);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    statsRef.current = stats;
    saveStats(stats);
  }, [stats]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const matchTarget =
    matchMode === 'bo3' ? 2 : matchMode === 'bo5' ? 3 : null;

  const resetMatch = useCallback(
    (nextMode?: MatchMode) => {
      clearTimers();
      if (nextMode) setMatchMode(nextMode);
      setPhase('IDLE');
      setMatchPlayerWins(0);
      setMatchComputerWins(0);
      setMatchTies(0);
      setInvalidDuringMatch(0);
      setMatchWinner(null);
      setPlayerChoice(null);
      setComputerChoice(null);
      setOutcome(null);
      setRuleText('');
      setLastError(null);
      setLastAcceptedNote(null);
    },
    [clearTimers]
  );

  const recordInvalidAttempt = useCallback((result: ValidationResult) => {
    setLastError(result);
    setLastAcceptedNote(null);
    setShakeKey((k) => k + 1);
    setInvalidDuringMatch((n) => n + 1);

    if (soundEnabledRef.current) {
      playInvalidBuzz();
    }

    const record: InvalidAttemptRecord = {
      id: makeId(),
      timestamp: formatTimeNow(),
      rawInput: result.rawInput,
      errorCode: result.errorCode ?? 'UNKNOWN',
      reason: result.errorMessage ?? 'Invalid choice rejected.',
      suggestion: result.suggestion,
    };

    setStats((prev) => ({
      ...prev,
      invalidAttempts: prev.invalidAttempts + 1,
      invalidHistory: [record, ...prev.invalidHistory].slice(0, 30),
    }));
  }, []);

  const launchValidatedRound = useCallback(
    (
      validatedChoice: Choice,
      source: 'card' | 'input' | 'keyboard',
      rawInput: string,
      normalizedNote?: string
    ) => {
      if (phase === 'SHAKING' || phase === 'MATCH_OVER') return;

      clearTimers();
      setLastError(null);
      setLastAcceptedNote(
        normalizedNote
          ? `Accepted · ${normalizedNote}`
          : source === 'input'
          ? `Validated "${rawInput}" as ${validatedChoice}.`
          : null
      );

      setPlayerChoice(validatedChoice);
      setPhase('SHAKING');
      setCountdownLabel(COUNTDOWN_STEPS[0]);
      setCountdownKey((k) => k + 1);

      if (soundEnabledRef.current) playCountdownTick(0);

      const stepMs = 260;

      const t1 = window.setTimeout(() => {
        setCountdownLabel(COUNTDOWN_STEPS[1]);
        setCountdownKey((k) => k + 1);
        if (soundEnabledRef.current) playCountdownTick(1);
      }, stepMs);

      const t2 = window.setTimeout(() => {
        setCountdownLabel(COUNTDOWN_STEPS[2]);
        setCountdownKey((k) => k + 1);
        if (soundEnabledRef.current) playCountdownTick(2);
      }, stepMs * 2);

      const t3 = window.setTimeout(() => {
        const comp = pickComputerChoice();
        const evaluated = evaluateRound(validatedChoice, comp);

        setComputerChoice(comp);
        setOutcome(evaluated.outcome);
        setRuleText(evaluated.ruleText);
        setRevealKey((k) => k + 1);

        const nextPlayerWins =
          matchPlayerWins + (evaluated.outcome === 'win' ? 1 : 0);
        const nextCompWins =
          matchComputerWins + (evaluated.outcome === 'loss' ? 1 : 0);
        const nextTies = matchTies + (evaluated.outcome === 'tie' ? 1 : 0);

        setMatchPlayerWins(nextPlayerWins);
        setMatchComputerWins(nextCompWins);
        setMatchTies(nextTies);

        const target =
          matchMode === 'bo3' ? 2 : matchMode === 'bo5' ? 3 : null;
        const seriesWon = target !== null && nextPlayerWins >= target;
        const seriesLost = target !== null && nextCompWins >= target;

        if (seriesWon) {
          setMatchWinner('player');
          setPhase('MATCH_OVER');
          if (soundEnabledRef.current) playMatchVictoryFanfare();
        } else if (seriesLost) {
          setMatchWinner('computer');
          setPhase('MATCH_OVER');
          if (soundEnabledRef.current) playLossTone();
        } else {
          setPhase('REVEAL');
          if (soundEnabledRef.current) {
            if (evaluated.outcome === 'win') playWinChime();
            else if (evaluated.outcome === 'loss') playLossTone();
            else playTieTone();
          }
        }

        const prevStats = statsRef.current;
        const nextRoundNumber =
          prevStats.wins + prevStats.losses + prevStats.ties + 1;
        const nextStreak =
          evaluated.outcome === 'win'
            ? prevStats.currentStreak + 1
            : evaluated.outcome === 'loss'
            ? 0
            : prevStats.currentStreak;

        const record: RoundRecord = {
          id: makeId(),
          roundNumber: nextRoundNumber,
          timestamp: formatTimeNow(),
          source,
          rawInput,
          playerChoice: validatedChoice,
          computerChoice: comp,
          outcome: evaluated.outcome,
          ruleText: evaluated.ruleText,
          normalizedNote,
        };

        setStats((curr) => ({
          ...curr,
          wins: curr.wins + (evaluated.outcome === 'win' ? 1 : 0),
          losses: curr.losses + (evaluated.outcome === 'loss' ? 1 : 0),
          ties: curr.ties + (evaluated.outcome === 'tie' ? 1 : 0),
          currentStreak: nextStreak,
          bestStreak: Math.max(curr.bestStreak, nextStreak),
          validThrows: curr.validThrows + 1,
          roundHistory: [record, ...curr.roundHistory].slice(0, 30),
        }));
      }, stepMs * 3);

      timersRef.current = [t1, t2, t3];
    },
    [
      clearTimers,
      matchComputerWins,
      matchMode,
      matchPlayerWins,
      matchTies,
      phase,
    ]
  );

  const handleSubmitInput = useCallback(
    (raw: string) => {
      if (phase === 'SHAKING' || phase === 'MATCH_OVER') return;
      const result = validateChoice(raw, validationMode);
      if (!result.valid || !result.normalized) {
        recordInvalidAttempt(result);
        return;
      }
      setInputValue('');
      launchValidatedRound(result.normalized, 'input', raw, result.note);
    },
    [launchValidatedRound, phase, recordInvalidAttempt, validationMode]
  );

  const handlePickCard = useCallback(
    (choice: Choice) => {
      if (phase === 'SHAKING' || phase === 'MATCH_OVER') return;
      const result = validateChoice(choice, 'strict');
      if (!result.valid || !result.normalized) {
        recordInvalidAttempt(result);
        return;
      }
      launchValidatedRound(result.normalized, 'card', choice);
    },
    [launchValidatedRound, phase, recordInvalidAttempt]
  );

  // Keyboard shortcuts: R / P / S when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (phase === 'SHAKING' || phase === 'MATCH_OVER') return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        launchValidatedRound('rock', 'keyboard', 'r');
      } else if (key === 'p') {
        e.preventDefault();
        launchValidatedRound('paper', 'keyboard', 'p');
      } else if (key === 's') {
        e.preventDefault();
        launchValidatedRound('scissors', 'keyboard', 's');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [launchValidatedRound, phase]);

  const handleClearHistory = useCallback(() => {
    setStats(EMPTY_STATS);
    saveStats(EMPTY_STATS);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header onNewMatch={() => resetMatch()} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section id="arena" className="scroll-mt-24">
          {/* Compact editorial title & toolbar row */}
          <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
                Rock, Paper, Scissors
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                Pick a hand or type your choice below. Every entry is validated
                before the countdown starts, keeping invalid moves out of the
                match.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1"
                role="group"
                aria-label="Match format"
              >
                {(
                  [
                    { id: 'bo3', label: 'Best of 3' },
                    { id: 'bo5', label: 'Best of 5' },
                    { id: 'endless', label: 'Endless' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => resetMatch(mode.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt ${
                      matchMode === mode.id
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:border-line-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-cobalt" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                )}
                {soundEnabled ? 'Sound on' : 'Muted'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <DuelStage
              phase={phase}
              playerChoice={playerChoice}
              computerChoice={computerChoice}
              outcome={outcome}
              ruleText={ruleText}
              countdownLabel={countdownLabel}
              countdownKey={countdownKey}
              revealKey={revealKey}
              matchMode={matchMode}
              matchPlayerWins={matchPlayerWins}
              matchComputerWins={matchComputerWins}
              matchTies={matchTies}
              matchTarget={matchTarget}
              matchWinner={matchWinner}
              invalidDuringMatch={invalidDuringMatch}
              onPlayAgain={() => resetMatch()}
            />

            <ChoiceControls
              disabled={phase === 'SHAKING'}
              isMatchOver={phase === 'MATCH_OVER'}
              inputValue={inputValue}
              onInputChange={(val) => {
                setInputValue(val);
                if (lastError) setLastError(null);
              }}
              onSubmitInput={handleSubmitInput}
              onPickCard={handlePickCard}
              lastError={lastError}
              lastAcceptedNote={lastAcceptedNote}
              shakeKey={shakeKey}
              validationMode={validationMode}
              onValidationModeChange={(mode) => {
                setValidationMode(mode);
                setLastError(null);
              }}
              selectedChoice={playerChoice}
            />
          </div>
        </section>

        <div className="mt-14 space-y-12">
          <RulesSection />
          <HistorySection
            stats={stats}
            onClearHistory={handleClearHistory}
          />
        </div>
      </main>

      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-ink-muted sm:px-6 lg:px-8">
          <span className="font-display font-bold text-ink">RoShamBo</span>
          <div className="flex items-center gap-4">
            <a href="#arena" className="hover:text-ink transition-colors">
              Arena
            </a>
            <a href="#rules" className="hover:text-ink transition-colors">
              Rules
            </a>
            <a href="#history" className="hover:text-ink transition-colors">
              History
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
