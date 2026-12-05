export const rooms = ['Kitchen', 'Study', 'Hall', 'Bathroom'];
export const clues = [
  {
    text: 'A rising whistle climbs steadily in pitch.',
    tones: [[0, 420, 1350, 0.8]],
  },
  {
    text: 'Two clear tones descend, followed by a pause.',
    tones: [
      [0, 820, 820, 0.3],
      [0.4, 610, 610, 0.5],
    ],
  },
  {
    text: 'Three hollow drops fall at uneven intervals.',
    tones: [
      [0, 920, 290, 0.14],
      [0.31, 850, 250, 0.15],
      [0.8, 910, 260, 0.14],
    ],
  },
];
export async function playClue(ctx: AudioContext, puzzle: number) {
  await ctx.resume();
  const start = ctx.currentTime;
  for (const [delay, hz, end, duration] of clues[puzzle].tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = start + delay;
    osc.frequency.setValueAtTime(hz, at);
    osc.frequency.exponentialRampToValueAtTime(end, at + duration);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.16, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration);
  }
}
