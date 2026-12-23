import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Equal,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CHOICES,
  type PersistedStats,
} from '../game/types';

interface HistorySectionProps {
  stats: PersistedStats;
  onClearHistory: () => void;
}

type HistoryTab = 'rounds' | 'blocked';

export function HistorySection({ stats, onClearHistory }: HistorySectionProps) {
  const [tab, setTab] = useState<HistoryTab>('rounds');

  const totalRounds = stats.wins + stats.losses + stats.ties;
  const winRate =
    totalRounds > 0 ? Math.round((stats.wins / totalRounds) * 100) : 0;

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="scroll-mt-24 border-t border-line pt-12 pb-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="history-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
          >
            Session ledger
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Saved locally in your browser across reloads
          </p>
        </div>

        {(stats.roundHistory.length > 0 || stats.invalidHistory.length > 0) && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-muted hover:border-line-strong hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear History
          </button>
        )}
      </div>

      {/* Unboxed KPI strip */}
      <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <p className="text-xs text-ink-muted">Wins</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-win">
            {stats.wins}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Losses</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-scissors">
            {stats.losses}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Ties</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {stats.ties}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Win rate</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {winRate}%
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Best streak</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-cobalt">
            {stats.bestStreak}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Blocked inputs</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
            {stats.invalidAttempts}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1"
          role="tablist"
          aria-label="History view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rounds'}
            onClick={() => setTab('rounds')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt ${
              tab === 'rounds'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Valid Rounds ({stats.roundHistory.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'blocked'}
            onClick={() => setTab('blocked')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt ${
              tab === 'blocked'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Blocked Inputs ({stats.invalidHistory.length})
          </button>
        </div>
      </div>

      {/* Table container */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {tab === 'rounds' ? (
          stats.roundHistory.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-ink-muted">
              No rounds played yet. Choose Rock, Paper, or Scissors above to
              record your first match.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/50 text-xs font-semibold text-ink-muted">
                    <th className="px-5 py-3">Round</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Raw input</th>
                    <th className="px-5 py-3">You vs Computer</th>
                    <th className="px-5 py-3">Outcome</th>
                    <th className="px-5 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats.roundHistory.map((row) => {
                    const OutcomeIcon =
                      row.outcome === 'win'
                        ? CheckCircle2
                        : row.outcome === 'loss'
                        ? XCircle
                        : Equal;
                    const outcomeColor =
                      row.outcome === 'win'
                        ? 'text-win'
                        : row.outcome === 'loss'
                        ? 'text-scissors'
                        : 'text-ink-muted';
                    const outcomeLabel =
                      row.outcome === 'win'
                        ? 'Win'
                        : row.outcome === 'loss'
                        ? 'Loss'
                        : 'Tie';
                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-canvas/40 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-ink-muted">
                          #{row.roundNumber}
                        </td>
                        <td className="px-5 py-3.5 text-xs capitalize text-ink-muted">
                          {row.source}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-ink">
                          &ldquo;{row.rawInput}&rdquo;
                          {row.normalizedNote && (
                            <span className="ml-2 font-sans text-ink-muted">
                              (normalized)
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-ink">
                          <span className="font-semibold">
                            {CHOICES[row.playerChoice].label}
                          </span>
                          <span className="mx-1.5 text-ink-muted">vs</span>
                          <span className="font-semibold">
                            {CHOICES[row.computerChoice].label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${outcomeColor}`}
                          >
                            <OutcomeIcon
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {outcomeLabel}
                            <span className="font-normal text-ink-muted">
                              · {row.ruleText}
                            </span>
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-ink-muted">
                          {row.timestamp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : stats.invalidHistory.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            No invalid inputs blocked yet. Try entering something like
            &ldquo;lizard&rdquo; or &ldquo;123&rdquo; in the text field above to
            see the validator reject it.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/50 text-xs font-semibold text-ink-muted">
                  <th className="px-5 py-3">Raw input</th>
                  <th className="px-5 py-3">Issue</th>
                  <th className="px-5 py-3">Reason</th>
                  <th className="px-5 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.invalidHistory.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-canvas/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-ink">
                      {item.rawInput.length === 0
                        ? '(empty)'
                        : `"${item.rawInput}"`}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-scissors">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        {item.errorCode.replace('_', ' ').toLowerCase()}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted">
                      {item.reason}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-ink-muted">
                      {item.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
