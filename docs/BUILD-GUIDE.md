# Build guide: the whole website, step by step

For anyone building Empathway, with Claude Code or by hand. Each step says what to make, what to paste into Claude, and how to know it is finished.

**In a hurry?** Type `BUILD` in Claude Code and it does steps 1 to 17 by itself. See [AUTOBUILD.md](AUTOBUILD.md). Use this guide to work one step at a time, or to check the result.

## The files

| File | Answers |
|---|---|
| [DESIGN.md](../DESIGN.md) | How should it look and behave, and why? |
| [PAGE-LAYOUTS.md](PAGE-LAYOUTS.md) | Where does everything go, and how big is it? |
| [CONTENT.md](CONTENT.md) | What does it say? |
| [prototype/home.html](../prototype/home.html), [prototype/pages.html](../prototype/pages.html) | What does it look like? |
| This file | What do I do next? |

## Before you start (about an hour)

1. Get the code:
   ```
   git clone https://github.com/Empathway/Empathway.life.git
   cd Empathway.life
   ```
2. Open both prototype files in a browser. Then make the window narrow.
3. Read DESIGN.md sections 1 to 4, and 24. Skim the rest. You will come back to it.
4. Install Node 22 or newer. Check with `node -v`.
5. Start Claude Code in this folder. It reads `CLAUDE.md` by itself.

## How to work

- **One step, one branch, one pull request.** For example `step-05-breathe`. Never push straight to `main`.
- **New Claude session for each step.** Long sessions forget rules.
- **Look at every page yourself,** on a computer and a real phone, beside its mockup.
- **Say exactly what is wrong.** "The sheet's shadow is too soft and its edge too straight" works. "Make it nicer" does not.
- **Never invent facts, helplines, stories or workshops.** Leave `[square brackets]` and ask the team.
- **If a rule needs changing,** change the document in the same pull request, and say why.

## Who does what

People can work at the same time. Fill in names.

| Job | Work | Needed before | Name |
|---|---|---|---|
| Team lead | Answers DESIGN.md section 24 | Step 1 | |
| Mental health reviewer | Approves safety, replies and exercises | Steps 5 and 12 go live | |
| Art | Scans, photos, handwriting, logo as SVG | Step 3, or placeholders | |
| Builder | Steps 1 to 17 | | |
| Tester | Phones, screen readers, 5 test users | Step 17 | |
| Helpline checker | Checks numbers monthly | Step 2 | |

## The order

| Step | Makes | Can start after |
|---|---|---|
| 0 | Shared understanding | |
| 1 | Project base | 0 |
| 2 | Header, footer, Help | 1 |
| 3 | Paper materials and controls | 1 |
| 4 | Reset chooser | 2, 3 |
| 5 | Breathe | 4 |
| 6 | Ground, Body scan | 4 |
| 7 | Timer, Write, sound | 4 |
| 8 | Home, plain version | 2, 3 |
| 9 | Home, 3D story and intro | 8 |
| 10 | Home, hand and polish | 9 |
| 11 | Chat safety check | 2 |
| 12 | Chat | 3, 11 |
| 13 | Workshops | 3 |
| 14 | Sessions waitlist | 3 |
| 15 | About, policies, error pages | 2 |
| 16 | Speed, search, offline | 4 to 15 |
| 17 | Full check | 16 |
| 18 | Launch | 17 |

Steps 5, 6, 7, 8, 11, 13, 14 and 15 can run side by side once what they need is merged.

---

## Step 0. Understand

> Read CLAUDE.md, DESIGN.md, docs/PAGE-LAYOUTS.md, docs/CONTENT.md and both files in prototype/. Don't write code. Tell me in one page: what Empathway is, the five rules most likely to be broken by accident, anything unclear or contradictory, and which open decisions in DESIGN.md section 24 affect the first five steps.

**Done when:** contradictions are settled and written into the documents.

## Step 1. Project base

> Do step 1 only. Set up Next.js with TypeScript strict mode and Tailwind as in DESIGN.md 18.1 and 18.3. Check the current official docs before using any setting. Keep the prototype folder. Add the colour tokens (5.1), type (6), spacing and layers (7), and self-hosted fonts. Check the Gambetta licence and tell me what it allows. Create every URL in 11.1 with only its h1 from the documents. Add content/ with typed loaders. Add the security headers from 17.2. Set up unit tests, Playwright with axe, and a GitHub Action that runs type check, tests, build and dependency audit on pull requests. Add a check that stops a release if visible text contains [square brackets], [DECIDE], [CHECK] or lorem.

**Done when:** every URL opens, the network panel shows only our own site, and the checks run on the pull request.

## Step 2. Header, footer and Help

> Do step 2 only: DESIGN.md 4.1 to 4.4, 11.2 to 11.4, and PAGE-LAYOUTS.md sections 1 and 3. Build Header, MobileMenu, Footer, SkipLink, CrisisNote and HelplineCard. Build /help fully. All numbers come from content/helplines.json, and the release check fails if any lastChecked is over 45 days old. Test /help with JavaScript off, at 320 px, by keyboard, and with axe.

**Done when:** with JavaScript off on a phone, you can reach and press a helpline from any page in one tap. A person has checked every number on the official sites, including the ones marked [CHECK].

## Step 3. Paper and controls

> Do step 3 only: DESIGN.md 8, 10.1 to 10.4, 13 and 15.2. Build all paper components, buttons, fields, HoldToConfirm, StatusMessage, Skeleton and EmptyState, plus seededTilt with tests. Take the look from the CSS in prototype/home.html, but fix the desk texture as in 8.1. Make an internal page, /dev/materials, left out of public builds, that shows each one in every state. Take screenshots at 375 and 1440, compare them with the prototype, list what looks digital instead of handmade, and fix it.

**Done when:** it looks as handmade as the prototype. Every control shows all states by mouse, keyboard and touch.

## Step 4. Reset chooser

> Do step 4 only: DESIGN.md 12.3 up to the tools table, 4.7, and PAGE-LAYOUTS.md section 5. Build /reset and one shared frame for all tools: title, Stop, the "How was that?" question, and its three answers from CONTENT.md 4.2. Nothing is stored.

**Done when:** you can go in and out of an empty tool with the keyboard, and choosing Worse shows help.

## Step 5. Breathe

> Do step 5 only: Breathe in DESIGN.md 12.3, PAGE-LAYOUTS.md 5, CONTENT.md 4.1. Write the timing as a pure function of elapsed time, with tests for all four patterns, pausing, and a tab hidden for 5 minutes. It always ends on a full out-breath. Then build the circle, controls, reduced-motion version, screen reader words, and optional screen wake and vibration. Read ?minutes= from the URL and ignore bad values.

**Done when:** you have done the full 2 minutes yourself and it felt calm. The word, count and circle match to the second.

## Step 6. Ground and Body scan

> Do step 6 only: Ground and Body scan in DESIGN.md 12.3, PAGE-LAYOUTS.md 5, CONTENT.md 4.3 and 4.5. Buttons must not move between cards or passages. Include swaps, skip and slow reading, and move focus to each new heading.

**Done when:** you can finish both with your eyes half closed, pressing only one place.

## Step 7. Timer, Write and sound

> Do step 7 only: Timer, Write and Sound in DESIGN.md 12.3, PAGE-LAYOUTS.md 5, CONTENT.md 4.4 and 4.6. Write saves nothing unless Keep on this device is pressed. All storage goes through lib/storage.ts and copes with storage being blocked. Test the warning before leaving, delete, and damaged saved data. Sound files load only when chosen. If we have no recordings yet, build the control and hide it.

**Done when:** storage is empty until you choose to keep something, and empty again after you delete it.

## Step 8. Home without 3D

> Do step 8 only: Home from DESIGN.md 12.1 as a plain, still page: three straight sheets, the mood check, four rooms and footer. Follow PAGE-LAYOUTS.md section 2. This is what people see with reduced motion or no JavaScript, so it must be complete and beautiful by itself. Leave the stories section out.

**Done when:** it works with JavaScript off, with mood slips as links. You would be happy to launch it like this.

## Step 9. Home story and intro

> Do step 9 only: add the 3D story and intro on top of the plain page, using the settings in DESIGN.md 12.1. Start from the script in prototype/home.html, and fix problems 1 to 6, 8, 9, 14 and 15 in section 20. No piece may cover text at any scroll position. Write a browser test that checks this at 320, 375, 768 and 1440 px for every 5% of the scroll. Get help now must be usable during the intro.

**Done when:** that test passes, scrolling is smooth on a mid-range phone, and Tab never lands on something you cannot see.

## Step 10. Hand and polish

> Do step 10 only: the dotted hand, card landing and tilt, underline, gel notes and real scans or photos if we have them. Then go through all 18 rows in DESIGN.md section 20 and show evidence that each is fixed.

**Done when:** five people have seen the hand. If anyone finds it unsettling, it is removed.

## Step 11. Chat safety check

> Do step 11 only: DESIGN.md 4.5 and 4.6. Build lib/chat/normalise.ts and safety.ts with no React, plus the crisis card. Do NOT write the real phrase lists. They come from our reviewer. Use made-up test words such as "test-level-2" so the code can be tested. Cover spelling, spacing, quotes, "not" before a match, matches inside longer words, and the card staying for the whole conversation. If content/chat/safety.json is missing or not approved, chat must not be published. Nothing may be logged, stored or sent.

**Done when:** all tests pass. The reviewer has the lists to fill in, and has the 200 test messages from 4.5 to write or approve.

## Step 12. Chat

> Do step 12 only: DESIGN.md 12.2, PAGE-LAYOUTS.md section 4, CONTENT.md section 3. Turn the draft replies into content/chat/*.json with approvedBy set to null. The safety check always runs first. Test that no reply repeats in a conversation, that replies follow the length and question limits, and that no network request happens at any point. Test the message box with a phone keyboard open.

**Done when:** the reviewer has approved the replies and phrase lists, every safety test passes, and three people correctly say it is not a human. Until then `/chat` shows: "This isn't ready yet. Reset is open, and so is Get help now."

## Step 13. Workshops

> Do step 13 only: DESIGN.md 12.4 and 18.6, PAGE-LAYOUTS.md section 6, CONTENT.md section 5. Read from content/workshops.json. Use clearly fake data in tests only. The published file starts empty, so the empty board shows. Build filters in the URL, open in place, a page for each workshop, every state in the table, and correct times across time zones and clock changes.

**Done when:** each state has been seen, and Back closes an open card.

## Step 14. Sessions waitlist

> Do step 14 only: DESIGN.md 12.5, 16, 17.1, 18.4 and 18.5, PAGE-LAYOUTS.md section 7. Use the simpler option in 18.2 unless the team chose FastAPI. Write the tests first: valid, each wrong field, no agreement, already listed, trap field, wrong origin, too large, too many tries, database down, slow reply. Turn on row-level security with no public rules. Add the daily deletion job and test it.

**Done when:** a real entry arrives, is deleted on request, and disappears by itself after its date in a test. The database cannot be read with a public key.

## Step 15. About, policies and errors

> Do step 15 only: DESIGN.md 12.6, PAGE-LAYOUTS.md section 8, CONTENT.md sections 7 to 10. Copy the wording exactly, with its square brackets. Build 404, 500 and offline pages that need no outside files.

**Done when:** the team has filled every bracket, and someone with legal knowledge has read Privacy and Terms.

## Step 16. Speed, search and offline

> Do step 16 only: DESIGN.md 19. Measure each limit on a mid-range phone setting first and show me the numbers. Fix the largest problem, then measure again. Add titles, descriptions, sharing picture, sitemap and robots.txt. Make Reset and Help work offline, with helpline numbers never more than a day old when online.

**Done when:** you have a table of measured numbers, not guesses. Reset works in airplane mode.

## Step 17. Full check

Use a new session for each prompt.

> Go through DESIGN.md section 22 for every page. For each box, do the check and show the evidence. Don't tick anything you didn't test. List what needs a person.

> Use the web-design-guidelines skill on every page. List the problems, skip the Title Case rule, then fix them.

> Review the site for security using DESIGN.md section 17. Try to break the waitlist. Check that nothing a visitor types leaves the browser, apart from the waitlist form.

Then people do: a real iPhone and Android phone, NVDA, VoiceOver, and 5 test users. Ask each to "find a number to call", and time it. Do not test with people who are in crisis.

**Done when:** everyone finds help in under 10 seconds, and no serious problem is open.

## Step 18. Launch

- [ ] Every "Blocks launch: yes" row in DESIGN.md section 24 is answered
- [ ] The reviewer has signed off, with name and date
- [ ] The data protection assessment is done
- [ ] Every helpline was checked in the last 7 days, and the monthly check is in someone's calendar
- [ ] No square brackets on the site
- [ ] Two-factor sign-in on domain, hosting, database, GitHub and email
- [ ] Someone knows how to go back to the last version, and has tried it

> Prepare the launch. Run every check, then give me the exact steps to publish and to go back. Don't publish until I say so.

Share it with a small group for two weeks first. Fix what they find. Then open it to everyone.

---

## Designing before coding

To design in Figma, Canva or on paper first:

1. Set up colours, type and spacing from DESIGN.md sections 5 to 7 as styles.
2. Draw the parts in section 13, in every state.
3. Draw pages in this order: Help, Reset, Breathe, Home, Talk, Talk with crisis card, Workshops, Sessions, then the rest. Use PAGE-LAYOUTS.md for sizes and CONTENT.md for words. Never use filler text.
4. Draw each at 375 first, then 1440. Include empty, loading, error and success.
5. Check each against DESIGN.md sections 3 and 21, and measure contrast on the picture itself.

**Screens to draw, each at both sizes (29):** Home sheets 1, 2 and 3; mood check before and after; rooms; footer; phone menu; Help; Talk start, in progress, crisis card, card made small; Reset chooser; Breathe before, during, after; Ground; Timer; Body scan; Write; Workshops full, open, empty; Sessions form, error, joined; About; lost page.

## Common problems

| You see | Ask for |
|---|---|
| It looks like an app with paper pictures | "Uneven edges, real scans, square corners, and two-layer shadows. Compare with the prototype" |
| It looks cluttered | "Apply DESIGN.md section 3. One cluster on this screen, and 60% empty" |
| Purple, glow, rounded cards or icons in a row | "Check DESIGN.md section 21 and remove every match" |
| Everything fades up | "One group per section, as in 2.4" |
| Claude says it is done but it isn't | "Show evidence for each line of this step's 'Done when'" |
| Claude added facts | "Remove anything not in CONTENT.md or DESIGN.md" |
| Works on a computer, breaks on a phone | "Fix at 375 first. Show screenshots at 320 and 375" |
