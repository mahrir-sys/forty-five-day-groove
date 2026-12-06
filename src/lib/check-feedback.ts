export const SOUND_PROFILES = ['harmonic', 'click', 'zen', 'arcade'] as const;
export type SoundProfile = (typeof SOUND_PROFILES)[number];
export const isSoundProfile = (value: unknown): value is SoundProfile => SOUND_PROFILES.includes(value as SoundProfile);

type Note = { frequency: number; at: number; length: number; wave: OscillatorType; volume: number };
const tone = (frequency: number, at: number, length: number, wave: OscillatorType = 'sine', volume = .035): Note => ({ frequency, at, length, wave, volume });

/** Pure note plans per profile; ordinary checks stay short, the day's last check is a longer reward. */
export function soundPlan(profile: SoundProfile, final: boolean): Note[] {
  switch (profile) {
    case 'click':
      return final
        ? [tone(1400, 0, .05, 'triangle', .05), tone(1800, .09, .05, 'triangle', .05), tone(2400, .18, .09, 'triangle', .05)]
        : [tone(1600, 0, .04, 'triangle', .05)];
    case 'zen':
      return final
        ? [523.25, 783.99, 1046.5, 1567.98].map((f, i) => tone(f, i * .22, 1.6, 'sine', .03))
        : [tone(880, 0, 1.2, 'sine', .03), tone(1760, 0, .8, 'sine', .01)];
    case 'arcade':
      return final
        ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].map((f, i) => tone(f, i * .08, .1, 'square', .02))
        : [tone(987.77, 0, .06, 'square', .02), tone(1318.51, .06, .09, 'square', .02)];
    default:
      return final
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].map((f, i) => tone(f, i * .09, .65))
        : [523.25, 659.25, 783.99].map(f => tone(f, 0, .35));
  }
}

let audio: AudioContext | undefined;
function play(notes: Note[], delay = 0) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const context = audio;
    for (const note of notes) {
      const oscillator = context.createOscillator(); const gain = context.createGain();
      const start = context.currentTime + delay + note.at;
      oscillator.type = note.wave;
      oscillator.frequency.value = note.frequency;
      gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(note.volume, start + .01); gain.gain.exponentialRampToValueAtTime(.0001, start + note.length);
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start(start); oscillator.stop(start + note.length + .05);
    }
  } catch { /* Unsupported or blocked audio must never block a check. */ }
}
export function checkFeedback(sound: boolean, vibration: boolean, final: boolean, profile: SoundProfile = 'harmonic') {
  if (vibration && typeof navigator.vibrate === 'function') navigator.vibrate(final ? [50, 60, 100] : 50);
  if (sound) play(soundPlan(profile, final));
}

/** Period-finish fanfare: two rising calls, then F-G-C chords ending on a long, wide C major. About five seconds. */
export function victoryPlan(): Note[] {
  const call = (notes: number[], at: number, last: number) => notes.map((f, i) => tone(f, at + i * .15, i === notes.length - 1 ? last : .16, 'triangle', .05));
  const chord = (notes: number[], at: number, length: number) => notes.map(f => tone(f, at, length, 'sine', .03));
  return [
    ...call([392, 523.25, 659.25, 783.99], 0, .5),
    ...call([523.25, 659.25, 783.99, 1046.5], 1, .6),
    ...chord([349.23, 440, 523.25, 698.46], 2.1, .45),
    ...chord([392, 493.88, 587.33, 783.99], 2.55, .45),
    ...chord([261.63, 523.25, 659.25, 783.99, 1046.5, 1318.51], 3, 1.9),
  ];
}
/** Big finish for the whole period; starts after the day's own last-check sound. */
export function victoryFeedback(sound: boolean, vibration: boolean) {
  if (vibration && typeof navigator.vibrate === 'function') navigator.vibrate([80, 60, 80, 60, 80, 60, 400]);
  if (sound) play(victoryPlan(), 1.2);
}
/** About four seconds of confetti from both sides of the screen. */
export async function celebrateFinale() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { default: confetti } = await import('canvas-confetti');
  const colors = ['#ff8a2a', '#ffc247', '#ffd700', '#fff3d6', '#ff5e3a'];
  const base = { colors, zIndex: 200, disableForReducedMotion: true };
  void confetti({ ...base, particleCount: 160, spread: 110, startVelocity: 55, origin: { y: .7 } });
  let shots = 0;
  const timer = window.setInterval(() => {
    void confetti({ ...base, particleCount: 45, angle: 60, spread: 70, origin: { x: 0, y: .75 } });
    void confetti({ ...base, particleCount: 45, angle: 120, spread: 70, origin: { x: 1, y: .75 } });
    if (++shots >= 14) window.clearInterval(timer);
  }, 280);
}
export async function celebrate(big = false) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { default: confetti } = await import('canvas-confetti');
  const styles = getComputedStyle(document.documentElement);
  void confetti({ particleCount: big ? 150 : 65, spread: big ? 95 : 65, origin: {y:.65}, colors:['--primary','--primary-glow','--foreground'].map(key => styles.getPropertyValue(key).trim()), disableForReducedMotion:true });
}
