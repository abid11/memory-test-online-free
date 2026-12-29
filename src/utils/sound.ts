let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.03);
}

// Gentle pentatonic notes for sequence grid tiles
const TILE_FREQUENCIES = [
  261.63, 293.66, 329.63, 392.0,
  440.0, 523.25, 587.33, 659.25,
  783.99, 880.0, 987.77, 1046.5,
  349.23, 493.88, 698.46, 739.99,
];

export const soundFx = {
  tile(index: number, enabled: boolean) {
    if (!enabled) return;
    const freq = TILE_FREQUENCIES[index % TILE_FREQUENCIES.length];
    playTone(freq, 170, 'sine', 0.075);
  },
  correct(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 110, 'triangle', 0.065, 0);
    playTone(659.25, 160, 'triangle', 0.07, 0.07);
  },
  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(210, 140, 'sawtooth', 0.04, 0);
    playTone(170, 200, 'sawtooth', 0.035, 0.08);
  },
  flip(enabled: boolean) {
    if (!enabled) return;
    playTone(420, 60, 'sine', 0.035);
  },
  levelUp(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 110, 'triangle', 0.06, 0);
    playTone(554.37, 110, 'triangle', 0.06, 0.08);
    playTone(659.25, 220, 'triangle', 0.075, 0.16);
  },
  gameOver(enabled: boolean) {
    if (!enabled) return;
    playTone(329.63, 160, 'sine', 0.05, 0);
    playTone(261.63, 240, 'sine', 0.045, 0.13);
  },
};
