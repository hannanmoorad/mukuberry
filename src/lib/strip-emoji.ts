/**
 * strip-emoji — shared helper.
 *
 * Hannan wants ZERO emojis anywhere on Mukuberry. Text that comes from the
 * database (site settings, product names/descriptions, updates, order
 * notes) may still contain an emoji an admin typed earlier (e.g. the live
 * DB still holds a sparkle at the start of the note setting), so
 * every render path runs user/admin text through stripEmoji().
 *
 * The regex covers the pictograph / dingbat / symbol blocks that render
 * as emoji (U+1F000–U+1FFFF, U+2600–U+27BF, U+2B00–U+2BFF) plus the
 * variation selector (U+FE0F) and zero-width joiner (U+200D). Plain
 * punctuation (©, ·, –, …, ×, −, arrows) is NOT stripped — those are
 * ordinary text glyphs, not emoji.
 */
const EMOJI_RE =
  /[\u{1F000}-\u{1FFFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]/gu;

export function stripEmoji(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .replace(EMOJI_RE, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
