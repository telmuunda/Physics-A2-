/**
 * Sets plain-text maths from the question data the way print does: true minus
 * signs that stay with their term, and proper arrows. For display only. The
 * marker compares answers with the original strings.
 */
export const typeset = (text: string): string =>
  text
    .replace(/\s*=>\s*/g, '  ⇒  ')
    .replace(/->/g, '→')
    .replace(/= - (?=\S)/g, '= -')
    .replace(/(^|[\s(=[/×])-(?=[^\s-])/gm, '$1−\u2060')
    .replace(/ - /g, ' − ')
    .replace(/= (?=−)/g, '=\u00a0');
