
/**
 * Pick the live mock to show in a banner.
 *
 * @param {Array} live      live candidates, each with an `endsAt`
 *                          Date (already filtered to open-now).
 * @param {Function} [getConfig] optional accessor returning the
 *                          mock's config object for an item -
 *                          defaults to `item.config` (Dashboard
 *                          shape); MockTests passes
 *                          `(x) => x.test?.config`.
 * @returns the winning item, or null when the list is empty.
 */
export function pickLiveMock(live, getConfig) {
  if (!Array.isArray(live) || live.length === 0) return null;
  const cfg = getConfig || ((item) => item && item.config);
  const byEnd = [...live].sort((a, b) => a.endsAt - b.endsAt);
  const featured = byEnd.filter((item) => cfg(item)?.featured === true);
  return featured[0] || byEnd[0];
}

export function pickAutoLiveMock(live, opts = {}) {
  if (!Array.isArray(live) || live.length === 0) return null;
  const cfg = opts.getConfig || ((item) => item && item.config);
  const start = opts.getStart || ((item) => item && item.startsAt);
  const seq = opts.getSeq || ((item) => (item && item.seq) || 0);
  const id = opts.getId || ((item) => (item && item.id) || 0);
  const canOpen = opts.canOpen || (() => true);
  const attempted = opts.attempted || (() => false);
  const isPyq = opts.isPyq || (() => false);
  const t = (d) => (d instanceof Date ? d.getTime() : d ? new Date(d).getTime() : 0);

  const featured = [...live]
    .filter((item) => cfg(item)?.featured === true && canOpen(item))
    .sort((a, b) => a.endsAt - b.endsAt);
  if (featured.length) return featured[0];

  const pool = live.filter((item) => !isPyq(item));
  const base = pool.length ? pool : live;
  const sorted = [...base].sort((a, b) => t(start(b)) - t(start(a)) || seq(a) - seq(b) || id(a) - id(b));
  return (
    sorted.find((item) => canOpen(item) && !attempted(item)) ||
    sorted.find((item) => canOpen(item)) ||
    sorted[0]
  );
}

export function isNewMock(config, startsAt, now = new Date()) {
  if (config?.featured === true) return true;
  const s = startsAt instanceof Date ? startsAt.getTime() : startsAt ? new Date(startsAt).getTime() : 0;
  return s > 0 && now.getTime() - s >= 0 && now.getTime() - s < 14 * 86400 * 1000;
}

/** True when an item's config carries the featured flag. */
export function isFeatured(config) {
  return config?.featured === true;
}
