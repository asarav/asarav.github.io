// One month-name table: the long form feeds the build-date label, the short
// form feeds the "Mon Year" labels in page data, so the two can never drift.
const MONTHS = [
  ['January', 'Jan'],
  ['February', 'Feb'],
  ['March', 'Mar'],
  ['April', 'Apr'],
  ['May', 'May'],
  ['June', 'Jun'],
  ['July', 'Jul'],
  ['August', 'Aug'],
  ['September', 'Sep'],
  ['October', 'Oct'],
  ['November', 'Nov'],
  ['December', 'Dec']
] as const;

/** The build date, in the format the blueprint page printed for `site.time`. */
export function buildDateLabel(now = new Date()): string {
  return `${MONTHS[now.getMonth()][0]} ${now.getDate()}, ${now.getFullYear()}`;
}

/** jekyll's `date: '%b %Y'` for an ISO date string. */
export function shortMonthYear(iso: string): string {
  const [year, month] = iso.split('-');
  return `${MONTHS[Number(month) - 1][1]} ${year}`;
}

/**
 * The year a status-log date is filed under: the four-digit year it ends
 * with. `Dec 21, 2025` and `Dec 2025` both give `2025`; anything else keeps
 * its own text so grouping can never depend on an undefined value.
 */
export function logYear(date: string): string {
  return /(?:^|, )(\d{4})$/.exec(date.trim())?.[1] ?? date.trim();
}

/** jekyll's default slugify, used for the status log entry anchors. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * The subset of kramdown's `markdownify` the site relies on: folded data
 * strings become one paragraph and straight apostrophes become typographic
 * ones, with inline HTML passed through. Verified against the Jekyll output.
 */
export function markdownify(text: string): string {
  const paragraphs = text
    .trim()
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/'/g, '\u2019')
    )
    .filter(Boolean)
    .map((block) => `<p>${block}</p>`);
  return paragraphs.join('\n');
}
