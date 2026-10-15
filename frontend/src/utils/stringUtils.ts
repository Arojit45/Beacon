/**
 * stringUtils.ts
 *
 * The backend serialises strings with literal escape sequences
 * (e.g. the two-char sequence backslash+n instead of a real newline,
 *  backslash+t instead of a real tab, etc.).
 *
 * ALL API string fields must be passed through `normaliseApiString` before
 * being stored in state or rendered in the UI.
 * Apply it once at the API boundary so every consumer gets clean data.
 */

/**
 * Convert literal escape sequences sent by the backend into real characters.
 *   "\\n"  →  real newline  (\n)
 *   "\\t"  →  real tab      (\t)
 *   "\\r"  →  real CR       (\r)  (strip Windows line endings later if needed)
 */
export function normaliseApiString(s: string): string {
  if (!s || typeof s !== 'string') return s ?? '';
  return s
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\r/g, '\r');
}

/**
 * Apply normaliseApiString to every string value in an array.
 */
export function normaliseApiStringArray(arr: string[]): string[] {
  if (!Array.isArray(arr)) return arr ?? [];
  return arr.map(normaliseApiString);
}
