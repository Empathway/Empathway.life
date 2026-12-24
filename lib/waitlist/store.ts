/** What the server needs from a database: one thing. It cannot read the list back. */
export type Entry = {
  email: string
  name: string | null
  heardFrom: string | null
  consentVersion: string
  consentedAt: string
  deleteAfter: string
}

export interface WaitlistStore {
  /** Adds the entry. An address already listed is left as it was, without an error. */
  add(entry: Entry, signal: AbortSignal): Promise<void>
}

/**
 * A fake database for tests. Nothing on the site uses it: an email kept only in
 * memory would be lost while the visitor was told it was saved.
 * Deleting mirrors the SQL functions in db/.
 */
export function memoryStore() {
  const rows = new Map<string, Entry>()
  return {
    async add(entry: Entry) {
      if (!rows.has(entry.email)) rows.set(entry.email, { ...entry })
    },
    all: () => [...rows.values()],
    deleteByEmail: (email: string) => Number(rows.delete(email.trim().toLowerCase())),
    deleteExpired(today: string) {
      const gone = [...rows.values()].filter((row) => row.deleteAfter <= today)
      for (const row of gone) rows.delete(row.email)
      return gone.length
    },
  }
}
