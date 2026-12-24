/**
 * Fixed tilt (DESIGN.md 13.3). It comes from the item's id, so it never changes
 * between visits and server and browser always agree. Never use Math.random().
 */
export function seededTilt(id: string, max = 2): number {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const t = ((h >>> 0) % 1000) / 999;          // 0 to 1
  const deg = (t * 2 - 1) * max;
  return Math.abs(deg) < 0.4 ? 0.6 : +deg.toFixed(1); // never look accidentally straight
}

/** The same idea for choosing one of a few fixed shapes, such as a torn edge. */
export function seededIndex(id: string, count: number): number {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) % count
}
