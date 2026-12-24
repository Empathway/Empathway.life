/** The cream version of the mark, made from prototype/assets/logo-mark.png (299 x 256). */
export function Mark({ width, height }: { width: number; height: number }) {
  // A 9 KB local file at a fixed size: the image optimiser would add nothing.
  return <img className="mark" src="/logo/mark-cream.webp" alt="" width={width} height={height} />
}
