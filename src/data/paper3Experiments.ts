/**
 * Question 1: the current I in a circuit for six resistors R. The suggested relationship is 1/I = aR + b.
 * Every current is to 0.1 mA, because raw readings must all have the same precision.
 */
export const CURRENT_READINGS = [
  { R: 10, mA: '165.2' },
  { R: 15, mA: '127.2' },
  { R: 22, mA: '98.7' },
  { R: 33, mA: '71.6' },
  { R: 47, mA: '54.0' },
  { R: 68, mA: '38.6' },
];

/** 1/I in A⁻¹, unrounded. */
export const reciprocal = (mA: string) => 1000 / Number(mA);

/** Least-squares line through the readings: the line a careful student would draw by eye. */
export const BEST_FIT = (() => {
  const points = CURRENT_READINGS.map(({ R, mA }) => ({ x: R, y: reciprocal(mA) }));
  const meanX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  const gradient =
    points.reduce((sum, p) => sum + (p.x - meanX) * (p.y - meanY), 0) /
    points.reduce((sum, p) => sum + (p.x - meanX) ** 2, 0);
  return { gradient, intercept: meanY - gradient * meanX };
})();

/** Significant figures in a number as typed: 6.06 has 3, 0.0140 has 3. */
export const significantFigures = (typed: string) =>
  typed.replace(/e.*$/i, '').replace(/[^\d.]/g, '').replace('.', '').replace(/^0+/, '').length;

/** Right when the typed value is the exact one rounded correctly, to as many figures as the raw reading or one more. */
export function checkReciprocal(typed: string, mA: string): 'right' | 'figures' | 'rounding' | 'value' {
  const text = typed.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(text)) return 'value';
  const places = text.split('.')[1]?.length ?? 0;
  const error = Math.abs(Number(text) - reciprocal(mA));
  if (error > 0.5 * 10 ** -places + 1e-9) return error < 0.01 * reciprocal(mA) ? 'rounding' : 'value';
  const extra = significantFigures(text) - significantFigures(mA);
  return extra === 0 || extra === 1 ? 'right' : 'figures';
}

/** Question 2: a ball dropped from height H rebounds to height h. The suggested relationship is h = kH. */
export const BOUNCES = [
  { H: 80.0, h: [52, 55, 52] },
  { H: 40.0, h: [29, 28, 30] },
].map(({ H, h }) => {
  const mean = h.reduce((sum, x) => sum + x, 0) / h.length;
  const halfRange = (Math.max(...h) - Math.min(...h)) / 2;
  return { H, h, mean, halfRange, percent: (halfRange / mean) * 100, k: mean / H };
});

export const K_DIFFERENCE = (Math.abs(BOUNCES[0].k - BOUNCES[1].k) / Math.min(BOUNCES[0].k, BOUNCES[1].k)) * 100;

export interface Statement {
  text: string;
  earns: boolean;
  reason: string;
}

export const LIMITATIONS: Statement[] = [
  {
    text: 'Two sets of readings are not enough to draw a valid conclusion.',
    earns: true,
    reason: 'Mark schemes usually credit this. “Two readings are not enough” without “to draw a conclusion” is too vague.',
  },
  {
    text: 'There was human error in the experiment.',
    earns: false,
    reason: 'Too vague. Name the quantity that is hard to measure and say why.',
  },
  {
    text: 'It is difficult to judge the rebound height h, because the ball is at its highest point for only a short time.',
    earns: true,
    reason: 'Names the quantity and gives the reason.',
  },
  {
    text: 'The metre rule was not accurate enough.',
    earns: false,
    reason: 'A millimetre scale is fine for heights of this size. The difficulty is in judging where the ball is.',
  },
  {
    text: 'There is parallax error in h, because the ball is some distance in front of the rule.',
    earns: true,
    reason: 'Parallax must be linked to a quantity and a cause, as it is here.',
  },
  {
    text: 'The ball does not rebound vertically, so it moves away from the rule.',
    earns: true,
    reason: 'A difficulty that belongs to this experiment.',
  },
  {
    text: 'I did not repeat the readings.',
    earns: false,
    reason: 'Repeating was part of the method, and you should have done it. Mark schemes do not credit it as a limitation.',
  },
  {
    text: 'It is difficult to release the ball without applying a force to it.',
    earns: true,
    reason: 'A push from the fingers changes the speed at which the ball lands.',
  },
];

export const IMPROVEMENTS: Statement[] = [
  {
    text: 'Take readings for more values of H and plot a graph of h against H.',
    earns: true,
    reason: 'More values and a graph answer the problem of having only two sets. “Repeat readings” does not.',
  },
  {
    text: 'Use a computer to take the measurements.',
    earns: false,
    reason: 'Say which sensor, where it goes and what it measures.',
  },
  {
    text: 'Record a video of the bounce with the rule in view, and play it back frame by frame.',
    earns: true,
    reason: 'Says what to record and how to get the reading from it. “Use a camera” alone is not enough.',
  },
  {
    text: 'Be more careful when reading the rule.',
    earns: false,
    reason: 'Care is expected already. An improvement needs a change of apparatus or method.',
  },
  {
    text: 'Rest the ball on a hinged flap at height H, and let the flap drop away to release the ball.',
    earns: true,
    reason: 'A described mechanism that avoids a push from the fingers.',
  },
  {
    text: 'Use a longer rule.',
    earns: false,
    reason: 'It does not deal with any of the difficulties in this experiment.',
  },
  {
    text: 'Place a motion sensor above the ball, connected to a data logger, to record its distance during the bounce.',
    earns: true,
    reason: 'Names the sensor, its position and the quantity.',
  },
  {
    text: 'Clamp the rule close to the path of the ball. After a trial bounce, read it with your eye level with the top of the rebound.',
    earns: true,
    reason: 'Says how the parallax error is reduced. “Avoid parallax error” alone does not.',
  },
];
