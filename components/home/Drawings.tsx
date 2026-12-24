/**
 * Pen drawings for the story's polaroids: uneven lines, round ends (DESIGN.md
 * 9.2). There are no photos with a licence, so none is used.
 */
const drawings = {
  sky: 'M6 70c14-13 27-18 42-9 13-14 29-16 46-3M5 80c28-3 60 2 90-1M63 38a11 11 0 1 0 .5 0M14 30c5-4 9-3 12 0 4-4 9-3 13 1',
  waves: 'M5 42c8-9 15-8 22 0s15 8 22 0 15-8 22 0 15 7 24-2M7 58c8-8 15-8 22 0s15 9 22 0 15-8 22 0 14 7 20-1M5 75c9-8 16-7 23 0s14 8 22 1 15-9 22-1 14 6 22-1M9 27c27-2 55 1 82-1',
  tea: 'M24 46c17-3 34 2 46-1-1 20-7 35-22 36S25 67 24 46ZM70 52c13-4 16 13-2 17M16 87c22 4 44 3 62 0M38 35c-6-8 6-10 0-20M55 34c-6-8 6-10 0-19',
  window: 'M20 14c20-2 40 1 60-1 2 24-1 50 1 70-21 1-41-2-61 0-1-23 1-46 0-69ZM50 14c-1 23 1 47 0 69M20 48c21 2 40-1 61 1M12 90c25-3 52 1 76-2',
  still: 'M50 78C28 64 15 50 23 38c7-10 21-6 27 6 6-13 20-17 28-7 9 12-4 27-28 41ZM17 22l3 8M82 18l-4 8M50 12v9',
  memory: 'M58 12 79 35 56 60 37 32ZM58 12c-1 17-1 32-2 48M37 32c14 1 29 1 42 3M56 60c-6 9 7 14-2 22s-15 1-25 11M50 73l9 2M40 85l3 8',
} as const

export type DrawingName = keyof typeof drawings

export function Drawing({ name }: { name: DrawingName }) {
  return (
    <svg className="doodle" aria-hidden="true" focusable="false" viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={drawings[name]} />
    </svg>
  )
}
