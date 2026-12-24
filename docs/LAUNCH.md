# Launch: what people must do, in order

The site is built and merged into `main`, but it is not published and must not be yet. `npm run launch-check` fails with 77 problems, all missing facts and approvals, none from tests. That is correct. Never edit the check to make it pass, and never fill in an approval for someone else. Every task below has its full detail in [LAUNCH-DETAILS.md](LAUNCH-DETAILS.md).

**Nothing can publish the public site early.** A production build (the one a host makes from `main`) runs the same check and stops with the list while anything is missing, so the host publishes nothing. Builds for looking at (any other branch, or on a computer) are not held back.

Two versions exist. **Public** is what visitors get: chat is off, the waitlist form is hidden, three policy pages say "This page isn't ready yet." **Preview** shows everything, with a banner, and is hidden from search engines.

## A preview link for the team (do this first)

The address `empathway.life` is registered at GoDaddy and shows a parking page. Nothing is hosted yet. To look at the site without publishing it:

1. Someone with admin rights on the GitHub repository signs in to Vercel with GitHub, chooses **Add New, Project**, and imports `Empathway/Empathway.life`. No setting needs changing: `vercel.json` on the build branch sets the framework and build command.
2. The first deployment is made from `main`. It fails on purpose, ending "Stopped: 77 problems. Nothing is published." That is the release check doing its job.
3. In the project, open **Deployments**, choose **Create Deployment**, and enter the branch `build/site`. Any branch other than `main` is built as the **Preview** version: banner, chat and demo pages on, hidden from search engines. No environment variable is needed.
4. Vercel protects preview addresses by default, so only people in the Vercel team can open them. To show someone else, use **Share** on the deployment for a shareable link.
5. Do not add `empathway.life` to the project yet. That is the last step of publishing (section 7).

Not tried on Vercel: the build was only run on a computer with Vercel's settings imitated. If the deployment fails, the build log's first error is the thing to send back.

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
- **Chat:** the reviewer supplies the crisis phrase lists (`content/chat/safety.json`), 200 test messages (`tests/safety/reviewer/messages.json`), and signs every reply (`content/chat/*.json`) and the word lists (`content/chat-matching.json`). Read `docs/REVIEWER-CHAT-SAFETY.md` first. Three people must each say it is not a person. **As built, the release check counts these chat approvals even though chat stays off without them**, so the public site cannot launch until they are in. `docs/AUTOBUILD.md` words it as "chat is on but its replies or phrase lists are not approved". If the team wants to launch without chat, a person changes that on purpose in `lib/release/gate.ts`; the build did not.
- **Workshops:** add real ones to `content/workshops.json`.
- **Waitlist:** follow "Open the waitlist" in the details, in order. First give the server a database user that can only add rows (DESIGN.md 17.1); the build uses the all-powerful key, so do not set the database settings on the public site until then.

## 7. Publish
1. Work through sections 1 to 6 with pull requests into `main`. Each production build stops with what is still missing, and `npm run launch-check` says the same on a computer.
2. Vercel is already connected (see "A preview link for the team"). `vercel.json` sets the build command; never change it to plain `next build`, or the pages would have no working scripts.
3. Add the waitlist's settings, if used, as Production environment variables only. Never put them in a file here.
4. **The first production build that passes is the launch**, at the project's Vercel address. So merge the last missing fact or approval on the day you mean to launch.
5. In Vercel, under Settings, Domains, add `empathway.life` and set at GoDaddy the DNS records shown there.
6. On the live site: open `/help`; check there is no "Preview" banner and no console error; check the `Content-Security-Policy` header has `sha256-` values; join the waitlist six times from one connection (the sixth must be refused); run Lighthouse (mobile) on Home.

## 8. Go back
- In Vercel, on the project page, press **Instant Rollback** on the Production Deployment, pick the earlier version, and confirm. On the free plan only the version immediately before can be chosen.
- After a rollback Vercel stops publishing new pushes. Turn that back on by promoting a deployment (Deployments, the three-dot menu, **Promote to Production**, or `vercel promote`).
- Or revert the merge commit on GitHub and let Vercel publish the result.
- Try a rollback once on a test project before launch day, and turn on two-factor sign-in for the domain, hosting, database, GitHub and email.
