/**
 * Runtime guard for text arriving from external sources (Google Sheets,
 * GitHub, local ledgers). Strips UTF-8 mojibake artifacts that may have
 * been introduced by Windows-1252/UTF-8 mismatches upstream, without
 * touching legitimate Unicode (Devanagari, accents, em dashes).
 *
 * Patterns are written as Unicode escapes on purpose: this file must not
 * itself contain mojibake characters.
 */
const REPLACEMENTS: Array<[RegExp, string]> = [
  // U+00E2 U+20AC U+201D -> em dash, U+00E2 U+20AC U+201C -> en dash
  [/\u00e2\u20ac\u201d/g, '\u2014'],
  [/\u00e2\u20ac\u201c/g, '\u2013'],
  // U+00E2 U+2020 U+2014 -> arrow up-right
  [/\u00e2\u2020\u2014/g, '\u2197'],
  // U+00E2 U+20AC U+00A2 -> bullet
  [/\u00e2\u20ac\u00a2/g, '\u2022'],
  // curly quotes
  [/\u00e2\u20ac\u02dc|\u00e2\u20ac\u2122/g, "'"],
  [/\u00e2\u20ac\u0153|\u00e2\u20ac\u009d/g, '"'],
  // multiplication / division / middle dot
  [/\u00c3\u2014/g, '\u00d7'],
  [/\u00c3\u00b7/g, '\u00f7'],
  [/\u00c2\u00b7/g, '\u00b7'],
  [/\u00c2/g, ''],
  // replacement char artifacts
  [/\uFFFD\?"/g, '\u2014'],
  [/\uFFFD/g, ''],
  // duplicated arrows
  [/\u2197\u2197+/g, '\u2197'],
];

export function cleanText(value: string | null | undefined): string {
  if (!value) return '';
  let out = value;
  for (const [re, rep] of REPLACEMENTS) out = out.replace(re, rep);
  return out.replace(/\s+/g, ' ').trim();
}
