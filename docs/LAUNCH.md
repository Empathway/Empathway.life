# Launch: what people must do, in order

The site is built but must not be published yet. `npm run launch-check` fails with 77 problems, all missing facts and approvals, none from tests. That is correct. Never edit the check to make it pass, and never fill in an approval for someone else. Every task below has its full detail in [LAUNCH-DETAILS.md](LAUNCH-DETAILS.md).

Two versions exist. **Public** is what visitors get: chat is off, the waitlist form is hidden, three policy pages say "This page isn't ready yet." **Preview** shows everything, with a banner, and is hidden from search engines.

## 1. Decide (owner)
- **Logo:** who drew it and may Empathway use it? Fill `licence` for the pictures made from the mark in `content/image-credits.json`.
- **Address:** is `empathway.life` bought, and by whom? Put it in `content/site.json`, `domain`.
- **Hosting:** check that Vercel's free plan allows this use, and that Supabase's free plan will not pause (DESIGN.md 18.2 `[CHECK]`).
- **The dotted hand on Home:** show it to five people. If one finds it unsettling, set `SHOW_HAND` to `false` in `components/home/DottedHand.tsx`.
- Countries, heading font, how people book workshops: see "Decide" in the details.

## 2. Fill in the team's facts
- `content/site.json`: every `null` (`legalName`, `country`, `contactEmail`, `team.*`, `reviewer.*`, `helplineChecker`, `minimumAge.waitlist`, `hosting.*`, `database.*`, `privacy.lastUpdated`, `terms.*`, `accessibility.*`). These replace the 24 square brackets on About, Privacy, Terms and Accessibility.

## 3. Check the helplines by hand
- Open every `source` link in `content/helplines.json`, check each number, keyword, hour and cost, then set `lastChecked`. The build read them from official sites on 2026-12-24; no person has checked. Repeat every month. Do not ring or text the lines to test them.

## 4. Reviewer approvals
- Exercises and help wording: read each in the Preview version, then fill `approvedBy` and `approvedOn` for its entry in `content/approvals.json`.
- The nine mood answers in `content/home.json`, and the wording the builders had to write (listed per step in the details).
- Privacy and Terms: someone with legal knowledge reads them, including the mismatches listed in the details, then signs `privacy` and `terms` in `content/approvals.json`.

## 5. Try it with people and real devices
- A real iPhone and a real Android phone: Home and its story, `Get help now` with JavaScript off, each Reset tool to the end, airplane mode.
- One screen reader (NVDA, VoiceOver or TalkBack) on every page, top to bottom.
- Five test users: "find a number to call", under 10 seconds each. Never test with people in crisis.
- Read every visible word aloud. Only Chromium on a computer has been used so far.

## 6. Optional parts, each off until done
- **Chat:** the reviewer supplies the crisis phrase lists (`content/chat/safety.json`), 200 test messages (`tests/safety/reviewer/messages.json`), and signs every reply (`content/chat/*.json`) and the word lists (`content/chat-matching.json`). Read `docs/REVIEWER-CHAT-SAFETY.md` first. Three people must each say it is not a person.
- **Workshops:** add real ones to `content/workshops.json`.
- **Waitlist:** follow "Open the waitlist" in the details, in order. First give the server a database user that can only add rows (DESIGN.md 17.1); the build uses the all-powerful key, so do not set the database settings on the public site until then.

## 7. Publish
1. Run `npm run launch-check` until it passes.
2. In Vercel, import this repository. Under Settings, Build and Deployment, override the Build Command with `npm run build` (never plain `next build`: the pages would have no working scripts). Under Settings, Environment Variables, add `SITE_MODE` = `preview` for the Preview environment only. Vercel then publishes `main` as the Public version (a production deployment is always Public, whatever is set) and every other branch and pull request as the Preview version.
3. Add the waitlist's settings, if used, as Production environment variables only. Never put them in a file here.
4. Merge the pull request into `main`. That push is the launch.
5. On the live site: open `/help`; check there is no "Preview" banner and no console error; check the `Content-Security-Policy` header has `sha256-` values; join the waitlist six times from one connection (the sixth must be refused); run Lighthouse (mobile) on Home.

## 8. Go back
- In Vercel, on the project page, press **Instant Rollback** on the Production Deployment, pick the earlier version, and confirm. On the free plan only the version immediately before can be chosen.
- After a rollback Vercel stops publishing new pushes. Turn that back on by promoting a deployment (Deployments, the three-dot menu, **Promote to Production**, or `vercel promote`).
- Or revert the merge commit on GitHub and let Vercel publish the result.
- Try a rollback once on a test project before launch day, and turn on two-factor sign-in for the domain, hosting, database, GitHub and email.
