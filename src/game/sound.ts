let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCountdownTick(step: number) {
  const pitches = [220, 260, 310];
  const freq = pitches[Math.min(step, pitches.length - 1)];
  playTone(freq, 0.09, 'triangle', 0.075, 0, freq * 0.72);
}

export function playWinChime() {
  playTone(523.25, 0.14, 'triangle', 0.085, 0);
  playTone(659.25, 0.16, 'triangle', 0.08, 0.07);
  playTone(783.99, 0.28, 'sine', 0.085, 0.14);
}

export function playLossTone() {
  playTone(280, 0.16, 'triangle', 0.07, 0, 210);
  playTone(210, 0.28, 'sine', 0.06, 0.11, 165);
}

export function playTieTone() {
  playTone(392, 0.1, 'sine', 0.065, 0);
  playTone(392, 0.12, 'sine', 0.055, 0.1);
}

export function playInvalidBuzz() {
  playTone(175, 0.1, 'sawtooth', 0.04, 0, 145);
  playTone(145, 0.14, 'sawtooth', 0.035, 0.09, 120);
}

export function playMatchVictoryFanfare() {
  playTone(523.25, 0.14, 'triangle', 0.09, 0);
  playTone(659.25, 0.14, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.18, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.42, 'sine', 0.095, 0.28);
}
