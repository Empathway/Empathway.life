# Build progress

Kept by `BUILD` (see [AUTOBUILD.md](AUTOBUILD.md)). One row per step. A step is finished only when its evidence is written here.

Branch: `build/site`. Started 24 December 2026.

| Step | Makes | Status | Evidence | Assumptions | Problems |
|---|---|---|---|---|---|
| 1 | Project base | Done. The pull request check has not run yet (no pull request) | typecheck passes; 37 unit tests; 91 browser tests (Chromium, desktop, Pixel 7, preview); both builds; `npm audit` 0; fonts 76,904 bytes; `actionlint` 1.7.12 passes; launch-check fails with 34 problems, as intended | Newsreader instead of Gambetta; see step 1 notes | Phone tests are Chromium emulation only. Not tried on Vercel |
| 2 | Header, footer, Help | Done. A person has **not** checked the numbers yet (LAUNCH.md) | typecheck passes; 49 unit tests; 146 browser tests (Chromium, desktop, Pixel 7, preview); both builds; launch-check fails with 34 problems, none from tests or helplines; `web-design-guidelines` run on `/help` and the shell | See step 2 notes | Chromium only. No real phone or screen reader. gov.ie refused automated reading |
| 3 | Paper materials and controls | Done. "As handmade as the prototype" was judged by the builder from screenshots, not by a person | typecheck passes; 50 unit tests; 104 browser tests (Chromium desktop, Pixel 7, preview); both builds; check:text passes; `npm audit` 0; `/dev/materials` is 404 in public; axe WCAG 2.2 AA clean on it; lowest contrast on screenshot 4.55 (pink sticky) | No real photo used (step 10); logo rights unconfirmed; see step 3 notes | Touch is Chromium emulation only; no real phone, Safari, Firefox or screen reader |
| 4 | Reset chooser | Done. No tool is built yet, so in the **public** build the "How was that?" question cannot be reached; `Worse` is tested in preview only | typecheck passes; 166 unit tests, 1 skipped; 216 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; check:text passes; launch-check fails with 41 problems, none from tests; axe WCAG 2.2 AA clean on every state at 320, 375, 1440 | See step 4 notes | Chromium only. No real phone or screen reader |
| 5 | Breathe | Done. **No person has felt whether it is calm** (LAUNCH.md) | typecheck passes; 188 unit tests, 1 skipped; 258 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; check:text passes; launch-check fails with 41 problems, none from tests; full 2 minutes run in real time: 126 samples of word, count and circle, 0 differ from the timing function; `web-design-guidelines` run | See step 5 notes | Chromium only. No real phone or screen reader |
| 6 | Ground, Body scan | Done. **No person has tried it with their eyes half closed** (LAUNCH.md) | typecheck passes; 191 unit tests, 1 skipped; 316 browser tests, 2 skipped; both builds; check:text passes; browser tests compare the button boxes on every card and passage at 320, 375 and 1440 px and at 200% text, and go through both tools by clicking one spot on 375 x 667; `web-design-guidelines` run | See step 6 notes | Chromium only. No real phone or screen reader |
| 7 | Timer, Write, sound | Done. Sound is built and hidden (no recordings). No person has tried it on a real device | typecheck passes; 218 unit tests, 1 skipped; 376 browser tests, 2 skipped; both builds; check:text passes; browser tests show storage empty before `Keep on this device`, one entry after, empty after delete, damaged, blocked and full storage, and no request with the text; `web-design-guidelines` run | See step 7 notes | Chromium only. No real phone or screen reader |
| 8 | Home, plain version | Done. "Happy to launch it" was judged by the builder from screenshots, not by a person | typecheck passes; 170 unit tests, 1 skipped; 262 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; check:text passes; `npm audit` 0; launch-check fails with 41 problems, none new; axe WCAG 2.2 AA clean at 320, 375, 1440 with and without an answer; no sideways scroll at 320 to 1440, also with 200% text; `web-design-guidelines` run | See step 8 notes | Chromium only; no real phone, Safari, Firefox or screen reader. One unit test failed once under heavy load and passed 34 times after; its name was not captured (probably the 500 ms timing test in `tests/safety/safety.test.ts`) |
| 9 | Home, 3D story and intro | Built. "Smooth on a mid-range phone" is **not** confirmed: no real phone was used | typecheck passes; 247 unit tests, 1 skipped; 536 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; no overlap at every 5% of the story and of the page at 320 x 568, 320 x 700, 375 x 667, 375 x 812, 768 x 1024, 1440 x 900; 4x CPU throttle on a phone viewport: 0 long tasks, 0 frames over 25 ms; `web-design-guidelines` applied | See step 9 notes | Chromium only. One step 8 test is flaky under load (see step 9 notes). check:text still fails with the 24 policy brackets |
| 10 | Home, hand and polish | Built. **"Done when" is not met**: five people have not seen the hand (LAUNCH.md) | typecheck passes; 608 unit tests, 1 skipped; 689 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; `web-design-guidelines` applied | See step 10 notes | Chromium only; no real phone or screen reader. Frame timing could not be measured cleanly (machine load 30+) |
| 11 | Chat safety check | Done. The reviewer's lists and test messages do **not** exist yet (LAUNCH.md) | typecheck passes; 152 unit tests, 1 skipped (waiting for the reviewer); 160 browser tests (Chromium, desktop, Pixel 7, preview), 2 skipped (screenshots); both builds; check:text passes; launch-check fails with 40 problems, 6 of them the chat safety check | See step 11 notes | Chromium only. No screen reader. `web-design-guidelines` not run (the only page is a demo) |
| 12 | Chat | Built, off in public. **"Done when" does not hold**: no reviewer approval, and no three people have been asked whether it is a person | typecheck passes; 554 unit tests, 1 skipped; browser tests 506 pass, 2 skipped when the load is light; chat alone 54 of 54 (`npx playwright test chat`, includes step 11's chat-safety spec); both builds; `npm audit` 0; launch-check fails, now listing 126 unapproved chat replies; axe WCAG 2.2 AA clean at 320, 375, 1440, also with 200% text; `web-design-guidelines` run | See step 12 notes | Chromium only; phone keyboard emulated; no real phone, Safari, Firefox or screen reader. Step 8's "a mood is never sent…" test fails on some runs: Chrome warns, a few seconds after load, about the error page's preloaded stylesheet (also on the base commit 4a65be3) |
| 13 | Workshops | Done. Every state seen on the preview demo board with made-up workshops; Back closes an open card (browser test) | typecheck passes; 256 unit tests, 1 skipped; 481 browser tests, 2 skipped, 1 failed (Home "a mood is never sent": a CSS preload warning; it fails the same way on 4a65be3, before this step, and comes and goes with timing); both builds; axe clean on the empty board, the demo board, an open card and a workshop page; no sideways scroll at 320, 375, 1440, also with 200% text; `web-design-guidelines` run | See step 13 notes | Chromium only; no real phone, Safari, Firefox or screen reader |
| 14 | Sessions waitlist | Built against a fake and a local database. **No real database: "Done when" is not met for a live one** | typecheck passes; 290 unit tests, 1 skipped; `db/test-local.sh` passes (Postgres 16: public roles refused, row-level security, delete on request, expiry); 505 browser tests, 2 skipped, 2 failed: Home "a mood is never sent" on a CSS preload warning, which fails the same way on 4a65be3; one end-to-end run, browser to built server to a stand-in database on localhost; both builds; axe clean; no sideways scroll at 320, 375, 1440, also at 200% text; `web-design-guidelines` run | See step 14 notes | Supabase adapter and pg_cron schedule never run; Chromium only; no real phone or screen reader |
| 15 | About, policies, error pages | Done  (33351e5). The team has **not** filled the brackets and nobody with legal knowledge has read Privacy or Terms (LAUNCH.md) | typecheck passes; 186 unit tests, 1 skipped (reviewer); 213 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped (screenshots); both builds; `npm audit` 0; axe WCAG 2.2 AA clean (preview line excluded, known since step 11); `web-design-guidelines` applied; check:text now fails with 24 policy brackets, as it should; launch-check fails with 67 problems, none from tests | See step 15 notes | Chromium only. No real phone or screen reader. `global-error` checked by hand with a temporary break, plus a unit test |
| 16 | Speed, search, offline | Done. Reset works offline in Chromium with the network cut; **no real phone in airplane mode was used**. Three limits are still missed (step 16 notes) | typecheck passes; 627 unit tests, 1 skipped; 665 browser tests (Chromium desktop, Pixel 7, preview), 2 skipped; both builds; `npm audit` 0; check:text fails with the 24 policy brackets, as before; launch-check fails with 77 problems, none from tests (5 are the new pictures made from the logo, licence unknown) | See step 16 notes | Chromium only; no real phone, Safari, Firefox, screen reader or Vercel deployment |
| 17 | Full check | The three review prompts are done. **"Done when" does not hold**: it needs five people to find help in under 10 seconds, real phones and a screen reader | typecheck passes; 645 unit tests, 1 skipped; 1095 browser tests, 71 skipped by design (Chromium); `launch-check` fails with 77 problems, none from tests; `npm audit` 0 | Hover and pressed looks for controls that DESIGN.md 13.2 does not name | Crisis links have no hover or pressed look (a person decides); Home largest paint about 3.0 s in simulated mode; Hallmark `audit` skill not in the repository, not run |

## Conventions

Later steps follow what earlier steps set up. Each step adds its own here.

Start every shell with Node 22.18 or newer on the PATH.

### Commands
| Command | Does |
|---|---|
| `npm run dev` | Development server (public; `SITE_MODE=preview npm run dev` for preview). Its CSP is looser |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm test` | Unit tests (Vitest), `tests/unit/` and `tests/safety/` |
| `npm run build` | Build the version named by `SITE_MODE` (public unless exactly `preview`), then add CSP hashes |
| `npm run build:public` / `build:preview` | Public into `.next`, preview into `.next-preview` |
| `npm run start:public` / `start:preview` | Production server with all security headers; add `-- -p 4400` for a port |
| `npm run test:browser` | Playwright only; needs both builds. Ports 4310 and 4311, or `PUBLIC_PORT`, `PREVIEW_PORT` |
| `npm run test:e2e` | Both builds, then Playwright with axe |
| `npm run check:text` | Text that must not be released, in the last public build |
| `npm run launch-check` | The release check. Runs typecheck, tests and browser tests too. Meant to fail for now |

Always build with `npm run build*`, never `next build` alone: without the hashes the CSP blocks every script.

### Site mode and feature flags: `lib/site-mode.ts`
`import { siteMode, features } from '@/lib/site-mode'`. Flags: `previewBanner`, `noindex`, `devPages`, `chat`, `waitlist`. Read these, never `process.env`. `chat` is on in preview, and in public only when `lib/release/approvals.ts` finds everything signed. `waitlist` needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` at build time (step 14 may rename them in `DATABASE_SETTINGS`); `WAITLIST=off` forces it off. A Vercel production deployment (`VERCEL_ENV=production`) is always public. A Vercel preview deployment with no `SITE_MODE` is the preview version (added after the build, see "Getting a preview link").

Internal pages are named `page.dev.tsx` (for example `app/dev/materials/page.dev.tsx`): they are routes in preview builds only. Browser tests for them go in `tests/e2e/preview.spec.ts` or a spec added to the `preview` project.

### Pages, words and layout
- Every URL has an entry (`h1`, `title`, `description`) in `content/copy.ts`; a unit test fails if a `page.tsx` has none. The browser tests walk this list, including axe, headers and outside requests.
- `components/ui/PageStub.tsx` is the step 1 placeholder. Replace its use when you build a page. Export `metadata = pageMetadata('/path')` (`lib/page-metadata.ts`).
- Each page renders one `<main id="main">`. Header, footer and skip link go in `app/layout.tsx` (step 2). `.page` in `styles/globals.css` is the 640 px column.
- Tokens: `styles/tokens.css`. Tailwind colours are only the DESIGN.md 5.1 ones (`bg-paper`, `text-ink-soft`), fonts `font-heading`, `font-body`, `font-hand`, sizes `text-hero` to `text-tiny`, radii `rounded-paper`, `rounded-control`, breakpoints `md` 521, `lg` 901, `xl` 1241. No default palette or shadows. CSS variables `--space-1` to `--space-8`, `--space-section`, `--page-margin`, `--z-decoration` to `--z-top`. Paper materials go in `styles/materials.css`.
- Fonts: `styles/fonts.css`, files in `public/fonts/`. Only Newsreader 500 and Atkinson 400 are preloaded.

### Shared frame (step 2)
- `components/shell/` (`Header`, `MobileMenu`, `Footer`, `SkipLink`, `Icon`, `Mark`, `nav.ts`), `components/safety/` (`CrisisNote size="panel|card|line"`, `HelplineCard`). Styles: `styles/shell.css`, `styles/safety.css`.
- The menu items are in `components/shell/nav.ts`; Talk follows `features.chat`. Shell links are plain `<a>`.
- A calm page (decoration level 0: tools, help, policies) puts `data-quiet` on its `<main>`, which hides the footer's sticky note.
- The header stays at the top on `/chat` and `/reset…` and scrolls away elsewhere. Anything sticky at the top must allow for it.
- Reduce movement: `<html data-motion="reduce|full">`, set before first paint by `lib/shell-script.ts` (absent without JavaScript). CSS transitions and animations are already cut to 1 ms. **Scripted movement must read the attribute** and watch it (`MutationObserver`), not the media query. CSS for a still version: `html[data-motion='reduce'] …` and, inside `@media (prefers-reduced-motion: reduce)`, `html:not([data-motion]) …`.
- Helpline data and helpers (`telHref`, `smsHref`, `mainLines`, `emergencyNumbers`): `content/helplines.ts`. Never type a number anywhere else (a unit test checks).

### Content: `content/`
| File | Loader | Notes |
|---|---|---|
| `site.json` | `content/site.ts` (`site`) | All `null`. Handle `null` in every use; never make a value up |
| `approvals.json` | `content/approvals.ts` | One entry per wording that needs review. Add an id if a step adds such wording. Never fill it |
| `helplines.json` | `content/helplines.ts` | Filled from official sites on 2026-12-24. An old `lastChecked` warns in dev and builds, fails the release check |
| `workshops.json` | `content/workshops.ts` | Stays empty |
| `image-credits.json` | `content/image-credits.ts` | Every image under `public/` needs `{file, credit, licence, source}`; `file` is relative to `public/` |

### Browser tests
Import `test` and `expect` from `tests/e2e/fixtures.ts`, never from Playwright directly: it fails on any request to another origin, any console error (which includes CSP violations) and any script error.

### Security headers and CSP
`lib/security-headers.ts`, applied in `next.config.ts`; `scripts/csp-hashes.ts` adds the hashes after the build. Rules for later steps:
- Every page must be static. No `cookies()`, `headers()`, `searchParams` or `connection()` in a page; read the URL in a client component (inside `<Suspense>` if using `useSearchParams`). The build fails on a dynamic page. Route handlers such as `/api/waitlist` are fine.
- For pages under `[slug]`, use `generateStaticParams` and set `export const dynamicParams = false`.
- Inline `<script>` in the HTML is hashed automatically. Event handler attributes and outside origins are blocked.

### Release check: `lib/release/`
`checks.ts` (conditions), `text-scan.ts` (built HTML, scripts, content files), `approvals.ts` (chat), run by `scripts/launch-check.ts`.

| Condition | State |
|---|---|
| Missing `site.json` value; brackets, `[DECIDE]`, `[CHECK]`, lorem; tests fail; image without credit | Working |
| Exercises approved | Reads `approvals.json`. Steps 5 to 7 keep its ids matching what they build |
| Chat on without approval | Reads `content/chat/`. **Stub until steps 11 and 12**: they keep the shapes in `approvals.ts` or change it |
| Helpline older than 45 days | Working. `npm run dev` and every build warn |
| Waitlist on without database | Checks settings only. **Stub until step 14**, which may add a real connection check |

The text scan cannot see bracketed wording that only JavaScript adds from a client bundle (except `[DECIDE]`, `[CHECK]` and lorem ipsum). Keep wording in `content/`, where it is scanned.

### Paper and controls (step 3)
- Materials: `components/paper/` with `styles/materials.css` (also the desk texture, the one grain overlay `body::before`, motion tokens `--ease`, `--d-*`, shadows `--shadow-rest`, `--shadow-lifted`, `--drop-*`). Controls: `components/ui/` with `styles/controls.css`. `/dev/materials` shows every piece and state: look there before making a new one.
- `Paper` (variant plain, ruled, grid, kraft; torn top, bottom; tilt needs `id`; tape, pins and clips go in `attached`). `RuledPage` is `Paper` ruled: text sits on the lines when it is in `p`, `li`, `h2` or `h3`. Do not tilt long sheets: at large text sizes their corners push the page sideways.
- Others: `Tape` (at most 2), `Polaroid` (`src` for a credited picture, else `children` or a leaf drawing; never a gradient), `PaperSlip`, `StickyNote`, `LabelStrip`, `PostageStamp`, `Postmark`, `GelNote`, `Ticket` (`torn` needs `tornLabel` words), `IndexCard` (title, children, details, expanded), `Envelope`, `Handwritten` (8 words, warns in `next dev`), `Doodle`, `PaperClip`, `PushPin`, `CoffeeRing`.
- `Button` (primary, secondary, text; `loading` with `loadingLabel`, `success` with `successLabel`; `href` makes a link). Loading appears after 200 ms and stays 400 ms (`useDelayedFlag`). One primary per section.
- `Field` (text, email, textarea, checkbox): pass `validate` for check-on-leave; `error` for errors found on send, and clear it in the form when the value is fixed. Focus the first bad field yourself. `useUnsavedWarning(dirty)` for writing.
- `HoldToConfirm` brings its own two-step choice; words are props (defaults are CONTENT.md 1). Timing is in `lib/holdToConfirm.ts`.
- `StatusMessage`: keep it mounted and change its children. `Skeleton`, `EmptyState`.
- Tilt: `seededTilt(id)` from `lib/seededTilt.ts`. Reduced motion in JavaScript: `useReducedMotion()` or `reducedMotionNow()`; both follow `<html data-motion>` (step 2's switch) over the device setting. CSS: use the `--d-*` durations.
- `<FocusGlide />` (the gliding pencil ring, DESIGN.md 10.3) is mounted once in `app/layout.tsx`.

### Chat safety (step 11)

- `lib/chat/safety.ts` (with `normalise.ts`): `createSafetyCheck(safetyData)` gives `check(message)`; `initialSafetyState({ alwaysShow: !safetyListsReady })`, `nextSafetyState(state, result)` after every message sent, `crisisCard(state)`. Keep the state in memory only. A new state only when the conversation is cleared.
- Lists and `safetyListsReady`: `content/chat/safety.ts`. Only the reviewer adds phrases.
- `components/safety/CrisisCard.tsx`: render always, directly above the message box, with `card={crisisCard(state)}` and `softerSentence={safetyData.softerSentence}`. Run the check before anything else; the card never waits. Make `Send` secondary while it shows. No `<form>` that can submit by itself.
- The helper's line after the card: `shared.crisis.reply`.
- Publishing gate: `lib/release/approvals.ts` (`safetyApproval`, `replyApproval`) and `chat-messages.ts`. Chat needs signed lists, 100 + 100 signed test messages with no level 2 missed, and signed replies. Every `content/chat/*.json` except `safety.json` is read as replies.
- Step 12 may delete `app/crisis-card-demo/`, and then moves its browser tests to `/chat`.

### How to add a Reset tool (step 4)

The five tools are already in the list, with their URLs and headings. Building one edits **only its own folders**:

| What | Where |
|---|---|
| Component | `app/reset/<id>/` (for example `BreatheTool.tsx`, `'use client'`). In `page.tsx` keep `metadata` and render it in place of `EmptyTool` |
| Words | `content/reset/<id>.json`, imported by the component. The release text scan reads it. Never `content/copy.ts` |
| Styles | A plain CSS file in the tool's folder, imported by the component, rules in `@layer components`, class names starting with the tool's id |
| Logic | Pure functions in the tool's folder or `lib/<id>.ts`; unit tests in `tests/unit/<id>.test.ts` |
| Browser tests | `tests/e2e/<id>.spec.ts` (public build); `<id>.preview.spec.ts` only for preview-only things |
| URL | `/reset/<id>`, already in `content/copy.ts`. Options such as `?minutes=` are read in the client inside `<Suspense>`; ignore bad values |

The component wraps everything in the frame:

```tsx
<ToolFrame tool="timer" end={words.end}>
  {({ finish, stop }) => <Running onEnd={finish} stop={stop} />}
</ToolFrame>
```

- The frame gives the `<main>`, the `<h1>`, the question, its answers, `Again` and `Something else`. Add none of these yourself.
- **Stop:** put `stop` in the row with your buttons (`<div className="tool-controls">`), on every screen of the tool, including before `Start`. It is a plain link to `/reset#<id>`, with no confirm step. It leaves the page, so sound, timers and wake lock end with it. Anything else to do on leaving goes in an effect's cleanup or on `pagehide`. Never block it.
- **Finishing:** call `finish()`. Your part is removed (clean up in effects) and the question takes its place. `Again` mounts it afresh. Keep choices that should survive `Again` (pattern, length) in the component that renders `ToolFrame`.
- **Focus:** nothing on arrival, so `Get help now` stays the second Tab stop. The frame focuses the question after `finish()`, the title after `Again`, and the tool's row after `Stop`. Inside a tool, focus a new heading when its screen changes (`tabIndex={-1}`), and never move focus from a button the visitor will press again.
- **Movement:** changes of screen fade with `className="tool-screen"` and `data-fade` (not on first load). Scripted movement reads `useReducedMotion()`.
- Store and send nothing (`Write` is the exception, through `lib/storage.ts`, step 7).
- A new sixth tool also needs: an entry in `content/reset/tools.json` (id, sentence, time), its heading in `content/copy.ts`, and an id in `content/approvals.json`.
- `/reset/frame-demo/<id>` (preview only) is the frame around an empty tool, for trying and testing it. Do not replace it.

### Home (step 8)
- Parts: `app/page.tsx`, `components/home/` (`Sheets`, `MoodCheck`, `Rooms`, `content.ts`), words in `content/home.json`, styles in `styles/home.css`.
- Hooks for steps 9 and 10: `[data-home="story"]` holds `section[data-home-sheet="1|2|3"]` (ids `sheet-1` to `sheet-3`), each with its `.paper-wrap` and a `[data-home-pieces]` layer (`aria-hidden`); `#mood[data-home="mood"]` with `[data-home="mood-reply"]`; `#rooms[data-home="rooms"]` with `a[data-room]`.
- Step 9 may: add the 3D story and intro with JavaScript, only when `<html data-motion="full">`; move, tilt and fade the sheets and pieces from that script or from CSS scoped to a class or attribute the script sets; add pieces, the scroll hint, dots and the `Skip the story` link (to `#mood`); tilt the sheets by the DESIGN.md 12.1 angles while the story runs.
- Step 9 must not: change the server HTML so that anything is hidden or tilted without the script; reorder the sheets, mood check or rooms; move reading text into pieces; change wording, link targets or the mood check's behaviour; let a piece come within 24 px of words (8 to 16 px on phones is what the still page keeps at the edges). Everything must return to the still page when `data-motion` becomes `reduce` while the page is open.
- Step 10 may add the underline on "loud", gel notes, card landing and mouse tilt (tilt the `.room` link; its resting angle is `--room-tilt`), and the breathing circle's two breaths (`.room-breath > span`, still now).
- `tests/e2e/home.spec.ts` checks the still page and that no piece covers words. It assumes no animation runs on load; step 9 must run those checks with reduced motion and add its own.
- Never use `next/link` for a mood answer: prefetching it would tell the server the mood.

### Home story and intro (step 9)
- The server HTML is still the still page. `StoryMotion` sets `data-story="on|compact"` on `[data-home="story"]` and `data-home-story` on `<html>`, only while movement is allowed and every sheet fits on screen; without them none of the story CSS (end of `styles/home.css`) applies. Arithmetic: `lib/home/story.ts`.
- `.home-stage` wraps the three sheets (`display: contents` in the still page). The script writes `transform` on `section[data-home-sheet]` and on `.home-piece`, and `opacity` on the sheets. **Step 10:** move and tilt things inside those (`.home-piece > *`, or a new element), not the two written by the script.
- The story's height, pieces and fit are measured when sizes change. A new piece inside `[data-home-pieces]` is picked up; give it a place up to 1100 px and above it, and run `tests/e2e/story.spec.ts` (add its class to `DECORATION` there if it is not a `.home-piece`).
- The intro: `components/home/Intro.tsx` and `introScript.ts`. `<html data-intro>` while it covers, `data-arrived` while pieces settle. Any step-10 underline on "loud" should start when `data-arrived` appears, or at once when there is no intro.
- Browser tests that visit `/` with movement allowed meet the intro. Set `reducedMotion: 'reduce'`, or add `sessionStorage` `intro-seen` first.

### Home decoration (step 10)
- The dotted hand is one component, `components/home/DottedHand.tsx`, behind one flag, `SHOW_HAND`. With it off, `tests/e2e/hand.spec.ts` skips the hand's tests and everything else passes.
- `.home-piece.piece-extra` shows only from 1101 px while the story runs; the still page does not carry it. A new one needs a place in `styles/home.css` that stays clear of the other pieces at 700 px and 900 px of height.
- The rooms' landing, tilt and two breaths: `components/home/RoomMotion.tsx`. A card that gets focus is shown at once. Anything new that hides content until it animates must do the same.
- `tests/e2e/review.spec.ts` holds the tests for DESIGN.md 20 that no other test covers.

### Policies and error pages (step 15)
- Policy wording: `content/policy-text.ts`, the quoted blocks of CONTENT.md 7 to 10, character for character (a unit test compares them). Change CONTENT.md first, then copy.
- `content/policies.ts` says which `site.json` value fills which bracket, and what public shows. A new fact or bracket goes in its `gaps` table. A bracket is only replaced when every value it needs is there.
- Public: Privacy and Terms show only with no bracket left **and** `privacy` / `terms` signed in `content/approvals.json`; Accessibility only with no bracket left; otherwise heading plus "This page isn't ready yet." About leaves out each unfinished section, the Talk section while chat is off, and "Who checked it" until the exercise approvals are signed.
- The release check scans the filled policy words (`lib/release/text-scan.ts`, part 4), since public pages do not show their brackets.
- Error pages: `components/errors/`. `ServerError` (used by `/500`, `error.tsx`, `global-error.tsx`), `LostPage`, `Numbers`, `BareFrame` (header without the layout). Their links are plain `<a>`. They never read the error.
- `/offline` is a route handler (`app/offline/route.ts`) returning one self-contained HTML string (`components/errors/offlineHtml.ts`, style in `offlineCss.ts`). Keep it free of scripts, files and pictures. Change its numbers list and `Numbers.tsx` together.
- **Step 16 must cache:** `/offline` (the fallback for any page that is not cached; it needs no other file), plus `/help` and the Reset pages with their scripts, styles and fonts. Refresh `/offline` and `/help` at least daily (DESIGN.md 19.1).
- `/dev/error` (preview only) breaks on a button press, to see `error.tsx`.

### Chat (step 12)
- Rules: `lib/chat/conversation.ts` (`take(helper, conversation, message)`, safety check first), `match.ts` (feelings, topics, "are you real" and so on), `helper.ts` (puts them together). Page: `components/chat/`, `styles/chat.css`.
- Words: replies and "How this works" in `content/chat/{feelings,topics,shared,how-this-works}.json` (every file there but `safety.json` counts as replies for the release check); page words in `content/chat-page.json`; word lists for matching in `content/chat-matching.json` (not crisis phrases).
- No line is said twice in a conversation. Where no written line fits, the helper says nothing and links to Reset and Help. Never add a line without the reviewer.
- `app/chat/page.tsx` asks `process.env.NEXT_PUBLIC_FEATURE_CHAT` itself (an exception to "read `features`"), so that a public build with chat off does not ship the unapproved replies. A browser test checks it.
- `/chat/made-up` (preview only) is chat with `tests/safety/fixtures.ts` lists: the card shows only on a match. Try `test-level-2`, `test-level-1-alpha`, `test-someone-else`.
- Chat stores nothing, so `lib/storage.ts` is not used (DESIGN.md 12.2: kept only while the tab is open; "save" is a download).
- **Step 16:** `/chat` preloads Atkinson 600 so nothing is requested mid-chat; caching must not add any request made while chatting.
- **Step 9 or 17:** Home's `Talk it through` links appear when chat is on; nothing to change here.

### Workshops (step 13)
- Data: `content/workshops.json` (still `[]`). Shape: DESIGN.md 18.6 plus the optional fields in `lib/workshops/types.ts`. A wrong entry stops the build with a list of what is wrong (`listingProblems` in `lib/workshops/board.ts`), including an offset that is not the zone's on that day.
- Words: `content/workshops-words.json`. Logic: `lib/workshops/`. Components and styles: `components/workshops/`.
- Times are the venue's, with the zone named ("19:00 Irish Standard Time"), from `Intl`; no date library. Format on the server and pass strings to the browser.
- URL: `/workshops?topic=sleep&open=<slug>`, written with the History API and read with `useSyncExternalStore`, not `useSearchParams`, so the static HTML holds the whole list.
- **Do not add a `loading.tsx` to a page that must work without JavaScript:** it puts the page's content in a hidden block that only a script shows. (Found here: the list vanished without JavaScript.)
- Preview only: `/workshops/demo` and `/workshops/demo/<slug>`, made-up data from `tests/fixtures/workshops.ts`.

### Waitlist (step 14)
- `POST /api/waitlist` is a route handler (`app/api/waitlist/route.ts`), not a server action: DESIGN.md 18.5 fixes the address, JSON shape and status codes, which a server action cannot set. Pages stay static. `GET /api/health` says `{ok:true}`.
- Logic in `lib/waitlist/` (`handler`, `fields`, `limit`, `retention`, `store`, `supabase`, `client`). The server can only add (`WaitlistStore.add`). `memoryStore` is for tests and is never used by the site.
- Words `content/sessions.json`, components `components/sessions/`, SQL `db/`, settings `.env.example`.
- Preview only: `/sessions/demo` shows the form. With no database it can never say "saved".
- Server secrets are read from `process.env` in the route only.
- Never log a request, a field or an error object from the database.

### Release check row to replace
| Waitlist on without database | Checks settings only. It does not connect: prove the database by hand (LAUNCH.md) |

### Offline (step 16)
- `lib/offline/worker.ts` is the service worker as text, served by `app/sw.js/route.ts`. `lib/offline/register.ts` turns it on from an inline script in the layout (builds only, after `load`, never on `/chat…`).
- It stores only `OFFLINE_PAGES` (`/offline`, `/help`, `/reset`, the five tools) and the files their HTML and CSS name under `/_next/static`, `/fonts`, `/logo`, `/icons`. A sixth tool must be added to `OFFLINE_PAGES`. A tool file elsewhere (a recording, say) or loaded only by a later `import()` is not stored: add it and test it offline.
- `scripts/build.ts` sets `SW_BUILD`, so every build is a new worker. Never build with `next build` alone.
- To remove the worker later, do not just delete `/sw.js`: ship one that unregisters itself and deletes the `empathway-` caches.
- Browser tests block service workers (`playwright.config.ts`); `tests/e2e/offline.spec.ts` turns them on. A test of "nothing stored or requested" would otherwise count the worker's own caches and fetches.

### Search and pictures (step 16)
- Metadata: `lib/page-metadata.ts` (`pageMetadata`, `sharedMetadata`). A new page needs a description there or in `content/copy.ts`. Every page's metadata goes through it, so that Help and Talk previews say only "Empathway".
- Address: `lib/site-url.ts` reads `content/site.json` `domain`. While it is null there is no canonical link, `og:image`, sitemap entry or structured data. A new public page goes in `lib/public-paths.ts`.
- Icons and `public/share.jpg`: `node scripts/make-pictures.ts`. New pictures need an entry in `content/image-credits.json`.
- Font fallbacks (`styles/fonts.css`, stacks in `styles/tokens.css`) are sized per local font; a new face needs its own.

- A new route handler or other address without a page: `scripts/csp-hashes.ts` gives it `script-src 'self'`.
- `/_next/image` is off (`images.unoptimized`): use plain `<img>`, or decide again.
- Privacy tests use `tests/e2e/traces.ts` (`record`, `onDevice`). A new place to type needs one.

## Step 0: what was unclear, and the reading chosen

- The build guide says "one step, one branch" and "a new session for each step". AUTOBUILD.md replaces both for `BUILD`: one branch, `build/site`. Each step is still built in a fresh session that reads the documents again.
- DESIGN.md 23 says the build guide has 19 steps. It has steps 0 to 18.
- DESIGN.md 22 asks for the Hallmark `audit` skill. Only `web-design-guidelines` is in the repository, and DESIGN.md 25 says to read and licence-check a skill before installing it. Hallmark is not installed; it is listed in LAUNCH.md for a person to decide.
- DESIGN.md 12.1 gives the story section as 460vh and says "Try 340vh". 340vh is used, because upset people should not have to scroll far.
- DESIGN.md 12.1 gives the hand's colours as `#A3B0DA` and `#C7CFEA` and says to consider `--dusk` instead. `--dusk` is used, since the others lean towards the lavender the design avoids.
- Open decisions (DESIGN.md 24) use their defaults: no reviewer (chat off in public), Ireland helplines plus findahelpline.com, nothing published about who is responsible, waitlist 18+, one server function instead of FastAPI, Reenie Beanie for handwriting, no sound, no stories, English only.

## Detailed notes by step

## Step 1: project base

- **Gambetta licence** (ITF Free Font License 2.0, 17 August 2026, `License/FFL.txt` inside the download from `api.fontshare.com/v2/fonts/download/gambetta`). Allowed: "You may self-host the Font Software on your own servers or infrastructure for use on your own websites and applications, including through standard webfont technologies such as CSS @font-face." Not allowed without written consent: "You may not modify … including modifying or replacing glyphs, subsetting, format conversion", and distributing it "through another … repository, download service … publicly accessible servers". So it may be self-hosted as supplied, but not subset, and its files may not be committed to this public repository.
- **Used instead:** Newsreader 500 (SIL Open Font License), a warm editorial serif. Atkinson Hyperlegible Next 400 and 600, and Reenie Beanie. Latin subsets from the Fontsource 5.3.1 packages, copied into `public/fonts/` with their licences; the packages are not dependencies.
- **CSP without nonces.** Nonces make every page render on request, and Next.js's hash option (experimental SRI) does not cover its inline scripts. So pages stay static and the build writes each page's inline script hashes into its header. Result: `default-src 'self'; script-src 'self' 'sha256-…' (per page); style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`. `connect-src` drops `api.empathway.life`, since the waitlist is on the same origin. This edits `routes-manifest.json`, a Next.js internal file: the browser tests fail if an upgrade changes it.
- **Assumptions:** titles for pages DESIGN.md 14.3 does not list are "name · Empathway"; `/500` headline is "Something went wrong on our side." (DESIGN.md 14.1) and `/404` is the DESIGN.md 12.6 sentence; `/404` and `/500` answer with those status codes; tool headings are the tool names; the fields in `content/site.json` are read from CONTENT.md 7 to 10.
- Tailwind runs through `@tailwindcss/turbopack`, as the current Next.js CSS guide says. Next.js added `allowJs` to `tsconfig.json`. `agentRules: false` stops `next dev` writing `AGENTS.md`.
- **Left for later steps:** no header, footer or `Get help now` yet (step 2); `app/error.tsx` has no links yet and there is no `global-error.tsx` (step 15).


## Step 2: header, footer, Help

- **Helplines read on 2026-12-24** (links in `content/helplines.json`): HSE supports and urgent-help pages, samaritans.org/ireland, textaboutit.ie and its SMS FAQ, pieta.ie, childline.ie, ispcc.ie, 112.ie. All six entries were confirmed, so none was left out. gov.ie returned 403.
- **"One tap":** every page's footer has `tel:` and `sms:` links, so a helpline is one tap once reached; the header's `Get help now` is one tap to `/help`.
- **Wording taken from where:** DESIGN.md 4.3 and 4.6, CONTENT.md 2, the footer heading from `prototype/home.html`, card sentences from `prototype/pages.html`. New plain sentences needing review: Childline's card line, the Text About It fallback note, "Childline records calls.", "Number:", "Email".
- **Choices where documents differ:** headings "Another country?" and "While you wait" follow DESIGN.md, not PAGE-LAYOUTS. The 999 and 112 buttons sit side by side at 375 px so that the box and first helpline fit on 375 x 667 (they stack at 320). In preview the extra banner line pushes the first card a little below that fold.
- **Reduce movement:** the visitor's choice wins over the device setting; choosing what the device already says removes the stored value.
- **Client components:** `NavLink` and `HeaderFrame` only (under 0.5 KB), so that `aria-current` and the fixed header are in the static HTML. The menu uses `<dialog>` with `command`/`commandfor`; an inline script covers older browsers. With no JavaScript in an older browser `Menu` does nothing, and the footer has the same links.
- **Still in brackets:** preview footer `[contact email]`. Not in public.
- **For step 3:** `.help-button` styles and the footer's ruled page are local; they can move to the shared Button and `<RuledPage>` later, without adding any movement or texture to crisis information.
- Fixed after step 3 found it: at 320 px wide with text at 200%, the header pushed every page sideways to 388 px. The header row now wraps, so `Menu` drops to a second line and `Get help now` stays fully in view. The footer's two link columns fall to one when a word no longer fits. That change first broke the single row of footer links at 901 px and wider (step 4 noticed); fixed, with a test. Tested on `/`, `/help` and `/reset`.

## Step 3: paper materials and controls

- Desk (DESIGN.md 8.1): the wood-like noise is replaced by dark card (two stitched SVG noise passes in one 600 px tile). At 1920 px the pixel differences at the tile joins are below the image median, and no join is visible.
- Contrast measured on 2x screenshots with grain and texture on (median / worst 5% of background): ink on kraft 6.9 to 7.0 / 6.0; dark on yellow sticky 5.55 / 5.39; dark on pink sticky 4.73 / 4.55; cream on green label 9.23 / 8.22; cream on rose label 6.52 / 5.92; dark on polaroid 8.18 / 8.18; ink on pinned slip 7.48 / 6.68; on-sage on button 7.88 / 7.79.
- Logo: cream recolour of the PNG, alpha kept; not traced to SVG. `public/logo/mark-cream.webp` (210 px, byte-identical to step 2's) plus `mark-cream-299.webp` (original size, lossless; enough for the 300 px intro at 1x only). Both have an empty `licence`, so launch-check flags them.
- Assumptions:
  - Fixed tilt stays with reduced motion (the prototype's flat version keeps it); it is halved on screens up to 520 px.
  - DESIGN.md 13.2 asks for more contrast when pressed but also gives Dusk for a pressed text button (6.7 against 13.4). The table was followed, with a thicker underline and a 1 px drop.
  - `IndexCard` takes title and text slots, not a `workshop` object: step 13 maps one onto it.
  - The `Ticket` torn state is shown by the caller's words; `Envelope` was built because DESIGN.md 8.2 uses it for the Talk room.
  - `HoldToConfirm`'s default question and answers are CONTENT.md 1. "Hold to clear" on the materials page is a demo label, not approved wording.
  - The materials page has demo words and `[Workshop title]`-style brackets taken from the mockup. It is never in public builds.
  - `Skeleton` says "Loading…" to screen readers.
- Not built: peg and string (stories are off), `InkMark`, `ScrollStory`, `DottedHand`.
- Not checked: a real phone, Safari, Firefox, a screen reader, Windows high contrast, speed of the SVG textures and grain on a mid-range phone (step 16; DESIGN.md 8.3 allows baking the grain if scrolling stutters).
- Merged into `build/site` after steps 2 and 11. Two conflicts, both resolved by keeping both sides (`styles/globals.css` imports, `content/image-credits.json`).
- Found while testing step 3, in step 2's header: at 320 px wide with 200% text, every page scrolled sideways to 388 px because of the Menu button. DESIGN.md 15.1 forbids this. See the fix note under step 2.
- One browser test is unreliable when the tests run side by side: `materials.preview.spec.ts`, "reacts when the reduced-motion setting changes while open". It failed 1 time in 12 in parallel, 0 in 12 one at a time, and 0 in 48 in a direct reproduction; when it fails, the page still says "Motion: reduced" after the device setting is switched back. The cause is not found. Step 17 must look again before this is called a test problem and not a page problem.
  - **Found and fixed after step 12 was merged.** The test, not the page, was wrong: it wrote `data-motion` on `<html>` by hand straight after changing the device setting, and the page's own answer to the device change (step 2's script) sometimes arrived afterwards and overwrote it. The test now presses the real `Reduce movement` switch. 80 of 80 runs pass under heavy parallel load.
- After the merge: typecheck passes, 165 unit tests (1 waiting for the reviewer), 179 browser tests of 181 (2 screenshot-only skipped), both builds.
- Fixed after step 8 found it: ruled paper and index cards set their line height in px, so text enlarged by the visitor overlapped. Both are now in rem and the ruled lines grow with the text. Unchanged at the usual text size.

## Step 11: chat safety check

- **Spacing:** a phrase matches a run of whole words with the same letters, so joined or spaced-out words are found. Repeated letters are collapsed on both sides. Both lean towards showing the card.
- **Not fuzzy:** wrong or swapped letters are found only if listed in `spellingVariants`.
- **"not"/"never":** softer wording when one is within three words before the match, in the same sentence, and every match in the message is like that. The documents give no number.
- **Gap left for the reviewer:** the softer sentence (`softerSentence: null`). Until then the card keeps its usual sentence; the demo page marks the gap in brackets.
- **Wording:** "worried about someone" is CONTENT.md 2, shown with its own heading; the one-line card is PAGE-LAYOUTS.md 4. It takes two rows on a phone, because the words do not fit in one.
- **No "make smaller" button:** DESIGN.md gives no label. The card shrinks after the next message (PAGE-LAYOUTS.md 4).
- **Launch check:** the chat safety problems are listed, and fail it, even while chat is off in public (step 11's instruction). So the site cannot pass `launch-check` without the reviewer's chat work; AUTOBUILD.md only requires that when chat is on. Change `scripts/launch-check.ts` if the team wants to release without chat.
- **Not done here:** feelings and topics matching (`match.ts`) is step 12.
- **Found, not changed:** axe reports the preview line as outside a landmark (moderate, preview only, `app/layout.tsx`).

## Step 4: Reset chooser

- **Tools not built yet** keep step 1's heading, plus `Stop`. No document gives words for "not built yet", so none were written. In preview they also have `Next` (CONTENT.md 1), which ends the empty exercise so the question can be tried. The public rows still link to them.
- **Stop** goes to the chooser and does not ask "How was that?" (as `prototype/pages.html`). The question follows an exercise that ends.
- **After "Worse":** the CONTENT.md 4.2 reply, `Get help now`, `Ground`, and the one-line `CrisisNote` ("Need a person?" is its wording from PAGE-LAYOUTS 4; numbers from `helplines.json`). `Again` is removed ("Let's stop that one"). On Ground itself, `Something else` replaces `Ground`, since 4.7 asks for a different exercise. **For the reviewer:** the reply's "naming what you see" reads oddly straight after Ground.
- The reply is a polite `role="status"` (DESIGN.md 15.1: only the crisis card interrupts). On a small screen it is scrolled into view at once; focus stays on `Worse`.
- The fade is used when a screen changes inside a tool. Moving between the chooser and a tool is an ordinary page load.
- **Without JavaScript:** the chooser and `Stop` work. An exercise needs JavaScript, so the question does too.
- **Footer left as it is:** swapping in `RuledPage` would change its margin line (8 px to 52 px), line strength, torn edge and texture.
- **Found, not changed (step 2's footer):** at 901 px and wider the footer links stack in a column; PAGE-LAYOUTS 1 shows rows. `flex: 1 0 calc(50% …)` in `styles/shell.css` still applies there; `flex: none` on those `li` inside the 901 px query should fix it.

## Step 5: Breathe

- **Length:** the session ends at the first end of an out-breath at or after the chosen time, so 2 minutes is 126 s (Gentle), 120 s (No holding), 124 s (Box) or 133 s (4-7-8). The 3 seconds of "Get comfortable" come first and are not counted.
- **Count** goes up (1 to 4, 1 to 6). The documents do not say which way.
- **Circle:** eased in and out, not linear as in the mockup. The ring is drawn over the fill so that it stays visible at full size.
- **No holding, pressed part way:** a hold on full lungs becomes the out-breath, a hold on empty becomes the next in-breath, an in- or out-breath carries on; the time still to go is kept.
- **Halfway** line shows for 10 seconds, on 3 and 5 minutes. It is not announced (only phase words are).
- **Screen wake** is on while breathing and off while paused, with no switch (DESIGN.md 12.3 says to keep the screen awake). **Vibration** is off until chosen and offered only on touch devices that report it. Neither choice, nor pattern or length, is stored.
- **Sound** control: not here yet; step 7 builds it, hidden.
- **Labels written by the builder, for review:** "Screen reader words: on / off" and "Vibration: on / off" (no document names these switches). "Pattern", "Length" and "min" are from PAGE-LAYOUTS 5.
- **Where documents differ:** the before screen uses the whole CONTENT.md 4.1 intro, not the mockup's "Follow the circle."; "Change pattern" in the mockup is not in any document and is left out; while breathing the title is hidden visually, since the line "Breathe · Gentle · 2 min" says it.
- On a 375 x 667 phone, `Start` is in view on the before screen and all controls are in view while breathing. With larger text the page scrolls.

## Step 6: Ground and Body scan

- **Buttons that do not move:** every card (and its swap) or passage is stacked in one grid cell, so the tallest sets the height at any width and text size. Controls that do not apply yet (`Back` on card 1, `Skip this part` before `Start`) are hidden but keep their room. `Start` and `Next` are one button of one width.
- **No `Stop`-free screen, and no extra screen:** Body scan's words before are the first thing in the same stack, with `Start` where `Next` will be. Ground's sixth card ("You're here…") is the frame's closing line above "How was that?".
- **Focus** goes to each new heading, without scrolling. Never on arrival. On `Swap it` it stays on the button and the new words are announced. With a slow pace, focus moves only if it was inside the tool.
- **Slow pace:** 30 seconds a passage; starts after `Start`; stops at "Whole body" ("Stay as long as you like"); does not run while the page is hidden. The choice survives `Again` and is not stored. There is no voice recording.
- `Skip this part` moves on one passage; on the last it ends the exercise. The documents give Body scan no `Back`, so there is none.
- **Words:** swaps are the CONTENT.md 4.3 table (not the single example in DESIGN.md 12.3). "found", in the circles' names ("1 found"), is from `prototype/pages.html`. No passage or prompt is missing.
- The title is hidden visually while a tool runs: the line "Ground · 2 of 5" says it (PAGE-LAYOUTS 5).
- On a 375 px phone Ground's buttons take three rows, with `Stop` on its own.

## Step 7: Timer, Write and sound

- **Storage:** `lib/storage.ts` holds one entry, `localStorage["writing"]` = `{"v":1,"text":…}`, written only by `Keep on this device`. Nothing else in `lib/storage.ts`. The privacy page should say this.
- **Reduce movement choice (step 2) is left where it is:** its inline script reads and writes `localStorage` before first paint and cannot import `lib/storage.ts` without being rewritten.
- **Keeping is a snapshot.** Later typing is not saved until `Keep` is pressed again, and the line under the box says "Not saved…" again. `Clear` empties the box only; `Delete from this device` removes the kept copy and leaves the box as it is.
- **Damaged data** shows an empty box and still offers `Delete from this device`.
- **Warning before leaving** (the browser's own) when the box holds words that are not kept, but never for `Get help now`, other `/help` links, `tel:`, `sms:` or `Stop` (DESIGN.md 4.1 and 4.7 come before 12.3). Those leave at once and the words are gone.
- **How Write ends:** the documents give no button for it. `Next` (CONTENT.md 1) is used to reach "How was that?"; the words are kept in memory and `Again` shows them. **For the reviewer.**
- The box turns spell checking and form helpers off, because some send what is typed to a server. Saved files are `note.txt`, a name that does not say where they came from.
- A starter is added without its "…", after any selected words.
- **Clear** uses the two-step choice only (DESIGN.md says hold or two-step), so `HoldToConfirm` and its extra hold button are not used.
- **Timer:** starts at 5 minutes; `Add 5 minutes` may pass 60. With reduced motion the ring stays whole. The screen is not kept awake (only Breathe asks for that). The choice of length is not stored.
- **Sound:** `components/reset/SoundControl.tsx`, `lib/sound.ts` (Web Audio, loops, 1 s fades, loads only when chosen), `content/reset/sound.json`. To add a recording: put the file under `public/`, fill `file`, `licence`, `source` there and an entry in `content/image-credits.json`; the control then appears in Breathe and Timer. `chime` is the timer's end sound, played only while sound is on. Never tried with a real file.

## Step 8: Home without 3D

- Without JavaScript the nine slips are links to the tools in DESIGN.md 12.1, with `Feeling unsafe? Get help now` under them. With the script they become buttons; the choice is React state only. No address holds a mood: `?minutes=` is a tool length (DESIGN.md 15.3). It does follow that a server log could show which tool was opened.
- Public (chat off): main button `Take a breath`; `Just breathe` left out; `lonely` leads to `Write it down` (and still `Talk to a person`); three rooms, Reset first.
- Wording changed because the documents give none, for a person to check:
  - Public sheet 1: "Take a breath, or just sit here for a minute. …" ("Talk it through, " removed).
  - Public rooms line: "Go wherever feels right today." ("Four rooms. " removed).
  - Workshops room while the list is empty: "Nothing on the board yet. We're still planning." (DESIGN.md 12.4).
  - Sessions room while the waitlist is off: "Real people to talk to are coming soon. The waitlist isn't open yet." (the second sentence is AUTOBUILD.md's), with no `Join the waitlist`. It returns by itself when `features.waitlist` is on.
  - "20 dec · 2:14am" is the pencilled date from `prototype/home.html`.
- Apostrophes in `content/home.json` are curly (DESIGN.md 6.3). `content/copy.ts`, the footer and Help still use straight ones; step 17 should pick one.
- The mood answers are not in `content/approvals.json`: CONTENT.md does not mark them "Needs review". One is a breathing instruction. No id was added.
- Not included: stories section (left out entirely), `Skip the story` (there is no story yet), underline, gel notes, polaroid photos (no licensed photo; two polaroids hold the leaf drawing), landing, hand.
- Pieces around the sheets show from 1101 px; below that only three label strips on sheet edges.
- Room cards are placed with a grid, not absolute positions, so large text cannot make them overlap. HTML order is the phone order, so on wide screens Tab order is not left to right.
- At 320 px with 200% text some long words break in the middle. Nothing scrolls sideways or is hidden.
- Without JavaScript the mood links and Reset room lead to tool pages that need JavaScript to run the exercise. Steps 5 to 7 (or 17) should check each says something useful then.
- Found in step 3, not changed: `.paper-ruled` and `.index-body` use `line-height` in px (32, 30), so text-only enlargement overlaps the lines. Home overrides it in rem; `styles/materials.css` should do the same.
- `IndexCard` is not used for the Workshops room: its `<article>` label replaced the link's name. The same classes are used.

## Step 15: About, policies and error pages

- Assumptions:
  - About is not a policy (DESIGN.md 3.8, 12.6), so it keeps the footer's sticky note. The three policies are `data-quiet`.
  - New wording needing review: "This page isn't ready yet."
  - Lost page labels follow `prototype/pages.html` ("Go home", "Take a breath", "Get help now"). The heading stays one line of `content/copy.ts`, not split as in the mockup.
  - "You're offline. Reset still works, and so do these numbers:" (DESIGN.md 14.2) is split: first sentence as the heading.
  - The server error and offline pages reuse the `/help` wording for the list heading and the emergency sentence, and list every helpline.
  - No "Try again" button on the server error page: DESIGN.md lists only Home, Reset and Get help now.
- `[Use section 3.4.]` is left as written. No `site.json` value fills it: a person puts the reviewed section 3.4 words into CONTENT.md 7 and `policy-text.ts`.
- Privacy copied as written, but it does not match the build in these places (for the legal reader):
  1. Waitlist (what is kept, deletion after 3 or 12 months), Talk it through, mood and exercise answers, and "Keep on this device" are not built yet. Steps 7, 12 and 14 must match the words. Nothing deletes waitlist rows automatically yet.
  2. "The only details we keep are the ones you give us on the waitlist": anyone who emails the team (About says "Talk to us") leaves their address and message with the team and its email provider. No email provider is named under "Who helps us run the site".
  3. A rate limit on the waitlist (DESIGN.md 17.1) keeps IP addresses, which the page says only hosting and database companies see.
  4. Step 16's offline cache stores pages on the device. The page does not mention it.
  5. It mentions "Talk it through", which is off in public while chat is unapproved.
- Accessibility: "We aim for WCAG 2.2 level AA" and "make text bigger without losing anything" were tested only in Chromium (200% text, axe). "Reduce movement in the footer" needs JavaScript.
- About: "take a breath" and "write things down" describe tools not built yet (steps 5, 7). PAGE-LAYOUTS 9 wants a team photo; there is none.
- Offline: "Reset still works" is false until step 16.
- `error.tsx` is a client component, so its code loads with every page: on `/help` the chunks holding the error page words are about 7.8 KB compressed (part was there before, in the step 1 stub). Step 16 should check this against "Help 0 KB beyond the framework".

## Step 9: Home story and intro

- **Camera path** (`lib/home/story.ts`): DESIGN 12.1's travel, depths, perspective, fades and origin are used. The scroll-to-camera mapping is not linear as in the prototype: it drifts slowly around 0%, 50% and 100%, so each sheet can be read at its own size, and travels between, so that sheets change at 30% and 75%. The page itself scrolls natively.
- **One sheet at a time.** A sheet appears only when the one in front has gone, and only that sheet's pieces show. The prototype shows the far ones behind, which puts words over words and pieces over words.
- **The story turns itself off** where a sheet cannot fit: very large text, a phone held sideways, and 320 x 568 in preview (the banner). The visitor gets the still page. On short screens it first tries tighter spacing and smaller headings (`compact`).
- **"Get help now"** stays on screen for the whole of Home while the story runs. In the still page the header scrolls away and back, as before (DESIGN 11.2).
- **Sheet changes of mine, for review:** corner tapes and the rooms strip's tape sit higher (they lay across words); this also changes the still page. Pieces up to 1100 px show as slivers at the sides. No new polaroids, gel notes, heart or second star: photos, gel notes, hand, landing, tilt and underline are step 10.
- **New words:** "Skip the story", "scroll to turn the page", "Tap or press any key to skip" (DESIGN 12.1), in `content/home.json`.
- **Storage:** `sessionStorage["intro-seen"]`. If it cannot be written there is no intro. Step 8's "nothing is stored" test runs with reduced motion, where nothing is written.
- **Step 8 tests:** unchanged but for one line, `test.use({ contextOptions: { reducedMotion: 'reduce' } })`, as the step 8 notes asked.
- **Shared file:** `components/ui/FocusGlide.tsx`. The gliding ring could start beyond the right edge and zoom a phone's page out for 200 ms; its start is now kept inside the page.
- **Flaky under load, not from this step:** "a mood is never sent, stored, logged…" can fail when many tests run at once, on Chromium's warning that Next's preloaded error-page CSS was not used within a few seconds (the preload is on every page). It failed 4 times in 20 with 8 workers and passed 12 of 12 with the default.
- **Speed:** Pixel 7 emulation, CPU slowed 4 times, scrolling the story down and back at 900 px a second, 3 runs: median and worst frame 16.7 and 16.8 ms, no frame over 25 ms, no long task. This is headless Chromium on a fast desktop machine, **not a mid-range phone**; its graphics cost is not slowed at all.

### Problems 1 to 6, 8, 9, 14 and 15 (DESIGN.md 20), for step 10
| # | Evidence |
|---|---|
| 1 | `shell.spec` "Get help now on every page at …"; `story.spec` "no piece covers words" (checks it is on top at every 5%) and "Get help now works during the intro by mouse, touch, keyboard" |
| 2 | `home.preview.spec` "with chat on: the Talk button…"; the button reads "Talk it through" |
| 3 | `shell.spec` "opens by keyboard, closes by Escape, Close and tapping outside…" |
| 4 | `story.spec` "no piece covers words" at 375 x 667 and 375 x 812; `step09-story-build-000-375.png` |
| 5 | `story.spec` "there is no intro, no story…" (no JavaScript) and "ends on its own even if the site’s scripts never arrive" |
| 6 | `story.spec` "shows once per visit and keeps only that it was seen" |
| 8 | `content/home.json` `mood.hand` is "pick one"; `home.spec` "picking pins one slip…"; `step08` screenshots |
| 9 | `home.spec` "picking pins one slip…" (the `role="status"` region is there before any answer) |
| 14 | `story.spec` "turning reduced motion on part way…" and "the Reduce movement switch turns it off…" |
| 15 | `story.spec` "a link on a sheet that is out of sight brings the page to it" and "Tab never lands…" |

## Step 12: Chat

- **Rules chosen where the documents are silent** (for the reviewer):
  - Cycle reflect, ask, offer over messages that name a feeling or topic. On a reflect turn a topic line follows the reflect line; on an ask turn with no feeling ever named, a topic line is used.
  - After level 2: crisis reply once; later messages get only `point-02`, then `point-06`, then no words, always with a `Get help now` link. "Are you real?" and medical questions still get their written answers. No offers, tool links, questions, slips or goodbye.
  - Level 1: a reflect line (if a feeling is named) plus the level 1 line; the second time `point-02` instead; always a `Get help now` link.
  - Message 15: `point-06` instead of the usual reply, with `Get help now`.
  - Two unmatched messages in a row: a fallback without a question, plus `Reset` and `Get help now` links.
  - When a pool is used up: an allow line, then a point line, then links only.
  - "not", "never" and so on within three words before a feeling word drops it. "okay" counts only in phrases such as "I am okay".
  - A goodbye counts only when it is the whole message.
  - Offer lines link to the tool they name (breathe, ground, timer, write, body scan); water, window and shoulders have no link.
- **Gaps for the reviewer** (nothing was written to fill them):
  1. No line for when every suitable line has been used.
  2. No line for later messages after level 2 beyond the two "point to people" lines.
  3. `suggestions` is empty on every reply: the documents give none per reply. After a reply the page offers `Help me breathe` and `I want to keep writing` (DESIGN.md 12.2 example), and they are answered by `offer-01` and an allow line.
  4. `softerSentence` is still missing (step 11).
  5. No words for chat without JavaScript (only `Reset` and `Get help now` links).
  6. Feeling, topic and intent word lists (`content/chat-matching.json`) are the builder's: the documents name the feelings and topics but give no words.
  7. Reply rule "use the visitor's own feeling word": the lines are fixed, so only the feeling's own lines are chosen.
  8. "I'm an automated helper … I can listen and suggest small things" (DESIGN.md 12.2) says "listen"; CONTENT.md limits "I" to what the helper is or can do. Copied as written.
- **Choices where documents differ:** four opening slips (DESIGN.md names four, and also "up to three"); the pencil scribble of DESIGN.md 12.2 is shown while a reply waits (hidden from screen readers, not shown with reduced motion, never before the card or crisis reply); "How this works" opens in place; straight apostrophes, as in the documents.
- **Layout:** card and box form one lowest part. It is pinned to the bottom only while it takes at most 55% of what can be seen; a full card on a phone, large text or an open keyboard let it flow. On iPhone-style keyboards the script follows `visualViewport`; on Android the page resizes (`interactive-widget=resizes-content`).
- In preview `/chat` the full card shows from the start, so on a small phone the box is below the first screen.
- `Save as a text file` writes `note.txt`. `Clear` uses the two-step choice only, and starts a new safety state.
- Leaving with unsent words warns (never for help links). Following a tool link or `Get help now` ends the conversation unless the browser restores the page.
- `[DECIDE]` not acted on: `Leave quickly` (DESIGN.md 12.2), languages (English only).

## Step 13: Workshops

- Past workshops drop out, and "New" and the 7-day cancelled note expire, by the visitor's clock. Without JavaScript the list is as it was at the last build, so rebuild (redeploy) after a workshop ends.
- A cancelled workshop stays 7 days from `cancelledOn`, even if its date passes in that time.
- Loading and error: the list is inside the page, so there is nothing to load. The loading outlines are built and shown on the demo page only; the error card is also the `/workshops` error boundary.
- The intro is "Small group workshops from Empathway." (DESIGN.md 14.3). CONTENT.md 5's "Small groups, simple topics. Come as you are." is "only if the groups really are small", which only the team knows.
- Topics Sleep, Stress, Starting again, Other are the DESIGN.md `[DECIDE]` defaults. Sign-up is the `[DECIDE]` default: a link to an outside booking page, with its name.
- "Book on [site name]" takes the name from each workshop's `bookingSite`.
- Words no document gives, for review (all in `content/workshops-words.json`): the fact labels (What to expect, Camera, Talking, Breaks, Access, Leaving early, Who runs it, How to book, How to cancel), the four camera and talking sentences, "Link to this workshop", "This workshop has been cancelled.", "This workshop has already happened.", "Online", "{minutes} minutes", "{left} of {places} places left", "Full, {places} places", "Nothing here for other topics right now." The empty card's heading and line are DESIGN.md 12.4's sentence split in two.
- Workshop words are not in `content/approvals.json` (CONTENT.md 5 is "Needs facts", not "Needs review").
- The visitor's own time is not shown: no document gives wording for it.

## Step 14: Sessions waitlist

- **Database client:** none added. The adapter (`lib/waitlist/supabase.ts`) is plain `fetch` to Supabase's REST address, written from their documents, **never run against a real project**.
- **Departures from the documents, for review:**
  - The request has two fields DESIGN.md 18.5 does not show: `adult` (the age tick box, required by the server) and `elapsedMs` (the 2 second rule).
  - Sent in under 2 seconds, or without `elapsedMs`: 429 with `Retry-After: 2`, not a silent 202, so nothing unsaved is ever reported as saved. The page waits out the 2 seconds itself. The trap field answers 202, as 18.5 says.
  - No `support_type` column or question (12.5: leave it out at launch). The table adds a check that `delete_after` is at most 12 months after `consented_at`.
  - 17.1 asks for a database user that can only add. The server uses Supabase's secret key, which can do everything. A narrower role is possible and not built.
  - 17.1 names SQLAlchemy; with the one-function option there is none. The body is sent as JSON values, never built into SQL.
- **Rate limit:** 5 an hour per address, held in memory as a salted hash. Each server instance counts alone, and a restart forgets. The address comes from `x-real-ip` or `x-forwarded-for`, which only a host such as Vercel makes trustworthy. Every try from our own page counts, including failed ones. The message says "Please wait a minute." but the wait can be an hour: **for a person to decide.**
- **Words no document gives, for review:** "Tick this box if you’re 18 or over.", "You need JavaScript to join the waitlist.". The done sheet's two links are from `prototype/pages.html`.
- **Closed waitlist:** "We’re not ready yet." (the invitation to leave an email is dropped), "The waitlist isn’t open yet.", the roadmap without "Now", and no page description.
- **"or email us":** shows the contact address from `site.json` as a mail link. While it is `null`, public leaves the words out; preview marks `[contact email]`.
- **Left in:** `[DECIDE]` defaults for age (18) and for the one-function option; the Privacy page's brackets.
- Typed words are not warned about before leaving: `Get help now` must never ask. Following the Privacy link may empty the form.
- **Privacy wording against the behaviour (policy text not edited), for the legal reader:**
  1. "3 months after sessions open" needs a person to run `waitlist_sessions_opened` on that day. It is not automatic.
  2. "12 months after you joined" is automatic only once the pg_cron job is scheduled and running. A paused free project runs no jobs.
  3. The page does not mention that our server holds a scrambled form of the IP address in memory for up to an hour (rate limit).
  4. It says the database company sees technical details such as your IP address. Only our server talks to the database.
  5. Database backups may keep a deleted row for a while. The page does not say.
  6. Also kept: which wording was agreed to, and the deletion date.

## After merging steps 12, 13 and 14

- `content/chat-matching.json` (the word lists that pick a chat reply) now carries `approvedBy` and `approvedOn`, both null. `matchingApproval` in `lib/release/approvals.ts` keeps chat off in public and makes `launch-check` report it until the reviewer signs.
- The error pages' style file was preloaded on every page and never used, because the error boundary wraps every page. Chromium warns about that a few seconds after load, which failed the Home test "a mood is never sent…" whenever a page stayed open long enough. The rules are now in the main stylesheet (`styles/globals.css` imports `errors.css`), with a browser test.
- Waitlist: DESIGN.md 17.1 asks for a database user that can only add. The build uses the secret key. Recorded in `docs/LAUNCH.md` as a must-do before the waitlist opens; the form is hidden while there are no database settings.

## Step 10: Home, hand and polish

- **Added:** the dotted hand (`--dusk` halftone dots, lifting "a good memory" and turning it 12°); polaroids "the sky held on", "slow waves", "tea first", "the window i open first", "still here" with pen drawings; the "things that helped today" note; gel notes, heart and stars; the rose underline on "loud"; rooms that land once and tilt up to 5° towards the mouse; the Reset card's two breaths.
- **No photos or scans:** none with a licence is in the repository. The drawings are inline SVG in `components/home/Drawings.tsx`.
- **Step 9's three weak points:**
  1. The passing sheet: it now grows to 1.13 times at most, lifts 120 px and fades from 120 to 320 px past the camera (DESIGN.md 12.1 says 260 to 580). Its buttons are invisible unless the sheet is at least three quarters there.
  2. A sheet ahead is drawn at a fifth of its true distance, so it arrives at about 0.8 of its size, not 0.44. `[0.2, 60]` became `[0.25, 60]` and `[0.65, 1760]` became `[0.7, 1760]` in the camera path; the dots still change at 30% and 75%.
  3. The extra pieces above, on wide screens only. Phones keep step 9's slivers.
- **Choices where documents differ:** the hand shows from 1101 px, not 900, because nothing narrower has room for it beside the sheet. "notice one thing" is not repeated on sheet 3: the mood check's polaroid already says it. On short screens (820 px high or less) the leaf, postmark, "keep this one" and the heart are left out. The card circle's two breaths take 16 s; the `Reduce movement` switch stops them.
- **Shared files:** none under `components/paper/`, `components/ui/`, `styles/materials.css` or `app/layout.tsx`. `app/page.tsx` gained `RoomMotion`.
- **Tests changed:** `story.spec` checks the hand as decoration too (tighter, nothing loosened). `tests/unit/home-story.test.ts`: the resting state now lists `depth` and `leaving`; two tests added.
- **`web-design-guidelines` on Home:** decorative SVGs are hidden, movement is transform, opacity and clip-path only, and follows reduced motion and the switch. Title Case skipped. No change needed.
- **Weak points left:** at 200% text on a 320 or 375 px phone, "everything" breaks without a hyphen (Chromium on Linux has no hyphenation). Some pieces overlap each other a little, as in a scrapbook. The leaving sheet is faint and large-ish for a short part of the scroll. At very large text the "you are not alone" strip is now hidden.
- **Speed:** 4x CPU throttle, scrolling the story down and back: median frame 16.7 ms, no long task. Frames over 25 ms swung from 3 (412 px) to between 29 and 75 (1440 px) with the same page, with the hand on or off, on a machine at load 30 or more. **Not a usable measurement;** step 17 should repeat it on a quiet machine.

### DESIGN.md section 20, all 18 rows

Screenshots are in `Empathway-screens/` (`step10-*`), outside the repository.

| # | In the prototype | Now | Evidence |
|---|---|---|---|
| 1 | Crisis help only at the bottom | `Get help now` in every header, `/help` | `shell.spec` "Get help now on every page at … px" |
| 2 | "Talk to someone" opens a helper | "Talk it through" | `home.preview.spec` "with chat on: the Talk button…" |
| 3 | No menu below 760 px | `Menu` and drawer | `shell.spec` "opens by keyboard, closes by Escape…" |
| 4 | Sticky note covers a link on a phone | Nothing covers words | `story.spec` "no piece covers words"; `home.spec` "… covers words"; `step10-story-build-000-375.png` |
| 5 | Intro never leaves without JavaScript | Intro only with JavaScript | `story.spec` "there is no intro, no story…", "ends on its own even if the site’s scripts never arrive" |
| 6 | Intro on every load | Once a visit | `story.spec` "shows once per visit…" |
| 7 | Mood answers in handwriting | Body font | `review.spec` "review 7" |
| 8 | "pick one, or a few" | "pick one" | `review.spec` "review 8" |
| 9 | Answer in a hidden region | Region always there | `home.spec` "picking pins one slip…"; a screen reader **needs a person** |
| 10 | Invented quotes and club | Removed | `review.spec` "review 10" |
| 11 | Fonts and a script from elsewhere | Own site only | `review.spec` "review 11"; `fixtures.ts` fails any outside request |
| 12 | 14 links to `#` | Every link goes somewhere | `review.spec` "review 12" |
| 13 | Wood-like desk with joins | Drawn dark card, no joins | `review.spec` "review 13" measures the joins. Whether it looks like card **needs a person**; it is not a scan |
| 14 | Reduced motion checked once | Watched while open | `story.spec` "turning reduced motion on part way…", "the Reduce movement switch…"; `hand.spec` |
| 15 | Focus on hidden sheets | The page goes to the sheet | `story.spec` "a link on a sheet that is out of sight…", "Tab never lands…" |
| 16 | 10 px stamp and ticket text | Only in hidden decoration | `review.spec` "review 16" |
| 17 | Circle never stops | Two breaths | `review.spec` "review 17" |
| 18 | Mark recoloured by a filter | Cream files | `review.spec` "review 18". **Partly:** still WebP, not SVG (step 3), and logo rights unconfirmed |

## Step 16: Speed, search and offline

### How it was measured
- Public production build, `next start`, which compresses with gzip. A host that serves Brotli sends less.
- Lighthouse 13.9.1 (run from the scratch folder, not in `package.json`), Chromium for Testing 161 headless with `--no-sandbox`, its mobile preset: 412 x 823 at 1.75, 150 ms RTT, 1.6 Mbit/s, CPU slowed 4 times. 3 runs a page, median.
- Three modes: **sim** (Lighthouse's default, simulated throttling), **applied** (`--throttling-method=devtools`), and **sim x10** (CPU slowed 10 times, because this machine is very fast: benchmark index about 3,700 to 3,900).
- Desktop-class aarch64 Linux under changing load from other work. **No real phone was used.**

### Before (0450f6a) and after (d668a25)

LCP in seconds, limit 2.5. CLS limit 0.1. Scores are performance/accessibility/best practices/SEO from the sim run; limits 90/95/95/95.

| Page | LCP sim | LCP applied | LCP sim x10 | CLS | JS KB (gzip, as served) | Scores |
|---|---|---|---|---|---|---|
| Home | 3.00 -> 3.05 | 3.70 -> 3.68 | 3.12 -> 3.04 | 0.023 -> 0.022 | 164.6 -> 161.5 | 95/100/100/100 -> 94/100/100/100 |
| /help | 0.91 -> 0.91 | 1.59 -> 1.59 | 0.90 -> 0.90 | **0.108 -> 0.000** | 157.9 -> 156.4 | 97/100/100/100 -> 100/100/100/100 |
| /reset | 0.91 -> 0.90 | 1.60 -> 1.60 | 0.91 -> 0.90 | 0.001 -> 0.000 | 157.9 -> 156.4 | 100/100/100/100 -> 100/100/100/100 |
| /reset/breathe | 1.06 -> 1.05 | 1.65 -> 1.60 | 1.06 -> 1.05 | 0.001 -> 0.000 | 173.9 -> 168.0 | 100/100/100/**91** -> 100/100/100/100 |
| /workshops | 2.95 -> 2.80 | 1.64 -> 1.65 | 2.96 -> 2.90 | 0.003 -> 0.000 | 176.5 -> 173.7 | 95/100/100/100 -> 96/100/100/100 |
| /sessions | 2.71 -> 2.68 | 1.69 -> 1.60 | 2.76 -> 2.83 | 0.009 -> 0.003 | 167.8 -> 166.1 | 96/100/100/**91** -> 97/100/100/100 |
| /privacy | 0.91 -> 0.90 | 1.62 -> 1.60 | 0.91 -> 0.90 | 0.004 -> 0.000 | 157.9 -> 156.4 | 100/100/100/**91** -> 100/100/100/100 |

| Other limit | Before | After |
|---|---|---|
| INP, 200 ms: longest interaction, Pixel 7 emulation, CPU x4, 3 runs, all seven pages | 40 to 88 ms | 32 to 96 ms |
| JS in the script files, gzip level 6 / Brotli: Home (limit 130) | 150.4 / 128.3 | 145.4 / 124.0 |
| Same, `/help` | 145.3 / 123.9 | 142.1 / 121.0 |
| Same, an empty Next 16.5.3 app (the framework) | 136.7 / 116.1 | |
| `/help` beyond the framework (limit 0) | 8.6 / 7.8 | 5.4 / 4.9 |
| Fonts, 150 KB: all four files | 76.9 KB | 76.9 KB |
| First screen of Home, 700 KB (Lighthouse transfer) | 306.3 KB | 310.1 KB |
| Largest picture, 120 KB | 10.3 KB on a page | 35.0 KB (`icon-512.png`, not loaded by a page) |
| Scroll, CPU x4, 900 px/s: worst frame on /, /help, /reset, /about, /sessions | not measured | 16.8 ms, 0 frames over 25 ms, 0 long tasks |

"Usable with none": `/help` is complete without JavaScript (browser tests).

### Still missed
1. **Home LCP** (3.05 sim, 3.68 applied). The heading is first painted at about 1.7 s. When `StoryMotion` sets `data-story`, the first sheet leans (`rotate: -1deg`, `styles/home.css`, `.home-story[data-story] [data-home-sheet='1'] > .paper-wrap`) and Chrome counts `#home-title` again, slightly larger (66,946 to 69,753 px²), at about 3.5 s. With that rotation replaced by `none` the second entry is gone. It happens with the intro already seen too, so it is not time under the intro. **For Home's owner:** apply the three leans only under `.home-story[data-story][data-started]` (once the visitor scrolls), or from first paint under `html[data-motion='full']`. Neither form was tried; only removing the lean was.
2. **Home JavaScript, 130 KB.** The empty framework is 136.7 KB gzip, so no change of ours can meet it with gzip. With Brotli, Home is 124.0 KB and meets it. Vercel was not tried.
3. **`/help` 0 KB beyond the framework.** 5.4 KB gzip is left, mostly the error page and helplines that `app/error.tsx` and `app/global-error.tsx` must have ready on every page. Removing it means an error screen without the written-out numbers. **Owner's decision;** not recommended.
4. **Simulated LCP on /workshops and /sessions** (2.7 to 2.9 s). With applied throttling they are 1.6 s and equal to first paint. On localhost every file arrives before the first frame, and the simulation then seems to count them all as needed for it (an inference: observed LCP and FCP are the same, about 90 ms). No change made. Measure again on the real host.

### What was fixed
- Largest: `/help` layout shift. The fallback fonts named only `Georgia` and `Arial`, which this Linux and Android do not have. Added faces for Times/Liberation, DejaVu and Roboto with measured `size-adjust`. Roboto was measured from a copy of `Roboto-Regular.ttf` found on this machine; Android's heading font (Noto Serif) is not installed here and has no face.
- Error page code was sent twice on every page (once for `error.tsx`, once for `global-error.tsx`). `components/errors/ShareErrorPage.tsx`, drawn (as nothing) by the layout, makes it one copy: 3.2 KB gzip less.
- The grain is not baked: no slow frame measured. Headless graphics are not slowed, so this says nothing about a cheap phone's GPU.

### Offline: what it guarantees
- Server answers: the server's page, asked for again each time (`no-cache`). The stored one is not used.
- Server takes over 4 s, or answers 5xx: the stored copy only if it was fetched under 24 hours ago. An older one is never used in these cases: the browser waits, or shows the server's answer.
- The request fails outright (no network, or the site cannot be reached): the stored copy, **whatever its age**. There is nothing newer to give. Help prints "Checked <date>".
- `/help` and `/offline` are fetched again when over an hour old: on opening a page, on load, on coming back to the tab, on reconnecting, and hourly while open. Not on the way to Talk.
- Never stored: any other page, any address with its query, anything from `/api`, anything typed. `POST` is not touched.
- New version: every build changes `/sw.js`. The browser notices on a visit; the new worker stores all eight pages and their files, then takes over at once. If one file fails it is thrown away, the old one carries on and the next visit tries again. One older cache is kept for pages still open. Open pages are not reloaded.
- A first visit stores 37 files, 396 KB gzip in all (much of it already in the browser's cache from the page itself), after `load`. Someone who loses the network before that finishes has nothing stored.
- Tested in Chromium with a small server in front that cuts the connection and can ship a changed version, plus `setOffline`; the refresh rule with a made-up clock (`tests/unit/offline.test.ts`).
- The CSP is unchanged. Stored pages keep their own headers, so each keeps its own script hashes.

### Search
- Descriptions from DESIGN.md 14.3: Home, Chat, Reset, Workshops, Sessions, Help. **Pages that had none**, and what they use:
  - Breathe, Body scan, Write: a sentence on the page. Ground, Timer: their sentence on the `/reset` card.
  - About, Privacy, Terms, Accessibility: the first sentence shown, else "This page isn't ready yet."
  - 404, 500: the h1. A workshop: its summary.
  - `/sessions` closed and `/chat` off had their descriptions taken out by steps 14 and 12. They now use the sentence on the page ("The waitlist isn’t open yet.", "This isn't ready yet. …"), and the two tests that expected none expect that.
- Help and Talk previews (`og:`, `twitter:`) say only "Empathway". The page's `<title>` and description are unchanged.
- Sharing picture: the cream mark on the desk colour with one strip of kraft tape, drawn from our own CSS. The logo's missing licence is reported for it and the icons.
- No `icon.svg` (DESIGN.md 9.3): the mark has not been traced.
- `robots.txt` lets preview pages be fetched so that their `noindex` is seen; only `/api/` is closed. Preview's sitemap is empty.
- `content/site.json` `domain` is null, so the public sitemap is empty too; launch-check already reports `domain`.

## After merging steps 10 and 16

Measured again on the merged branch (public build, `next start`, Lighthouse 13.9.1 mobile preset, 3 runs, no real phone): Home's largest paint is 2.99 to 3.09 s simulated and 3.66 to 3.69 s with applied throttling. The limit is 2.5 s, so **Home still misses it**.

The cause is not the one in the step 16 notes. Leaning the first sheet only after scrolling starts was tried and changed nothing (3.03, 3.05, 2.96 s), so it was taken out again. What happens:

- The heading is painted with the first paint. In a probe with the processor slowed four times it was counted at 868 ms.
- When the page's script starts, the story switches on and the first sheet becomes `position: absolute`, centred in the stage (`.home-story[data-story] .home-sheet` in `styles/home.css`). On a 412 x 823 phone the heading moves down about 35 px (top 281.6 px to 316.3 px) and is painted again.
- The second paint is counted as one unit taller (374 x 180 against 374 x 179), because it lands on a different part-pixel. Chromium reports a new "largest paint" whenever the same thing is painted larger, so the time jumps to when the script started. Switching off only the `position: absolute` rule removed the second entry; switching off the sticky header, the clipping or `will-change` did not.

So the visitor sees the heading early, and the number reports the later small move. The move itself is real: about 35 px on a phone once the script starts (layout shift 0.022, limit 0.1). The proper fix is for the page before the script starts to put the first sheet where the story will put it, so that nothing moves. That needs the header's height and the fit check before first paint, which is a change to how Home is laid out, not a one-line fix. It was not done. A person should decide whether it is worth it after measuring on the real host.

## Step 17: Full check, part 1 (page checks)

The first prompt of step 17, and "Quality bar" items 3 (ban list and page checks), 4 and 5. Measured on 24 December 2026 on `a5fb2c7` plus this part's changes. Chromium only (desktop and Pixel 7 emulation). **No real phone, screen reader, Safari or Firefox.** The other two prompts (web-design-guidelines, security) were run separately.

### New checks
- `tests/e2e/checks.ts` with `checks.spec.ts` (public) and `checks.preview.spec.ts` (preview): every page and state in both versions, including each Reset tool at start, running, done and "worse", chat after a match on a made-up test word, the form and the demo board. Each state gets: 320, 375, 768, 1024, 1440 px and 200% text (help in view, no sideways scroll, nothing over words); target sizes; the ban list as the browser draws it; calm pages carry no decoration; one primary button a section; axe (serious and critical); keyboard reach and focus ring; storage empty; nothing moving and reading text level under reduced motion; same order of choices on phone and wide; hover and pressed looks.
- The same file walks every link (quality bar 4) and reaches a number without JavaScript (5).
- `tests/unit/ban-list.test.ts`: the ban list items that can be read from source.
- A state added later goes in the lists at the top of `checks.ts`.

### DESIGN.md 22, box by box
| Box | Result | Evidence or what is wrong |
|---|---|---|
| Safety: `Get help now` visible at every size | tested | `checks` "fits at five sizes and 200% text", every state; `shell.spec` |
| Safety: within 2 Tab presses, works with JavaScript off | tested | `checks.spec` "two Tabs and Enter reach Help": 2 on all 18 addresses; `shell.spec` with and without JavaScript |
| Safety: numbers checked in the last 30 days | **needs a person** | `lastChecked` is 2026-12-24, written by the build from official sites. No person has checked (LAUNCH.md) |
| Safety tests for chat all pass | **not met** | `tests/safety` and the chat specs pass with made-up words. The reviewer's messages do not exist: 1 test skipped |
| Replies approved by the reviewer | **needs a person** | launch-check: 126 replies unapproved. Chat is off in public |
| Cover the logo: still only Empathway | **needs a person** | Screenshots `Empathway-screens/step17-public-*.png` and `step17-preview-*.png` |
| Calm: collage moments and empty space | **needs a person** to judge | Measured empty share of the first screen (not text, controls or pictures; blank paper counts as empty). 375 px: 49% (`/reset/write`) to 85%; all but Write and `/help` (61%) are 68% or more. 1440 px: 77% to 95%. Target "about 60%". Calm pages carry no tape, doodle or pin (`checks`) |
| Ban list | tested | Table below |
| Hallmark `audit` | **not run** | Not in `.claude/skills/` (only `web-design-guidelines`). Its rules were not guessed |
| `web-design-guidelines` | part 2 of step 17 | Not run here |
| Reduced motion | tested; "feels calm" **needs a person** | `checks`: every state under reduced motion, every tool to the end, no running animation; `story.spec`, `hand.spec`, `breathe.spec`. The flaky `materials.preview` reduced-motion test from step 3 passed 48 of 48 |
| Every control has all its states (13.2) | **failed** | No hover or pressed look: header logo link; footer links and footer mark; crisis numbers and "More ways to get help"; text links in sentences; the link after "Worse"; `/help` `next-step` link; workshop filter tabs and `.workshops-link`. Listed in `KNOWN_WITHOUT_STATES` in `checks.ts`, so a new one fails the test. Focus rings: all present. Disabled, loading, error, success: tested where a control has them (`materials.preview`, `sessions.preview`, `write`, `chat.preview`) |
| Sizes 320 to 1440 and 200% text, nothing covers text | tested | `checks`, `story.spec`, `home.spec`. The covering test is itself tested with a piece laid over a heading |
| On a real iPhone and Android phone | **needs a person** | Emulation only |
| Keyboard, top to bottom | tested | `checks`: Tab reaches every control, with a ring, not behind the header or chat box |
| One screen reader, top to bottom | **needs a person** | |
| Automated accessibility check | tested | axe in `checks` on every state: 0 serious or critical; `pages.spec` 0 violations of any level |
| Speed limits met | **failed on four counts** | Below |
| Privacy: only our own site; storage empty until chosen | tested | `fixtures.ts` fails any outside request; `checks` storage and cookies empty (only `intro-seen` in `sessionStorage`); `write.spec`, `chat.preview`, `offline.spec` |
| Security: headers, no secrets, dependencies | tested here; full review in part 3 | `pages.spec` headers; `npm audit` 0; `git grep` for key patterns finds none; only `.env.example` is tracked |
| Words read aloud; nothing invented | **needs a person** | |
| No `[DECIDE]` or `[CHECK]` in what visitors see | tested | `check:text` finds only the 24 policy brackets, which public does not show (`policies.spec`) |
| Five questions: one main action; deleting looks different | tested | `checks` (one primary a section; no "Clear"/"Delete" as primary); `write.spec` two steps |
| Five questions: empty states say what next; errors specific | tested | Board: "Try something in Reset" (`workshops.spec`); `sessions.preview` fields named; `chat.preview` empty send |
| Five questions: phone keeps the order of choices | tested, one difference | `checks`, every state. Chat's `Save` and `Clear` move above the first message on phones, as PAGE-LAYOUTS.md 4 says |

### Speed (DESIGN.md 19.1)
Lighthouse 13.9.1 mobile preset, public build, `next start`, median of 3, this machine under load 5 to 8. Not a real phone or host.

| Page | LCP sim / applied, s | CLS | P / A / BP / SEO | JS KB as served (gzip) |
|---|---|---|---|---|
| Home | **3.01 / 3.69** | 0.022 | 94 / 100 / 100 / 100 | 158 |
| `/help` | 0.91 / 1.63 | 0 | 100 / 100 / 100 / 100 | 153 |
| `/reset` | 0.90 / 1.62 | 0 | 100 / 100 / 100 / 100 | 153 |
| `/reset/breathe` | 1.06 / 1.65 | 0 | 100 / 100 / 100 / 100 | 164 |
| `/workshops` | **2.93** / 1.67 | 0 | 95 / 100 / 100 / 100 | 170 |
| `/sessions` | **2.70** / 1.64 | 0.003 | 96 / 100 / 100 / 100 | 162 |
| `/about` | 0.91 / 1.64 | 0 | 100 / 100 / 100 / 100 | 153 |

INP (Pixel 7, CPU x4, 3 runs, seven pages): 40 to 88 ms. Fonts 76.9 KB. First screen of Home about 310 KB. Missed: Home LCP; `/workshops` and `/sessions` simulated LCP; Home JavaScript over 130 KB with gzip (124 with Brotli, step 16); `/help` JavaScript 5.4 KB beyond the framework. Causes are in the step 16 notes.

### Ban list (DESIGN.md 21)
"Drawn" is the computed-style check in `checks` on every state; "source" is `tests/unit/ban-list.test.ts`; "looked" is the builder's own look at the screenshots, which is not a reviewer's.

| Items | Result |
|---|---|
| 1, 4, 5 gradients, gradient text, blobs | None. The only gradients copy paper, tape or a pin, including the ruled lines (`repeating-linear-gradient`, see Conventions). Drawn and source |
| 2, 3, 6 glow, glass, neon | None. Drawn and source. Sage on warm charcoal, looked |
| 7, 8 fonts | Newsreader, Atkinson, Reenie Beanie only (`pages.spec` fonts) |
| 9, 10, 12 to 18 layout | Looked only: no centred hero, pill, three icon cards, bento, numbered steps or counters. Judgement: a person |
| 19 large rounded corners | None over 8 px except circles. Drawn |
| 20, 21 emoji, stock or sparkle icons | None. Drawn and source. Icons are the drawn `Icon` component |
| 22, 23 AI art, testimonials | None: the only pictures are the logo and its icons; `review.spec` 10 |
| 24, 25 shimmer, glowing cursor | None. Looked and drawn |
| 26 fade-up everywhere | One group per screen change. Looked |
| 27, 28 particles, shaders, scroll hijack | None. Source; `story.spec` "scrolls as the page scrolls" |
| 29 random tilt | No `Math.random` in source |
| 30 marquees, carousels, endless motion | None. Drawn and source |
| 31 to 34 words | No stock phrases (source). Placeholder text only in the 24 policy brackets. Tone: a person |

### Quality bar 4: the public version as a visitor
`checks.spec` "every link leads somewhere", at 375 and 1440 px: header, phone menu, footer, page bodies and the links of all nine mood answers. 18 addresses walked. The only outside link is `findahelpline.com` (not followed). No link to `/chat`, no dead link, no empty section, no missing picture; no console error or outside request (`fixtures.ts`).

| Pages | Found |
|---|---|
| `/`, `/help`, `/reset`, five tools, `/workshops`, `/sessions`, `/about`, `/offline`, `/500`, unknown address | Nothing wrong. Three rooms, no Talk, no waitlist form, the board's empty state |
| `/chat` (only by typing it) | "This isn't ready yet." with links to Reset and Help |
| `/privacy`, `/terms`, `/accessibility` | "This page isn't ready yet." under the heading, as step 15 decided, until facts and approval exist. No bracket shown |

### Quality bar 5
- JavaScript off: on each of the 18 addresses, 2 Tabs and Enter open `/help`, then 7 Tabs reach the first number (9 presses and Enter). By pointer: 2 taps (`Get help now`, the number). The footer also has numbers one tap away (`shell.spec`).
- Reduced motion: every page and each tool to the end and through "Worse" (`checks`).

### Fixed in this part
- Touch screens: the footer's `999`, `112` and `More ways to get help` were 38 and 41 px targets crowding each other. `styles/safety.css`, one `@media (pointer: coarse)` rule.

### Left open
1. Hover and pressed looks listed above (visual work: `styles/shell.css`, `safety.css`, `globals.css`, `workshops.css`).
2. The speed misses (owner's decision, step 16).
3. Workshop cards lean by up to 1.1 degrees with their words. DESIGN.md 3 allows cards to tilt (rule 4) and asks for level reading text (rule 3). The check allows 3 degrees on cards only. A person can settle it.
4. Apostrophes are curly on Home and the board and straight in `content/copy.ts`, the footer and Help (noted in step 8). Not changed: the words are copied from the documents.

### Commands, final run
| Command | Result |
|---|---|
| `npm run typecheck` | passes |
| `npm test` | 641 passed, 1 skipped |
| `npm run test:e2e` | 1080 passed, 71 skipped, 0 failed |
| `npm run check:text` | fails: 24 policy brackets |
| `npm run launch-check` | fails: 77 problems, none from tests |

## Step 17: Full check, part 3 (security and privacy)

Run on 2026-12-24 against our own two production builds on this machine, with a stand-in database on localhost. No outside host, no real Supabase project. Chromium only.

**Results after the fixes:** typecheck passes; 633 unit tests, 1 skipped; 726 browser tests, 2 skipped; both builds; `db/test-local.sh` passes; `npm audit` 0.

**Fixed, most serious first**
1. Rate limit read the first `x-forwarded-for` entry, which the sender writes. Behind a proxy that appends, every request could claim a new address. Now the last entry. (`lib/waitlist/handler.ts`)
2. Each IPv6 address counted alone, so one connection (a whole /64) had unlimited tries. Now counted by /64. (`lib/waitlist/limit.ts`)
3. The database request followed redirects, carrying the `apikey` header and the entry with it. Now `redirect: 'error'`. (`lib/waitlist/supabase.ts`)
4. `/_next/image` was open though nothing uses it: anyone could ask the server to resize pictures. Closed with `images.unoptimized`. (`next.config.ts`)
5. C1 control characters (U+0085 is a line break to some mail software), half characters (a real database would answer 503) and, in addresses, invisible characters were accepted. Now refused. (`lib/waitlist/fields.ts`)
6. `application/jsonx` and `application/json-patch+json` were taken as JSON. Now only `application/json`.
7. `/offline`, `/sw.js`, `/api/*` and other addresses with no inline script carried the not-found page's script hashes. Now `script-src 'self'`. (`scripts/csp-hashes.ts`)

Tests: `tests/unit/waitlist.test.ts`; `tests/e2e/security.spec.ts`; `tests/e2e/privacy.spec.ts`, `privacy.preview.spec.ts`, `traces.ts` (service worker on; requests, storage, IndexedDB, Cache Storage, cookies, URL, history state, console searched for made-up words).

**DESIGN.md 17.1**

| Line | Result |
|---|---|
| XSS | Met. `dangerouslySetInnerHTML` only for three fixed scripts in `app/layout.tsx`, `components/home/Intro.tsx`, and JSON-LD with `<` escaped. No `innerHTML`, `eval` |
| Outside code | Met. No page asks another origin for anything (browser test guard); CSP 'self' only |
| CSRF | Met. JSON only, `Origin` must match the host, no cookies, no CORS headers, GET changes nothing. The scheme of `Origin` is not compared; a browser cannot use that (preflight fails) |
| Database injection | **Not met.** No SQLAlchemy (one-function option): values go as JSON to Supabase's REST address, never into SQL text. **The server uses the secret key, which can do everything in the project, not a user that can only add** |
| Flooding | Met with limits: 5 an hour, 429 with `Retry-After`. Memory only, per server instance, forgets on restart. Relies on the host setting `x-real-ip` / `x-forwarded-for` |
| Robots | Met. Trap field and 2 seconds. The time is what the browser says, so a script written for this site passes both |
| Email injection | Met. Line breaks and control characters refused in every field, in the server and the table |
| Leaked secrets | Met for the tree and history (no key, token, password or database address found). Environment only; nothing named SUPABASE or the key in browser files. **Person:** GitHub secret scanning. No automatic scan before a push |
| Weak dependencies | Lockfile and `npm audit` on pull requests: met. No Python, so no `pip-audit`. **Person:** Dependabot alerts. Only DESIGN 18.1 packages and test tools |
| Supabase open | Met in SQL: RLS on, no policies, public roles revoked from table and functions (tested on local Postgres 16). **Person:** prove on the real project |
| Error details | Met. Fixed answers; the only log line is "waitlist: the database did not take an entry", also when the database's error quotes the row |
| Site copied | **Needs a person:** close domain names, two-factor sign-in |

**DESIGN.md 17.2:** every header is present with the written value on every page type, 404, `/sw.js`, `/api/*`, fonts, pictures and build files, in both builds; preview answers carry `noindex, nofollow`. CSP: hashes instead of a nonce (step 1), each page's hashes exactly match its inline scripts, no `unsafe-inline`/`unsafe-eval` in `script-src`, `connect-src` without the unused api host. Two exceptions, left:
- Next.js's own 308 for a trailing slash (`/help/`) has no headers. The `Location` is always a path on this site.
- An address differing only in capitals (`/HELP`) answers 404 with the CSP of `/help`, so that 404 page's scripts are blocked (header rules ignore capitals; pages do not). It fails closed; links and numbers work. `experimental.caseSensitiveRoutes` would likely fix it; not tried, being experimental.

**17.3:** not applicable, there are no accounts.

**Nothing typed leaves the browser:** confirmed for Home's mood check, the five Reset tools, chat in preview (both pages) and the waitlist form before sending. The only copy is Write's `localStorage["writing"]`, and only after `Keep on this device`. The worker stores its eight pages and their files; never `/chat`, `/api`, a query or a body. By design, and not typed words: a workshop topic and card are in the URL (`?topic=&open=`), and the page a mood link leads to is seen by the server like any visit.

**Other checks:** no `target=_blank`; no open redirect; no visitor value in a response header; no source maps; `.env*` ignored, only `.env.example` in history; workshop links must be `https://`. Service worker scope is the whole site: a script injected on this origin could rewrite the stored Help page, so the CSP is what protects it.

**Left open**
- A database user that can only add (see LAUNCH).
- Anyone can use up the 5 tries of people sharing their address (school, office, mobile network). The message says "wait a minute"; the wait can be an hour.
- Without a proxy that sets the address headers (bare `next start`), a sender chooses its own address and the limit does not hold.
- No limit across all addresses: many addresses can fill the table with made-up entries, since there is no confirmation email.
- Text is stored as typed: a name such as `=HYPERLINK(...)` would run if the list were exported and opened in a spreadsheet.

## Step 17: Full check, part 2 (looks and interface)

Done: every public and preview page and state looked at, at 320, 375, 768, 1024 and 1440 px, with 200% text on the main pages, twice. web-design-guidelines rules applied (Title Case rule skipped).

Changes:
- Phone numbers no longer split over two lines; 999 and 112 buttons on /help no longer overflow at 200%.
- Home: tablet rooms set side to side; small pieces on the still page from 961 to 1100 px; Sessions ticket text darker; soft hyphen in "everything" and "Workshops" for very large text; first sheet sits where the story puts it before the script runs.
- Workshops empty board, error page links, offline header, footer links, Breathe lengths, Body scan controls, Chat links: phone and tablet layout fixes.
- Hover and pressed looks for header and footer mark, footer links, text links, `.after-link`, `.next-step`, `.workshops-tab`, `.workshops-link`.
- Sharing picture redrawn from the site's own papers, pen drawings and mark.

Left open:
- Crisis numbers and "More ways to get help" (panel, note and one-line card) have no hover or pressed look: DESIGN.md 13.2 does not say what they should look like. Keep those lines in KNOWN_WITHOUT_STATES.
- Story at 375 to 1024 px: decoration shows only as narrow slivers at the screen edges.
- Straight and curly apostrophes are mixed; both come from the documents and tests compare them.
- Reset, "Worse" after Ground: the approved reply suggests looking around the room, which is what Ground just did. Wording not changed.
- Ground and Body scan controls take three rows at 320 px.
- Chat preview at 320 px: Save and Clear stack at the right.

## After the three step 17 reviews

All three parts are merged (`5edd1a5` page checks, `build/step-17-security`, `build/step-17-looks`). On the merged branch: typecheck passes; 645 unit tests pass, 1 skipped; 1095 browser tests pass, 71 skipped (checks that run on one screen size only); `launch-check` fails with 77 problems, none from tests.

- `KNOWN_WITHOUT_STATES` in `tests/e2e/checks.ts` now lists only the crisis links (999, 112, "More ways to get help", the helpline link in the one-line card). Everything else has hover and pressed looks and the check passes for them. DESIGN.md 13.2 does not say what a crisis link looks like when pressed, so a person decides.
- Home's first sheet now starts where the story puts it (motion allowed, window at least 740 px tall), so nothing moves when the story switches on. Measured on the merged public build (`next start`, Lighthouse 13.9.1 mobile preset, 3 runs, machine busy, no real phone): largest paint 1.71, 1.74, 1.73 s with applied throttling (was 3.66 to 3.69) and 3.08, 2.99, 3.02 s simulated (unchanged); layout shift 0.008 (was 0.022). A probe with the processor slowed four times now sees one "largest paint" entry, at 852 ms, where there were two. The simulated figure is Lighthouse's estimate from the page's scripts, not something it watched happen; measure on the real host.
- `docs/LAUNCH.md` is now the one-page ordered list AUTOBUILD asks for. The full list that each step added to is `docs/LAUNCH-DETAILS.md`.
- On Vercel, preview deployments are the Preview version only if `SITE_MODE=preview` is set for the Preview environment (`resolveSiteMode` in `lib/site-mode.ts`). Without it they are Public builds on a preview address. This is in `docs/LAUNCH.md` step 7.

Quality bar (`docs/AUTOBUILD.md`): items 1 and 2 are in "Step 17: Full check, part 2"; items 3, 4 and 5 are in "part 1"; the security prompt is "part 3". Not met, and not possible without people: anything needing a real phone, Safari, Firefox, a screen reader or test users.

## After the first pull request check

The check on GitHub failed on one unit test, `tests/safety/safety.test.ts` "stays quick with 2,000 characters of single letters": 1,679 ms against a limit of 500 ms. It passes on a fast machine, which is why no step saw it.

The test was right. `starts` in `lib/chat/safety.ts` read on from every word to the end of the message when the words were one repeated letter, because repeated letters collapse and the run never grows past the longest phrase: about a million steps for 2,000 characters, for each of three lists and two readings. It now works from the last word back and reuses the answer for the next word when a word adds nothing to it. The same message takes about 4 ms here. What it finds is unchanged: a new test compares it with the plain word-by-word method on 400 made-up streams, and fails if the shortcut is broken (tried). No phrase list, wording or threshold changed, and the limit in the test is still 500 ms.

The second run of the check passed the unit tests and was then stopped by the workflow's own 20-minute limit, with 1,092 of 1,166 browser tests run (2 at a time on the runner; the suite grew by about 380 tests in step 17). One had failed: `review.spec.ts` "review 13: the desk has no join…" on the phone project. The stop cut off its message, so the cause is a judgement: on that project a picture has 2.6 dots per CSS pixel, so lines 600 and 1200 of the picture were not the tile's joins and the test compared arbitrary lines. It now takes its picture in a context with one dot per pixel on every project; the assertion is unchanged. The limit in `.github/workflows/checks.yml` is now 45 minutes.

## Getting a preview link

Asked for after the build: a preview link first, with the Empathway team connecting hosting from GitHub themselves. Nothing was deployed by the build.

- `empathway.life` is registered at GoDaddy (name servers `ns59` and `ns60.domaincontrol.com`) and serves GoDaddy's parking page. The repository has no Pages site, no deployments and no branch protection.
- `vercel.json` (new) sets `framework: nextjs` and `buildCommand: npm run build`. The framework is set because Vercel picks its preset from `main` at import, and `main` has no Next.js app.
- `resolveSiteMode` (`lib/site-mode.ts`): a Vercel preview deployment with no `SITE_MODE` is now the preview version, so a branch address shows the banner and is `noindex` without anyone setting a variable. Production is still always public, and `SITE_MODE=public` still forces public. Unit tests cover each case.
- Checked on this machine only, by building with `VERCEL=1 VERCEL_ENV=preview` (preview version, banner, `noindex`, 21 `sha256-` values in the Help page's policy, `/chat` and `/dev/materials` open) and with `VERCEL_ENV=production` (public version). **Not tried on Vercel itself.**
- Steps for the team are at the top of `docs/LAUNCH.md`. Read from Vercel's documents on 2026-12-24: `buildCommand` in `vercel.json` overrides the project setting; the first deployment of a new project is always a production one; a deployment can be made for a branch from Deployments, Create Deployment; new projects protect preview addresses with Vercel Authentication, and a shareable link lets others in.

## The third pull request check: review 13 raced the page

After the preview-link commit the check failed on one browser test, `review.spec.ts` "review 13: the desk has no join…", this time on the desktop project (a line differing by 18.3 against a limit of 11.2). The earlier judgement about dots per pixel was not the whole cause.

The real cause, reproduced here by slowing the processor 8 times: the test emptied the page's body to photograph the bare desk, and on a slow machine the page's script started afterwards, found the body empty (React error 418) and drew the whole page again. The picture was then sometimes of the page. On a fast machine the script had already finished, so it never showed here.

The test now runs in a context with JavaScript off, checks that the body is still empty when the picture is taken, and checks that the texture really is in the picture (a blank one would have passed). The join assertion is unchanged. The desk itself measures the same as before: joins 4.0 to 4.8 against neighbouring lines of 4.3 to 6.6.

## Merging before launch: the production guard

Asked for after the build: take the pull request out of draft and merge it if that is safe. On its own it was not: a host publishes `main` as the public site, and the first deployment of a newly imported Vercel project is a production one, so merging would have put the public version online the moment hosting was connected, with the release check still failing.

Made safe this way:
- `lib/release/gate.ts` (new) holds the release check's sections, apart from the tests. `scripts/launch-check.ts` and `scripts/build.ts` both use it, so they cannot disagree.
- `scripts/build.ts`: when `VERCEL_ENV` is `production`, the build runs those sections after building and exits with an error while any problem is left ("Stopped: 77 problems. Nothing is published."). No setting skips it. Preview deployments, the pull request check and builds on a computer are not held back.
- Tried here with Vercel's settings imitated: production stops with the 77 problems and exit code 1; preview builds. Not tried on Vercel itself.
- Consequence for the team: the launch is no longer "merge the pull request". It is the first production build that passes, so the last missing fact or approval should be merged on the day they mean to launch (`docs/LAUNCH.md` section 7).
- Found while doing this: the release check counts the chat approvals even when chat is off, so the public site cannot launch without them. `docs/AUTOBUILD.md` words that condition as "chat is on but its replies or phrase lists are not approved". Left as built and written in `docs/LAUNCH.md` section 6 for a person to decide; the check was not loosened.
