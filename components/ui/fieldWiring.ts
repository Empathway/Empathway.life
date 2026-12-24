/** Which ids a field's input points at, so hint and error are read with it (DESIGN.md 15.2). */
export function fieldWiring(id: string, has: { hint?: unknown; error?: unknown; success?: unknown }) {
  const hintId = has.hint ? `${id}-hint` : undefined
  const errorId = has.error ? `${id}-error` : undefined
  const successId = !has.error && has.success ? `${id}-success` : undefined
  const describedBy = [errorId, successId, hintId].filter(Boolean).join(' ') || undefined
  return { hintId, errorId, successId, describedBy, invalid: has.error ? true : undefined }
}
