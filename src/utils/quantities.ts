/** Reads numbers with their units out of a typed answer, such as "v = 5.03 x 10^3 m/s". */

export interface Unit {
  /** Powers of the base units, for example "kg:1 m:-1 s:-2". Two units with the same base can be compared. */
  base: string;
  /** Size of one of this unit in base units. */
  scale: number;
}

export interface Quantity {
  value: number;
  /** The unit as it was typed after the number, or an empty string. */
  written: string;
  /** What the typed unit can mean. "ms-1" can be metres per second or "per millisecond". */
  units: Unit[];
}

type Powers = Record<string, number>;

/** For use inside a character class. */
const MINUS = '⁻−–\\-';
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const plainDigits = (text: string) =>
  text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(SUPERSCRIPTS.indexOf(c))).replace(/[⁻−–]/g, '-').replace(/⁺/g, '+');

/**
 * Units the course uses, in base units. eV, u, days and years are bases of their own: a question that asks
 * for days wants days, so seconds do not count as the same unit.
 */
const SYMBOLS: Record<string, Powers> = {
  m: { m: 1 },
  g: { kg: 1 },
  s: { s: 1 },
  A: { A: 1 },
  K: { K: 1 },
  mol: { mol: 1 },
  rad: {},
  Hz: { s: -1 },
  Bq: { s: -1 },
  N: { kg: 1, m: 1, s: -2 },
  Pa: { kg: 1, m: -1, s: -2 },
  J: { kg: 1, m: 2, s: -2 },
  W: { kg: 1, m: 2, s: -3 },
  C: { A: 1, s: 1 },
  V: { kg: 1, m: 2, s: -3, A: -1 },
  F: { kg: -1, m: -2, s: 4, A: 2 },
  'Ω': { kg: 1, m: 2, s: -3, A: -2 },
  T: { kg: 1, s: -2, A: -1 },
  Wb: { kg: 1, m: 2, s: -2, A: -1 },
  eV: { eV: 1 },
  u: { u: 1 },
  '°C': { '°C': 1 },
  min: { min: 1 },
  h: { h: 1 },
  day: { day: 1 },
  year: { year: 1 },
  nuclei: { nuclei: 1 },
};
const TAKES_NO_PREFIX = new Set(['rad', 'u', '°C', 'min', 'h', 'day', 'year', 'nuclei', 'mol']);
const PREFIXES: Record<string, number> = { f: 1e-15, p: 1e-12, n: 1e-9, 'μ': 1e-6, u: 1e-6, m: 1e-3, c: 1e-2, k: 1e3, M: 1e6, G: 1e9, T: 1e12 };

/** Unit names written out, and lower-case spellings that would otherwise be read as something else. */
const WORDS: [RegExp, string][] = [
  [/(metre|meter)s?/, 'm'],
  [/(second|sec)s?/, 's'],
  [/(kilogram|kilogramme)s?/, 'kg'],
  [/joules?/, 'J'],
  [/newtons?/, 'N'],
  [/volts?/, 'V'],
  [/watts?/, 'W'],
  [/coulombs?/, 'C'],
  [/teslas?/, 'T'],
  [/farads?/, 'F'],
  [/microfarads?/, 'μF'],
  [/pascals?/, 'Pa'],
  [/kelvins?/, 'K'],
  [/hertz/, 'Hz'],
  [/becquerels?/, 'Bq'],
  [/ohms?/, 'Ω'],
  [/moles?/, 'mol'],
  [/mins?|minutes?/, 'min'],
  [/hrs?|hours?/, 'h'],
  [/days?/, 'day'],
  [/years?|yrs?/, 'year'],
  [/nucle(us|i)/, 'nuclei'],
  [/mev/, 'MeV'],
];

interface UnitSymbol {
  powers: Powers;
  scale: number;
}

/** Multiplies a unit by a symbol raised to a power. */
function times(unit: UnitSymbol, symbol: UnitSymbol, power: number): UnitSymbol {
  const powers = { ...unit.powers };
  for (const [name, n] of Object.entries(symbol.powers)) powers[name] = (powers[name] ?? 0) + n * power;
  return { scale: unit.scale * symbol.scale ** power, powers };
}

/** One symbol with an optional prefix, such as "kg" or "μF". */
function readSymbol(text: string): UnitSymbol[] {
  const found: UnitSymbol[] = [];
  const size = (name: string) => (name === 'g' ? 1e-3 : 1);
  if (Object.hasOwn(SYMBOLS, text)) found.push({ powers: SYMBOLS[text], scale: size(text) });
  const name = text.slice(1);
  if (Object.hasOwn(PREFIXES, text[0]) && Object.hasOwn(SYMBOLS, name) && !TAKES_NO_PREFIX.has(name)) {
    found.push({ powers: SYMBOLS[name], scale: PREFIXES[text[0]] * size(name) });
  }
  return found;
}

/** Every way to split a run of letters into symbols: "ms" is a millisecond, or a metre times a second. */
function splitRun(run: string): UnitSymbol[][] {
  if (!run) return [[]];
  const ways: UnitSymbol[][] = [];
  for (let length = 1; length <= Math.min(run.length, 6); length++) {
    const symbols = readSymbol(run.slice(0, length));
    if (symbols.length === 0) continue;
    for (const rest of splitRun(run.slice(length))) for (const symbol of symbols) ways.push([symbol, ...rest]);
  }
  return ways;
}

function readRun(run: string): UnitSymbol[][] {
  const word = WORDS.find(([pattern]) => new RegExp(`^(?:${pattern.source})$`, 'i').test(run) && run !== 'meV');
  if (word) return splitRun(word[1]);
  const ways = run.length <= 8 ? splitRun(run) : [];
  if (ways.length > 0) return ways;
  // "5.45 v" and "17 hz" are clear enough. "a" is far more often the word than the ampere.
  const lower = run.toLowerCase();
  const loose = lower === 'a' ? undefined : Object.keys(SYMBOLS).find((name) => name.toLowerCase() === lower);
  return loose ? splitRun(loose) : [];
}

const RUN = new RegExp(
  // what joins it to the last one
  `^(\\s*(?:/|\\bper\\b)\\s*\\(?|[ \\t]*[·⋅.*×][ \\t]*|[ \\t]*)` +
    // the letters
    `([A-Za-zμΩ°]+)` +
    // the power: ⁻¹, ^-1, ^(-1), -1, 2, squared
    `(?:\\s?(squared|cubed)\\b|\\s?\\^\\s?[({]?\\s?([${MINUS}+]?\\d)\\s?[)}]?|([${MINUS}⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[${MINUS}]?\\d(?![\\d.])))?`,
  'i'
);

/** Reads the unit at the start of the text. Stops at the first thing that is not one. */
export function readUnit(text: string): { written: string; units: Unit[]; length: number } {
  const start = text.match(/^\s*[([]?\s*/)![0].length;
  const rest = text.slice(start);
  if (rest[0] === '%') return { written: '%', units: [{ base: '', scale: 0.01 }], length: start + 1 };
  let ways: UnitSymbol[] = [{ scale: 1, powers: {} }];
  let end = 0;
  let under = false;

  for (;;) {
    const match = rest.slice(end).match(RUN);
    if (!match) break;
    const [whole, join, letters, word, caret, plain] = match;
    const divides = /\/|per/i.test(join);
    // "s A = 3": the letter belongs to the next equation
    if (/^\s*[=≈:]/.test(rest.slice(end + whole.length))) break;
    const symbols = readRun(letters);
    if (symbols.length === 0) break;

    const bracketed = divides && join.includes('(');
    const sign = divides || under ? -1 : 1;
    if (bracketed) under = true;
    const typed = word ? (/squared/i.test(word) ? 2 : 3) : Number(plainDigits(caret ?? plain ?? '1'));
    ways = ways.flatMap((way) =>
      symbols.map((run) =>
        run.reduce((so, symbol, i) => times(so, symbol, sign * (i === run.length - 1 ? typed : 1)), way)
      )
    );
    end += whole.length;
    if (under && rest[end] === ')') {
      under = false;
      end++;
    }
  }

  if (end === 0) return { written: '', units: [], length: 0 };
  const units = ways.map(({ powers: { '°C': celsius = 0, ...powers }, scale }) => {
    // In J kg⁻¹ °C⁻¹ the degree is a temperature change, the same size as a kelvin
    const alone = Object.values(powers).every((power) => power === 0);
    if (alone) powers['°C'] = celsius;
    else powers.K = (powers.K ?? 0) + celsius;
    const base = Object.entries(powers)
      .filter(([, power]) => power !== 0)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([name, power]) => `${name}:${power}`)
      .join(' ');
    return { base, scale };
  });
  return { written: rest.slice(0, end).trim(), units, length: start + end };
}

/** Writes every number the same way: 5.03 × 10³, 5.03 x 10^3, 5.03*10^(3) and 5,030 become 5.03e3 or 5030. */
function plainNumbers(text: string): string {
  return (
    text
      // 5,030 is one number
      .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
      // A typeset minus sign in front of a number, but not a dash between two numbers
      .replace(/(^|[\s=(≈])[−–](?=[\d.])/g, '$1-')
      .replace(/(\d)e([−–])(?=\d)/gi, '$1e-')
      // × 10³
      .replace(/(\d)\s*[x×✕*·⋅]\s*10\s?([⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/gi, (_, digit: string, power: string) => `${digit}e${plainDigits(power)}`)
      // × 10^3, × 10^(-3), × 10**3
      .replace(
        /(\d)\s*[x×✕*·⋅]\s*10\s*(?:\^|\*\*)\s*[({]?\s*([-+−–]?)\s*(\d+)\s*[)}]?/gi,
        (_, digit: string, sign: string, power: string) => `${digit}e${plainDigits(sign)}${power}`
      )
      // × 10-3, where the superscript was lost in typing or pasting
      .replace(/(\d)\s*[x×✕*·⋅]\s*10[-−–](\d+)/gi, '$1e-$2')
  );
}

/** Spellings of one symbol brought together before units are read. */
const plainSymbols = (text: string) =>
  text
    // The mark codes in a copied mark scheme are not amperes or coulombs
    .replace(/\[[ABCM]\d\]/g, ' ')
    .replace(/\b(cubic|square) (?:met(?:re|er)s?|m)\b/gi, (_, kind: string) => (/cubic/i.test(kind) ? 'm^3' : 'm^2'))
    .replace(/µ/g, 'μ')
    .replace(/Ω/g, 'Ω')
    .replace(/℃|(?:°|º|\bo|\bdeg(?:rees?)?)\s?(?:C\b|celsius)/gi, '°C');

const NUMBER = /[-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?/g;

/** Every number in the answer, each with the unit typed straight after it. */
export function readQuantities(text: string): Quantity[] {
  const plain = plainSymbols(plainNumbers(text));
  const quantities: Quantity[] = [];
  let unitEnd = 0;
  for (const match of plain.matchAll(NUMBER)) {
    // The -1 in "m s-1" is a power, not a number of its own
    if (match.index < unitEnd) continue;
    const start = match.index + match[0].length;
    const { written, units, length } = readUnit(plain.slice(start));
    if (length > 0) unitEnd = start + length;
    quantities.push({ value: Number(match[0]), written, units });
  }
  return quantities;
}

/** Units that stand apart from any number, as in "v / m s⁻¹ = 5030" or "speed in m/s: 5030". */
export function readLooseUnits(text: string): Unit[] {
  const plain = plainSymbols(plainNumbers(text));
  return [...plain.matchAll(/(?:\/|\bin\b|[([])\s*(?=[A-Za-zμΩ°])/gi)].flatMap(
    (match) => readUnit(plain.slice(match.index + match[0].length).replace(/\s*[=:]/, ' ;')).units
  );
}
