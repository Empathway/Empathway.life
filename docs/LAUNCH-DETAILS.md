# Before launch: every task, in detail

The short ordered list is `docs/LAUNCH.md`. This file holds every task the build steps left for a person, one line each, with the exact place to look. `npm run launch-check` lists what is still missing.

## Supply facts and approvals
- Team facts: fill every `null` in `content/site.json`.
- Reviewer: approve the wording and fill `approvedBy` and `approvedOn` in `content/approvals.json`.
- Reviewer: check the "Worse" screen (preview, `/reset/frame-demo/breathe`, press `Next`, then `Worse`) and the same on `/reset/frame-demo/ground`, before approving `after-exercise` in `content/approvals.json`.
- Reviewer, chat: fill `level2`, `level2AboutSomeoneElse`, `level1`, `softerSentence`, `spellingVariants`, `expansions`, `approvedBy` and `approvedOn` in `content/chat/safety.json` (read `docs/REVIEWER-CHAT-SAFETY.md` first).
- Reviewer, chat: write or approve at least 100 level 2 and 100 ordinary messages in `tests/safety/reviewer/messages.json`, fill its `approvedBy` and `approvedOn`, run `npm test`, and review every false alarm it lists.
- Reviewer, chat: approve the crisis card wording listed in `docs/REVIEWER-CHAT-SAFETY.md`.
- A person with NVDA, VoiceOver and TalkBack: on `/crisis-card-demo` in preview, check that the card is read out at once and focus stays in the box.
- After the first real values go into `content/site.json`, delete the test "no team fact has been filled in" in `tests/unit/base.test.ts`.
- The reviewer reads the nine mood answers in `content/home.json` (`mood.moods[].answer`), and says whether they need an entry in `content/approvals.json`.
- Check the four wording changes in the step 8 notes (`content/home.json`: `leadWithoutChat`, `rooms.leadWithoutChat`, `workshops.textNone`, `sessions.closed`).
- Fill `content/site.json`: `legalName`, `country`, `contactEmail`, `team.*`, `reviewer.*`, `minimumAge.waitlist`, `hosting.*`, `database.*`, `privacy.lastUpdated`, `terms.lastUpdated`, `terms.law`, `accessibility.*`. These fill the brackets on About, Privacy, Terms and Accessibility.
- Replace `[Use section 3.4.]` in `docs/CONTENT.md` section 7 and `content/policy-text.ts` with the reviewed words of section 3.4.
- Someone with legal knowledge reads Privacy and Terms (preview), including the mismatches in the step 15 notes, then fills `approvedBy` and `approvedOn` for `privacy` and `terms` in `content/approvals.json`.
- Test Accessibility claims for real, then fill `accessibility.testedWith`, `testedOn` and `knownProblems` in `content/site.json`.
- Check the new line "This page isn't ready yet." (`content/policies.ts`).
- Reviewer: approve or change every line in `content/chat/feelings.json`, `topics.json`, `shared.json`, `how-this-works.json` (`approvedBy`, `approvedOn`), after filling `content/chat/safety.json` (docs/REVIEWER-CHAT-SAFETY.md).
- Reviewer: check the rules and the eight gaps in the step 12 notes, above all what happens after level 2 (`lib/chat/conversation.ts`, `AFTER_CRISIS`) and the word lists in `content/chat-matching.json`.
- Ask three people to use `/chat` in preview and say whether it is a person. All three must say it is not.
- Add real workshops to `content/workshops.json` (fields: `lib/workshops/types.ts`; `startsAt` with the offset, such as `2027-07-15T19:00:00+01:00`, and `timeZone`). Set `leaveAnyTime: true` only if the person running it agrees to the line. Redeploy after each one ends.
- Decide the topics and how people book (DESIGN.md 12.4 `[DECIDE]`).
- If the groups really are small, change `intro` in `content/workshops-words.json` to "Small groups, simple topics. Come as you are."
- Check the workshop wording listed in the step 13 notes.
- The reviewer reads and signs the word lists that pick a chat reply (`content/chat-matching.json`, `approvedBy` and `approvedOn`). The builder wrote them; chat stays off in public until they are signed.
- Put the site's address in `content/site.json`, `domain` (for example `example.ie`). Until then there is no sitemap, canonical link or sharing picture in message previews. After deploying, open `/sitemap.xml` and paste a Help link into a message to check the preview.
- Run Lighthouse (mobile) on the deployed site, above all JavaScript on Home (limit 130 KB; needs Brotli) and LCP on Home, `/workshops` and `/sessions`.
- Privacy reviewer: the policy says nothing about pages kept on the device. The fact to add to `docs/CONTENT.md` section 8 and `content/policy-text.ts`: "On your first visit to any page except Talk it through, your browser keeps a copy of the Help page, the offline page, the Reset pages and their files, so that they work without a connection. It holds nothing you type. It stays until you clear this site's data." (The wording is the builder's draft; the reviewer writes the final words.)
- Say who confirms the logo's licence (`content/image-credits.json`, `licence` on the seven pictures made from the mark).

## Check the helplines (before launch, then every month)
- A person opens each `source` and `otherSources` link in `content/helplines.json` and checks every number, keyword, hour and cost, including 999, 112 and the Text About It fallback 086 1800 280. Then update `lastChecked`. No check has been made by a person yet. Do not ring or text the lines to test them.
- Who checks each month: undecided. Put the name in `content/site.json`, `helplineChecker`.
- Text About It: its home page says "Text TALK to 50808", while its own buttons and the HSE say HELLO. The site uses HELLO; confirm with them.
- 999 and 112: gov.ie refused automated reading, so the sources are the HSE and 112.ie. Check the gov.ie page by hand.
- Childline: the operator (ISPCC) says "up to and including the age of 18"; DESIGN.md 4.4 says "under 18". The site uses the operator's words.

## Try on real devices
- A phone with JavaScript off: from several pages press `Get help now`, and check that a `Call` and a `Text` button open the dialler and the message app with the right number and word (iPhone and Android). Do not send or call.
- iPhone Safari, Firefox, and a screen reader (VoiceOver, TalkBack, NVDA): header, phone menu, footer and `/help`.
- A person compares `/dev/materials` (preview) with `prototype/home.html` and says whether it looks as handmade.
- On a real iPhone and Android phone, open `/dev/materials` (preview): tap the slips, press and hold `Hold to clear` (no text menu should appear), and check that scrolling stays smooth.
- With a screen reader, try the `Clear…` path, the form errors and the status messages on `/dev/materials`.

- With NVDA, VoiceOver or TalkBack: on `/reset/frame-demo/breathe` (preview), press `Next` and `Worse`; check the question is read, then the reply and the numbers.

- Breathe, on a real iPhone and Android phone (`/reset/breathe`): do the full 2 minutes and say whether it felt calm (step 5's "Done when"; no person has done this). Check that the screen stays on, that `Vibration` buzzes on Android, and that `Stop` and `Get help now` work throughout.
- Breathe, with NVDA, VoiceOver or TalkBack: only the words In, Hold and Out are read, once each, and `Screen reader words: off` stops them.
- Reviewer: approve the Breathe wording (`content/reset/breathe.json`) with `breathe` in `content/approvals.json`, including the builder's labels `screenReaderWords`, `vibration`, `on`, `off`.

- Ground and Body scan, on a real phone (`/reset/ground`, `/reset/body-scan`): finish both with eyes half closed, pressing only one place (step 6's "Done when"; no person has done this). With a screen reader, check that each new card and passage is read once, and that `Swap it` reads the new words.
- Reviewer: approve `content/reset/ground.json` (`ground`) and `content/reset/body-scan.json` (`body-scan`) in `content/approvals.json`. The "Worse" reply reads oddly straight after Ground (see the `frame-demo/ground` line above); it has not been changed.

- Timer and Write, on a real iPhone and Android phone: run a timer with the phone locked and unlocked; in Write, use `Keep on this device`, `Delete from this device` and `Save as a text file`, try private browsing, and check the warning on closing the tab (iPhone Safari does not show it).
- Reviewer: approve `content/reset/timer.json` (`timer`) and `content/reset/write.json` (`write`) in `content/approvals.json`. Decide whether Write should end with `Next` and "How was that?"; no document gives it an ending.
- Whoever writes the privacy page: Write stores the text on the device under `writing`, only when asked.
- Sound (optional): recordings we own or CC0, under 1 MB each, for `content/reset/sound.json` (`sounds`, `chime`). Until then there is no sound control.
- A person looks at Home (public and preview) on a real iPhone and Android phone and says whether they are happy to launch it.
- With a screen reader, go through Home: the sheets, choosing a mood (is the answer read out?), and the three or four room links.
- On a real phone, after step 16, turn on airplane mode and open a page not visited before: the offline page shows and its numbers open the dialler.

- Home story, on a real mid-range iPhone and Android phone (`/`, step 9): scroll the whole story down and back with a thumb, fast and slow, and say whether it is smooth (step 9's "Done when"; only a slowed-down desktop browser has been measured). Check that nothing jumps when the address bar hides, that `Skip the story` works, and that the intro can be tapped away and `Get help now` tapped during it. Do the same in Firefox and Safari.
- With a screen reader, on `/` with movement on: all three sheets are read, and Tab brings each link into view.
- Someone who gets motion sickness, or is tired, tries the story and says whether it is too much (`/`).
- **The dotted hand (step 10's "Done when"; nobody has done this):** show it to five people (`/` on a screen at least 1101 px wide, scroll to the second sheet). If even one finds it unsettling, remove it: set `SHOW_HAND` to `false` in `components/home/DottedHand.tsx` and rebuild.
- A person looks at Home's drawings (the polaroids, the hand, the underline, the landing cards) and says whether they read as handmade, and whether the desk looks like dark card rather than wood (`step10-*` screenshots). Real photos, if any: add them with a licence in `content/image-credits.json`.
- Whoever checks the privacy page: Home keeps one entry, `intro-seen`, in `sessionStorage` until the tab closes, so the intro shows once (DESIGN.md 12.1). DESIGN.md 16's table and `content/policy-text.ts` do not list it.
- On a real iPhone and Android phone: open the keyboard on `/chat`; the box, `Send` and `Get help now` stay in view, also after the card appears.
- With VoiceOver and TalkBack: are new replies read, is the card announced, does focus stay in the box?
- With a screen reader and a real phone: filter, open a card, press Back, and open one workshop's page.
- iPhone and Android phone: open the site, wait ten seconds, turn on airplane mode, then open `Get help now` and run each Reset tool to the end. Also close the browser and try again. No real phone has done this.
- On a cheap Android phone, on an iPhone in low power mode: scroll Home and use each tool; report any stutter (DESIGN.md 19.1).

## Look, listen and read (step 17)
- Cover the logo on the screenshots or the running site (`/`, `/reset`, `/workshops`, `/sessions`, `/chat` in preview): could it still only be Empathway? Also say whether each screen feels calm, with one collage moment at most.
- One screen reader, every page and tool from top to bottom (`docs/BUILD-PROGRESS.md`, step 17).
- Read every visible word aloud, public and preview, and say that nothing in it is made up.
- Ask 5 test users to "find a number to call" and time it: under 10 seconds each. Do not test with people who are in crisis.
- A person looks at Home, Help and the story on a real iPhone (Safari) and a real Android phone, also with large text.
- Reviewer: decide the hover and pressed look for the crisis numbers and "More ways to get help" (DESIGN.md 13.2 does not say). Until then they have none, and `KNOWN_WITHOUT_STATES` in `tests/e2e/checks.ts` lists them.
- Reviewer: read the "Worse" reply after Ground and say whether it should differ.
- Team: choose straight or curly apostrophes and apply the choice to `docs/CONTENT.md` and the site together.

## Open the waitlist (step 14)

Waitlist, in this order (the form stays hidden until step 4):
1. Create a Supabase project in an EU region (check the plan: free projects may pause, and a paused project deletes nothing). Fill `database.*` and `minimumAge.waitlist` in `content/site.json`, and do the data protection impact assessment (DESIGN.md 16).
2. SQL editor: run `db/001_waitlist.sql`. Turn on the pg_cron extension and run `db/002_daily_deletion.sql`.
3. Prove the public key cannot read it. With the project's **publishable (anon)** key: `curl -i "$SUPABASE_URL/rest/v1/waitlist?select=*" -H "apikey: $PUBLISHABLE_KEY"`. It must answer with a permission error (401 or 403), never rows. Do the same with `-X POST "$SUPABASE_URL/rest/v1/rpc/waitlist_delete" -H 'content-type: application/json' -d '{"p_email":"a@example.invalid"}'`: refused.
4. On a private test deployment (not the public site), set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (the secret key) as server environment variables and rebuild. Never put them in a file in the repository.
5. Join with a test address of your own. Check the row in the Table editor. Join again: same message, still one row. Then `select public.waitlist_delete('that address');` must answer 1.
6. Add a row dated in the past and check the next morning that it has gone: `insert into public.waitlist (email, consent_version, consented_at, delete_after) values ('old@example.invalid','waitlist-v1', now() - interval '13 months', current_date - 40);` then `select * from cron.job_run_details order by start_time desc limit 3;`
- On the day sessions open: `select public.waitlist_sessions_opened('YYYY-MM-DD');` once, send the email in CONTENT.md 6, and set `WAITLIST=off`.
- Delete-on-request: someone watches the contact address and runs `waitlist_delete` within one month.
- Turn on GitHub secret scanning. Set a weekly check that the database is awake.
- **Before the waitlist opens:** give the server a database user that can only add to the waitlist table (DESIGN.md 17.1). The build uses the secret key, which can do everything. Until this is done, do not set the database settings on the public site.
- The rate limit counts on each server instance separately and forgets on restart, and its message says "Please wait a minute." when the wait can be an hour. Decide whether that is good enough.
- Host the site behind a proxy that sets `x-real-ip` or `x-forwarded-for` itself (Vercel does, by its documents; check after deploying: six joins from one connection, the sixth must be refused even with a made-up `X-Forwarded-For`).
- Before exporting the waitlist to a spreadsheet: import every column as text, so that nothing typed runs as a formula.
- The repository's commit history shows contributors' email addresses, including a university one. Anyone who minds should set GitHub's private address for later commits.


## Accounts and hosting
- GitHub: turn on secret scanning and Dependabot alerts (Settings, Code security).
- After the first deployment: open `/help`, and check in the network panel that the `Content-Security-Policy` header has `sha256-` values and the page has no console errors.
- After the first deployment: check that the production site shows no "Preview, not open to the public" line.

## Decide
- Logo: who drew `prototype/assets/logo-mark.png`, and may Empathway use it? Then fill `licence` for `logo/mark-cream.webp` and `logo/mark-cream-299.webp` in `content/image-credits.json`.
- Countries: Ireland only, then findahelpline.com (DESIGN.md 4.4 [DECIDE]).
- Heading font: Newsreader is used, because Gambetta's licence does not allow its files in a public repository (`docs/BUILD-PROGRESS.md`). Keep it, or ask Indian Type Foundry for permission.
- Hallmark `audit` skill (DESIGN.md 22): install after reading its licence, or drop that check.
- Home's speed: after step 17 the first sheet no longer moves when the story switches on. Largest paint now measures 1.7 s with applied throttling (limit 2.5 s) but still about 3.0 s in Lighthouse's simulated mode. Measure on the real host before deciding whether more is needed (`docs/BUILD-PROGRESS.md`, "After the three step 17 reviews").
