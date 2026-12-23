import { useState } from 'react';
import { Hand, Scissors, CircleDot } from 'lucide-react';
import { CHOICES, type Choice } from '../game/types';

interface ChoiceArtworkProps {
  choice: Choice;
  className?: string;
}

export function ChoiceArtwork({ choice, className = '' }: ChoiceArtworkProps) {
  const [failed, setFailed] = useState(false);
  const meta = CHOICES[choice];

  if (failed) {
    const FallbackIcon =
      choice === 'rock' ? CircleDot : choice === 'paper' ? Hand : Scissors;
    return (
      <div
        className={`flex items-center justify-center rounded-2xl ${className}`}
        style={{ backgroundColor: meta.softBg, color: meta.accent }}
        role="img"
        aria-label={meta.alt}
      >
        <FallbackIcon className="h-12 w-12" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <img
      src={meta.image}
      alt={meta.alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`select-none object-contain rps-print pointer-events-none ${className}`}
      draggable={false}
    />
  );
}
