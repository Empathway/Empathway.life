/** DESIGN.md 18.5: says the server is up, and nothing else. */
export function GET() {
  return Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } })
}
