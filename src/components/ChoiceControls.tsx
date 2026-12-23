import { type FormEvent, useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  CHOICE_LIST,
  CHOICES,
  type Choice,
  type ValidationMode,
  type ValidationResult,
} from '../game/types';
import { validateChoice } from '../game/validator';
import { ChoiceArtwork } from './ChoiceArtwork';

interface ChoiceControlsProps {
  disabled: boolean;
  isMatchOver: boolean;
  inputValue: string;
  onInputChange: (val: string) => void;
  onSubmitInput: (raw: string) => void;
  onPickCard: (choice: Choice) => void;
  lastError: ValidationResult | null;
  lastAcceptedNote: string | null;
  shakeKey: number;
  validationMode: ValidationMode;
  onValidationModeChange: (mode: ValidationMode) => void;
  selectedChoice: Choice | null;
}

const TEST_SAMPLES = [
  { label: '"  PAPER  "', value: '  PAPER  ' },
  { label: '"scissor"', value: 'scissor' },
  { label: '"lizard"', value: 'lizard' },
  { label: '"123"', value: '123' },
  { label: '"rock!"', value: 'rock!' },
];

export function ChoiceControls({
  disabled,
  isMatchOver,
  inputValue,
  onInputChange,
  onSubmitInput,
  onPickCard,
  lastError,
  lastAcceptedNote,
  shakeKey,
  validationMode,
  onValidationModeChange,
  selectedChoice,
}: ChoiceControlsProps) {
  const livePreview = useMemo(() => {
    if (inputValue.trim().length === 0) return null;
    return validateChoice(inputValue, validationMode);
  }, [inputValue, validationMode]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled || isMatchOver) return;
    onSubmitInput(inputValue);
  };

  const controlsLocked = disabled || isMatchOver;

  const hasVisibleError = lastError !== null && !lastError.valid;

  return (
    <section
      aria-label="Choose your move"
      className="flex flex-col gap-6"
    >
      {/* Validated Text Input Panel */}
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <label
              htmlFor="choice-input"
              className="font-display text-base font-bold text-ink"
            >
              Type your move
            </label>
            <p className="text-xs text-ink-muted">
              Validated against allowed choices before each round begins
            </p>
          </div>

          <div
            className="flex items-center gap-1 rounded-lg bg-surface-muted p-1"
            role="group"
            aria-label="Validation strictness"
          >
            <button
              type="button"
              onClick={() => onValidationModeChange('standard')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt ${
                validationMode === 'standard'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Standard
            </button>
            <button
              type="button"
              onClick={() => onValidationModeChange('strict')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cobalt ${
                validationMode === 'strict'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Strict
            </button>
          </div>
        </div>

        <form
          onSubmit={handleFormSubmit}
          noValidate
          key={shakeKey}
          className={`flex flex-col gap-3 sm:flex-row ${
            hasVisibleError ? 'animate-rps-invalid' : ''
          }`}
        >
          <div className="relative flex-1">
            <input
              id="choice-input"
              type="text"
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              disabled={controlsLocked}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={hasVisibleError}
              aria-describedby="choice-validation-feedback"
              placeholder={
                isMatchOver
                  ? 'Start a new match to play again'
                  : validationMode === 'strict'
                  ? 'Enter rock, paper, or scissors'
                  : 'Enter rock, paper, scissor, or scissors'
              }
              className={`h-12 w-full rounded-xl border bg-canvas/55 px-4 font-mono text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:bg-surface focus:outline-2 focus:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasVisibleError
                  ? 'border-scissors focus:outline-scissors/40'
                  : livePreview?.valid
                  ? 'border-win focus:outline-win/35'
                  : 'border-line-strong focus:border-cobalt focus:outline-cobalt/25'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={controlsLocked}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-cobalt px-6 text-sm font-semibold text-white hover:bg-cobalt-dark active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            Throw Move
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Validation feedback message line */}
        <div
          id="choice-validation-feedback"
          aria-live="polite"
          className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs"
        >
          {hasVisibleError && lastError ? (
            <div className="flex flex-wrap items-center gap-2 font-medium text-scissors">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lastError.errorMessage}</span>
              {lastError.suggestion && (
                <button
                  type="button"
                  onClick={() => {
                    if (controlsLocked || !lastError.suggestion) return;
                    onInputChange(lastError.suggestion);
                    onSubmitInput(lastError.suggestion);
                  }}
                  className="font-semibold text-cobalt underline underline-offset-2 hover:text-cobalt-dark cursor-pointer whitespace-nowrap shrink-0"
                >
                  Use &ldquo;{lastError.suggestion}&rdquo;
                </button>
              )}
            </div>
          ) : livePreview?.valid && livePreview.normalized ? (
            <div className="flex items-center gap-1.5 font-medium text-win">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {livePreview.note
                  ? `Valid · ${livePreview.note}`
                  : `Valid choice · Ready to throw ${CHOICES[livePreview.normalized].label}`}
              </span>
            </div>
          ) : livePreview && !livePreview.valid ? (
            <div className="flex items-center gap-1.5 font-medium text-ink-muted">
              <Info className="h-4 w-4 shrink-0 text-paper" aria-hidden="true" />
              <span>{livePreview.errorMessage}</span>
            </div>
          ) : lastAcceptedNote ? (
            <div className="flex items-center gap-1.5 font-medium text-win">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lastAcceptedNote}</span>
            </div>
          ) : (
            <span className="text-ink-muted">
              {validationMode === 'strict'
                ? 'Strict mode accepts exact words only: rock, paper, or scissors (trimmed, case-insensitive).'
                : 'Standard mode accepts rock, paper, scissors, or singular scissor (trimmed, case-insensitive).'}
            </span>
          )}
        </div>

        {/* Quiet test validation shortcuts */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-3 text-xs text-ink-muted">
          <span className="font-medium">Test input:</span>
          {TEST_SAMPLES.map((sample) => (
            <button
              key={sample.value}
              type="button"
              disabled={controlsLocked}
              onClick={() => {
                onInputChange(sample.value);
                onSubmitInput(sample.value);
              }}
              className="font-mono text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Three tactile hand cards */}
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <span className="font-display text-base font-bold text-ink">
            Or pick a card
          </span>
          <span className="text-xs text-ink-muted">
            Press R, P, or S on your keyboard
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CHOICE_LIST.map((id) => {
            const meta = CHOICES[id];
            const isSelected = selectedChoice === id;
            return (
              <button
                key={id}
                type="button"
                disabled={controlsLocked}
                onClick={() => onPickCard(id)}
                className={`group relative flex flex-col items-center rounded-2xl border bg-surface px-5 py-5 text-center transition-[transform,border-color,background-color] duration-150 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  isSelected
                    ? 'border-line-strong -translate-y-0.5'
                    : 'border-line hover:-translate-y-1 hover:border-line-strong'
                }`}
                style={
                  isSelected
                    ? { borderColor: meta.borderActive }
                    : undefined
                }
              >
                <div className="mb-3 flex h-28 w-28 items-center justify-center transition-transform duration-150 group-hover:scale-105 sm:h-32 sm:w-32">
                  <ChoiceArtwork choice={id} className="h-full w-full" />
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-extrabold text-ink">
                    {meta.label}
                  </span>
                  <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                    {meta.keyHint}
                  </kbd>
                </div>

                <span className="mt-1 text-xs text-ink-muted">
                  Beats {CHOICES[meta.beats].label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
