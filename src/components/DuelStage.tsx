import { useMemo, type CSSProperties } from 'react';
import {
  CheckCircle2,
  Equal,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  CHOICES,
  type Choice,
  type GamePhase,
  type MatchMode,
  type RoundOutcome,
} from '../game/types';
import { ChoiceArtwork } from './ChoiceArtwork';

interface DuelStageProps {
  phase: GamePhase;
  playerChoice: Choice | null;
  computerChoice: Choice | null;
  outcome: RoundOutcome | null;
  ruleText: string;
  countdownLabel: string;
  countdownKey: number;
  revealKey: number;
  matchMode: MatchMode;
  matchPlayerWins: number;
  matchComputerWins: number;
  matchTies: number;
  matchTarget: number | null;
  matchWinner: 'player' | 'computer' | null;
  invalidDuringMatch: number;
  onPlayAgain: () => void;
}

const BURST_COLORS = ['#1D4ED8', '#D97706', '#DC2626', '#047857', '#334155'];

export function DuelStage({
  phase,
  playerChoice,
  computerChoice,
  outcome,
  ruleText,
  countdownLabel,
  countdownKey,
  revealKey,
  matchMode,
  matchPlayerWins,
  matchComputerWins,
  matchTies,
  matchTarget,
  matchWinner,
  invalidDuringMatch,
  onPlayAgain,
}: DuelStageProps) {
  const particles = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 68 + (i % 3) * 26;
      return {
        id: i,
        dx: `${Math.round(Math.cos(angle) * dist)}px`,
        dy: `${Math.round(Math.sin(angle) * dist - 14)}px`,
        rot: `${(i % 2 === 0 ? 1 : -1) * (90 + i * 24)}deg`,
        color: BURST_COLORS[i % BURST_COLORS.length],
        size: i % 3 === 0 ? 9 : 6,
        round: i % 2 === 0,
      };
    });
  }, []);

  const showPlayerAsFist = phase === 'IDLE' || phase === 'SHAKING';
  const showComputerAsFist = phase === 'IDLE' || phase === 'SHAKING';

  const displayedPlayer: Choice = showPlayerAsFist
    ? 'rock'
    : playerChoice ?? 'rock';
  const displayedComputer: Choice = showComputerAsFist
    ? 'rock'
    : computerChoice ?? 'rock';

  const isRevealed = phase === 'REVEAL' || phase === 'MATCH_OVER';
  const playerWonRound = isRevealed && outcome === 'win';
  const computerWonRound = isRevealed && outcome === 'loss';
  const isTieRound = isRevealed && outcome === 'tie';

  const outcomeAccent =
    outcome === 'win'
      ? 'text-win'
      : outcome === 'loss'
      ? 'text-scissors'
      : 'text-ink-muted';

  const OutcomeIcon =
    outcome === 'win' ? CheckCircle2 : outcome === 'loss' ? XCircle : Equal;

  const outcomeTitle =
    outcome === 'win'
      ? 'You win this round'
      : outcome === 'loss'
      ? 'Computer wins this round'
      : "It's a tie round";

  const renderMatchPips = (filled: number, target: number, color: string) => (
    <div
      className="flex items-center gap-1.5"
      aria-label={`${filled} of ${target} match wins`}
    >
      {Array.from({ length: target }, (_, i) => (
        <span
          key={i}
          className="h-2.5 w-2.5 rounded-sm border transition-colors duration-200"
          style={
            i < filled
              ? { backgroundColor: color, borderColor: color }
              : { backgroundColor: 'transparent', borderColor: '#CBC6BA' }
          }
        />
      ))}
    </div>
  );

  return (
    <section
      aria-label="Duel stage"
      className="relative overflow-hidden rounded-3xl border border-line bg-surface px-5 py-7 sm:px-10 sm:py-9"
    >
      {/* Match scoreboard header row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold text-ink">You</span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-cobalt">
            {matchPlayerWins}
          </span>
          {matchTarget !== null &&
            renderMatchPips(matchPlayerWins, matchTarget, '#1D4ED8')}
        </div>

        <div className="text-center text-xs font-medium text-ink-muted">
          <span>
            {matchMode === 'endless'
              ? 'Endless session'
              : `Best of ${matchMode === 'bo3' ? 3 : 5} (first to ${matchTarget})`}
          </span>
          <span className="mx-2 text-line-strong" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums">{matchTies} ties</span>
        </div>

        <div className="flex items-center gap-3">
          {matchTarget !== null &&
            renderMatchPips(matchComputerWins, matchTarget, '#DC2626')}
          <span className="font-mono text-2xl font-semibold tabular-nums text-scissors">
            {matchComputerWins}
          </span>
          <span className="font-display text-sm font-bold text-ink">
            Computer
          </span>
        </div>
      </div>

      {/* Main kinetic duel stage */}
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        {/* Player Fighter */}
        <div className="relative flex flex-col items-center">
          <div
            key={isRevealed ? `p-${revealKey}` : `p-phase-${phase}`}
            className={`relative flex h-44 w-44 items-center justify-center rounded-full border transition-colors duration-200 sm:h-52 sm:w-52 ${
              playerWonRound
                ? 'border-win/40 bg-emerald-50/60 animate-rps-winner'
                : computerWonRound
                ? 'border-line bg-surface-muted/60 animate-rps-loser'
                : isTieRound
                ? 'border-line-strong bg-canvas/80 animate-rps-tie'
                : 'border-line bg-canvas/70'
            }`}
          >
            {playerWonRound && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-win/60 animate-rps-ring"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2"
                >
                  {particles.map((pt) => (
                    <span
                      key={pt.id}
                      className={`absolute animate-rps-particle ${
                        pt.round ? 'rounded-full' : 'rounded-xs'
                      }`}
                      style={
                        {
                          width: pt.size,
                          height: pt.size,
                          backgroundColor: pt.color,
                          '--dx': pt.dx,
                          '--dy': pt.dy,
                          '--rot': pt.rot,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              </>
            )}

            <div
              className={`h-32 w-32 sm:h-40 sm:w-40 ${
                phase === 'SHAKING'
                  ? 'animate-rps-pump-left'
                  : isRevealed
                  ? 'animate-rps-reveal-left'
                  : 'opacity-90'
              }`}
            >
              <ChoiceArtwork
                choice={displayedPlayer}
                className="h-full w-full"
              />
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="font-display text-lg font-bold text-ink">
              {phase === 'IDLE'
                ? 'Ready'
                : phase === 'SHAKING'
                ? 'Shaking...'
                : CHOICES[displayedPlayer].label}
            </p>
            <p className="text-xs text-ink-muted">Your throw</p>
          </div>
        </div>

        {/* Center countdown / result anchor */}
        <div className="flex min-h-24 flex-col items-center justify-center text-center md:w-52">
          {phase === 'IDLE' && (
            <div className="flex flex-col items-center gap-1">
              <span className="font-display text-3xl font-extrabold tracking-tight text-line-strong">
                VS
              </span>
              <span className="text-xs font-medium text-ink-muted">
                Choose below to start
              </span>
            </div>
          )}

          {phase === 'SHAKING' && (
            <div
              key={countdownKey}
              className="animate-rps-beat flex flex-col items-center gap-1"
              aria-live="assertive"
            >
              <span className="font-display text-4xl font-extrabold tracking-tight text-cobalt">
                {countdownLabel}
              </span>
              <span className="text-xs font-medium text-ink-muted">
                Get ready...
              </span>
            </div>
          )}

          {isRevealed && outcome && (
            <div
              key={`res-${revealKey}`}
              className="animate-rps-banner flex flex-col items-center gap-1.5"
              aria-live="polite"
            >
              <div className={`flex items-center gap-1.5 ${outcomeAccent}`}>
                <OutcomeIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-lg font-extrabold leading-tight">
                  {outcomeTitle}
                </span>
              </div>
              <p className="text-sm font-medium text-ink-muted">{ruleText}</p>
            </div>
          )}
        </div>

        {/* Computer Fighter */}
        <div className="relative flex flex-col items-center">
          <div
            key={isRevealed ? `c-${revealKey}` : `c-phase-${phase}`}
            className={`relative flex h-44 w-44 items-center justify-center rounded-full border transition-colors duration-200 sm:h-52 sm:w-52 ${
              computerWonRound
                ? 'border-scissors/40 bg-red-50/60 animate-rps-winner'
                : playerWonRound
                ? 'border-line bg-surface-muted/60 animate-rps-loser'
                : isTieRound
                ? 'border-line-strong bg-canvas/80 animate-rps-tie'
                : 'border-line bg-canvas/70'
            }`}
          >
            {computerWonRound && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-scissors/50 animate-rps-ring"
              />
            )}

            <div
              className={`h-32 w-32 sm:h-40 sm:w-40 ${
                phase === 'SHAKING'
                  ? 'animate-rps-pump-right'
                  : isRevealed
                  ? 'animate-rps-reveal-right'
                  : 'opacity-90 -scale-x-100'
              }`}
            >
              <ChoiceArtwork
                choice={displayedComputer}
                className="h-full w-full"
              />
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="font-display text-lg font-bold text-ink">
              {phase === 'IDLE'
                ? 'Waiting'
                : phase === 'SHAKING'
                ? 'Shaking...'
                : CHOICES[displayedComputer].label}
            </p>
            <p className="text-xs text-ink-muted">Computer throw</p>
          </div>
        </div>
      </div>

      {/* Match over inline overlay */}
      {phase === 'MATCH_OVER' && matchWinner && (
        <div className="animate-rps-banner mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-line-strong bg-canvas p-5 sm:flex-row">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                matchWinner === 'player'
                  ? 'bg-emerald-100 text-win'
                  : 'bg-red-100 text-scissors'
              }`}
            >
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-ink">
                {matchWinner === 'player'
                  ? 'Match victory! You won the series.'
                  : 'Series complete. Computer takes this match.'}
              </h3>
              <p className="text-sm text-ink-muted">
                Final score{' '}
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {matchPlayerWins}–{matchComputerWins}
                </span>
                {' · '}
                <span className="font-mono tabular-nums">{matchTies}</span> ties
                {' · '}
                <span className="font-mono tabular-nums">
                  {invalidDuringMatch}
                </span>{' '}
                invalid inputs blocked
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded-lg bg-cobalt px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-dark active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>
        </div>
      )}
    </section>
  );
}
