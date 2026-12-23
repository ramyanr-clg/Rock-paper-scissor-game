import { useState } from 'react';
import { CHOICES, type Choice } from '../game/types';

const VALIDATION_RULES = [
  {
    step: '01. Trim & Case Normalization',
    detail:
      'Leading or trailing spaces are removed and uppercase letters are lowercased, so "  PAPER  " cleanly resolves to paper.',
  },
  {
    step: '02. Singular vs. Strict Mode',
    detail:
      'Standard mode accepts both "scissor" and "scissors" and notes the normalization. Strict mode requires the exact word "scissors".',
  },
  {
    step: '03. Strict Allowlist Filtering',
    detail:
      'Empty strings, numbers, punctuation, multi-word phrases, and unrelated words (like "lizard" or "stone") are rejected before a round starts.',
  },
  {
    step: '04. Helpful Typo Detection',
    detail:
      'Close misspellings and synonyms receive an immediate one-click suggestion using edit distance without silently auto-playing.',
  },
];

export function RulesSection() {
  const [active, setActive] = useState<Choice>('rock');
  const activeMeta = CHOICES[active];

  const isEdgeHighlighted = (from: Choice) => active === from;

  return (
    <section
      id="rules"
      aria-labelledby="rules-heading"
      className="scroll-mt-24 border-t border-line pt-12"
    >
      <div className="mb-8 max-w-2xl">
        <h2
          id="rules-heading"
          className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
        >
          How the game &amp; validator work
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
          Select a move in the cycle to inspect what it defeats. Every move—typed
          or clicked—passes through the exact same validation rules before the
          countdown begins.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Interactive Cycle Diagram */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 lg:col-span-5">
          <div className="mx-auto w-full max-w-[300px]">
            <svg
              viewBox="0 0 320 270"
              className="h-auto w-full"
              role="img"
              aria-label="Rock crushes Scissors, Scissors cuts Paper, Paper wraps Rock"
            >
              <defs>
                <marker
                  id="arrow-muted"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#CBC6BA" />
                </marker>
                <marker
                  id="arrow-rock"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#334155" />
                </marker>
                <marker
                  id="arrow-paper"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D97706" />
                </marker>
                <marker
                  id="arrow-scissors"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#DC2626" />
                </marker>
              </defs>

              {/* Rock -> Scissors */}
              <path
                d="M 192 68 Q 228 112 246 164"
                fill="none"
                stroke={isEdgeHighlighted('rock') ? '#334155' : '#E2DFD7'}
                strokeWidth={isEdgeHighlighted('rock') ? 3 : 2}
                markerEnd={
                  isEdgeHighlighted('rock')
                    ? 'url(#arrow-rock)'
                    : 'url(#arrow-muted)'
                }
                className="transition-colors duration-200"
              />
              <text
                x="244"
                y="112"
                fontSize="11"
                fontWeight="600"
                fill={isEdgeHighlighted('rock') ? '#334155' : '#6B675E'}
                textAnchor="middle"
              >
                crushes
              </text>

              {/* Scissors -> Paper */}
              <path
                d="M 218 214 Q 160 232 102 214"
                fill="none"
                stroke={isEdgeHighlighted('scissors') ? '#DC2626' : '#E2DFD7'}
                strokeWidth={isEdgeHighlighted('scissors') ? 3 : 2}
                markerEnd={
                  isEdgeHighlighted('scissors')
                    ? 'url(#arrow-scissors)'
                    : 'url(#arrow-muted)'
                }
                className="transition-colors duration-200"
              />
              <text
                x="160"
                y="246"
                fontSize="11"
                fontWeight="600"
                fill={isEdgeHighlighted('scissors') ? '#DC2626' : '#6B675E'}
                textAnchor="middle"
              >
                cuts
              </text>

              {/* Paper -> Rock */}
              <path
                d="M 74 164 Q 92 112 128 68"
                fill="none"
                stroke={isEdgeHighlighted('paper') ? '#D97706' : '#E2DFD7'}
                strokeWidth={isEdgeHighlighted('paper') ? 3 : 2}
                markerEnd={
                  isEdgeHighlighted('paper')
                    ? 'url(#arrow-paper)'
                    : 'url(#arrow-muted)'
                }
                className="transition-colors duration-200"
              />
              <text
                x="76"
                y="112"
                fontSize="11"
                fontWeight="600"
                fill={isEdgeHighlighted('paper') ? '#B45309' : '#6B675E'}
                textAnchor="middle"
              >
                wraps
              </text>

              {/* Nodes */}
              {(
                [
                  { id: 'rock', cx: 160, cy: 48, label: 'Rock' },
                  { id: 'paper', cx: 64, cy: 202, label: 'Paper' },
                  { id: 'scissors', cx: 256, cy: 202, label: 'Scissors' },
                ] as const
              ).map((node) => {
                const selected = active === node.id;
                const color = CHOICES[node.id].borderActive;
                return (
                  <g
                    key={node.id}
                    onClick={() => setActive(node.id)}
                    onMouseEnter={() => setActive(node.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${node.label} rule`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActive(node.id);
                      }
                    }}
                  >
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={selected ? 38 : 34}
                      fill={selected ? CHOICES[node.id].softBg : '#F5F4F0'}
                      stroke={selected ? color : '#CBC6BA'}
                      strokeWidth={selected ? 2.5 : 1.5}
                      className="transition-all duration-150"
                    />
                    <text
                      x={node.cx}
                      y={node.cy + 5}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill="#18181B"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-4 border-t border-line pt-4 text-center">
            <p className="font-display text-base font-bold text-ink">
              {activeMeta.label} {activeMeta.verb}{' '}
              {CHOICES[activeMeta.beats].label}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Loses to {CHOICES[activeMeta.losesTo].label} · Ties with{' '}
              {activeMeta.label}
            </p>
          </div>
        </div>

        {/* Input Validation Rules List */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {VALIDATION_RULES.map((rule) => (
              <div key={rule.step}>
                <h3 className="font-display text-sm font-bold text-ink">
                  {rule.step}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {rule.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-ink-muted">
            <span>
              Valid tokens:{' '}
              <code className="font-mono font-medium text-ink">rock</code>,{' '}
              <code className="font-mono font-medium text-ink">paper</code>,{' '}
              <code className="font-mono font-medium text-ink">scissors</code>
            </span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <span>
              Invalid examples:{' '}
              <code className="font-mono text-scissors">lizard</code>,{' '}
              <code className="font-mono text-scissors">123</code>,{' '}
              <code className="font-mono text-scissors">&quot;&quot;</code>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
