# Empathway: design and build document (v3)

**Site:** empathway.life. **Date:** 23 December 2026.
**Replaces:** Design Plan v1 (`.docx`) and Design Plan v2 (19–20 December 2026). Everything still valid in v2 is here, so nobody needs the older files.
**Look at first:** [`prototype/home.html`](prototype/home.html) (approved look) and [`prototype/pages.html`](prototype/pages.html) (mockups of every other page, new and not yet approved). Open them in a browser.
**Goes with:** [Build guide](docs/BUILD-GUIDE.md), step by step with prompts · [BUILD](docs/AUTOBUILD.md), how one word builds the whole site · [Page layouts](docs/PAGE-LAYOUTS.md), sizes and positions · [Content](docs/CONTENT.md), all the words.

> **In one line:** a quiet, handmade journal that someone has kept for you. You can see it was made by hand, and it never shouts.

## How to use this document

- **Must** means the page is not finished without it. **Should** means do it, or write down why not.
- **[DECIDE]** marks something only the Empathway team can answer. Section 24 lists them all, with a safe default to use in the meantime. Never invent the answer.
- **[CHECK]** marks a fact that needs confirming with the named source before launch.
- If two rules clash, this order wins: **safety (section 4), privacy and security (sections 16–17), accessibility (section 15), calm (section 3), then looks.**

| Part | Sections |
|---|---|
| What it is | 1 Purpose · 2 Decisions so far · 3 Calm rules · 4 Safety |
| How it looks | 5 Colour · 6 Type · 7 Layout · 8 Materials · 9 Images and logo · 10 Motion |
| What gets built | 11 Site map and shared parts · 12 Pages · 13 Components · 14 Words · 15 Accessibility and forms |
| How it works | 16 Privacy · 17 Security · 18 Technology, data and API · 19 Speed and search |
| Getting it done | 20 Prototype review · 21 Ban list · 22 Checks before release · 23 Build phases · 24 Open decisions · 25 Resources |

---

# Part A: What it is

## 1. Purpose

### 1.1 Who it is for

Someone who feels anxious, low, overwhelmed, lonely or numb, often late at night, often on a phone, sometimes in real distress. They may be tired, tearful, distracted, or unable to take in much text. Design for that person first.

| Visitor | Arrives wanting | Must be able to |
|---|---|---|
| In crisis | Help from a person, now | See how to reach a person within 1 tap from any page, before any animation |
| Upset, not in danger | To feel calmer | Start a breathing exercise within 2 taps of the home page |
| Wants to talk | To get it out | Start writing without an account |
| Curious | To know what this is and whether it is real | Understand what Empathway is and is not, in 10 seconds |
| Interested in groups or sessions | Dates, or a place in the queue | Find a workshop, or join the waitlist in under 1 minute |
| Supporting someone else | Something safe to share | Send a link that opens straight to the right tool |

### 1.2 What it is and is not

- **It is** a support space with an automated conversation helper, short calming exercises, workshops, and a waitlist for sessions with people.
- **It is not** therapy, diagnosis, medical advice, or an emergency service. The footer says so on every page.

### 1.3 How it should feel

**Must feel like:** a friend's journal left open for you. Handmade by a real person. Calm, with room to breathe. Personal, imperfect, honest.

**Must never feel like:** a software landing page, a clinic, a template, an "AI startup", or a pinboard that throws everything at you at once.

**The test:** cover the logo. If the page could belong to any wellness app, it fails.

### 1.4 What success means

- People find help quickly, and leave when they want to. **Do not measure success by time on site, and never use streaks, reminders, badges or guilt to bring people back.**
- In tests with at least 5 people, everyone can find crisis help in under 10 seconds without being told where it is.
- Nobody believes the chat helper is a human.

---

## 2. Decisions so far

### 2.1 History, so old ideas do not come back

| v1 had | Problem | Now |
|---|---|---|
| Midnight `#0D0D2B`, electric blue, lavender `#7B61FF`, neon cyan glow | The most recognisable AI-site look | Muted natural pigments on warm charcoal. Never navy |
| Three.js particles, light rays, shaders | Reads as "AI startup". Heavy, and stimulating when the job is calming | No WebGL. Paper, ink and slow physical movement |
| Holographic shimmer buttons, glass panels, glowing cursor | Strong AI tells. A custom cursor hurts accessibility | Buttons like paper labels and stamps. Normal cursor |
| Playfair Display, Inter, Caveat | The most common AI font trio | The type system in section 6 |
| Floating glowing emotion orbs | Generic wellness app | Mood words on torn paper slips that get pinned |
| Lenis smooth scrolling | Fights the device, can cause motion sickness | Normal scrolling |
| Collage in every section | Overwhelms a distressed visitor | The calm rules in section 3 |
| 40/60 split chat with a particle panel | Decoration competing with someone's words | One notepad sheet |
| Horizontal "emotional journey" timeline, event timeline | Extra scrolling with little purpose | Dropped |
| Confetti on the waitlist form | Wrong tone | The ticket stub tears |
| Accounts with JWT sign-in | No launch feature needs an account | No accounts at launch (section 17.3) |

**Kept from v1:** five main pages, rule-based chat with crisis detection, the corkboard, the reset tools, the accessibility rules, and the free-to-run technology.

### 2.2 Changes agreed on 19 December, after the first prototype

- **Stronger scrapbook** on the home page: polaroids, washi tape, stamps, tickets, sticky notes, label-maker strips, paper clips, on a desk. The "one collage moment per screen" rule is relaxed for the home page's opening story only.
- **Parallax wherever it helps** on the home page. Reduced motion turns it off.
- **Inspired by igloo.inc:** its scroll story, intro and sense of depth. Not its page transitions or sound.
- **Depth comes from CSS 3D transforms on paper pieces.** Particles and shaders stay banned.
- **Logo:** the drawn mark, without the wording.

### 2.3 Changes agreed on 20 December

- **Dark is the default.** The site is often opened at night, and bright cream is hard on tired eyes. The look is a **black-page photo album**: charcoal desk, dark pages, light gel-pen writing, dimmed polaroids, muted tape. Cream light mode comes later as an option.
- No pure white and no pure black anywhere.
- **Human touch:** gel-pen notes, arrows, dates, a crossed-out word, small hearts and spirals, stitched page edges, photo corners.
- **The dotted hand:** a hand made of halftone dots reaches down and lifts a polaroid. It is the "someone reaching in to help" moment. Dots and grain, never a glow.

### 2.4 Clashes in v2, settled here

| v2 said both | Rule now |
|---|---|
| "Light paper base" and "dark by default" | Dark is default. Light is optional, after launch |
| "No parallax on everything" and "parallax wherever possible" | Parallax on **home page decoration only**. Never on body text, forms, crisis information, chat, reset, or policy pages |
| "One collage moment, 60% empty" and "stronger scrapbook" | Home story: up to 8 visible pieces around one calm sheet. Everywhere else: one collage moment and about 60% empty |
| "No 3D tilt" and "cards tilt toward the mouse" | Tilt of at most 5° each way, home page cards only, mouse only, no glare |
| "At most one reveal per section" and "cards land in 3D" | One group landing per section. Cards in the group land together, not one after another |
| "Handwriting never for content" and handwritten mood replies in the prototype | Handwriting is decoration only. Replies move to the body font |
| "Two weights only" and a medium-weight heading in the prototype | Body font: 400 and 600. Heading font: 500 only |
| "Accent colour is sage `#7F9A7A`" and a sage button with dark text | Dark theme: `#93B08D` with `#141216` text. Light theme: `#4C6849` with cream text |

### 2.5 New in v3, please confirm

These were not in v2. Each fixes a real problem found while reviewing the prototype.

1. **The main button says "Talk it through", not "Talk to someone".** It opens an automated helper. A distressed person could reasonably think "someone" means a human. "Talk to a person" is used only for helplines and, later, real sessions.
2. **"Get help now" is in the header on every page and screen size**, including during the intro. Today crisis help is only at the bottom of a page about 7,000 px long.
3. **A static `/help` page** with helplines, which works even if everything else is down.
4. **Chat runs entirely in the visitor's browser at launch.** Nothing they write is sent to a server.
5. **Fonts and scripts are hosted by the site itself**, so opening Empathway does not tell Google or anyone else.
6. **Sample stories do not ship.** Invented quotes on a mental health site are misleading, even with a small label.

---

## 3. The calm rules

The scrapbook is the frame. The content is a calm page inside it.

1. **One collage moment per screen**, except the home story. A moment is one cluster, such as a polaroid, its tape and a note.
2. **About 60% of every screen is empty**, except the home story, where at least 40% is.
3. **Reading text stays straight.** Body text, forms, chat and crisis information sit at 0° on clean paper. The three home story sheets may tilt by up to 1.5°.
4. **Small tilts:** −3° to 3° for cards, mostly 1° or 2°. Loose decoration in the home story may go to 14°, tape to 40°. Each item has a fixed angle that never changes between visits (section 13.3).
5. **At most three paper materials on one screen**, for example dark page, kraft tag and one tape colour. The home story may use six.
6. **Decoration never touches safety.** Crisis information, reset tools and the chat box have no tape, doodles, tilt or movement around them.
7. **Decoration is hidden from screen readers** and never needed to understand anything.
8. **Calm gets calmer.** Decoration drops the deeper someone goes:

| Page | Decoration level | Meaning |
|---|---|---|
| Home story | 5 | Up to 8 pieces around the sheet |
| Home sections, Workshops | 3 | One cluster, plus the cards themselves |
| Sessions | 2 | Ticket and one stamp |
| Chat | 1 | Lined paper and one strip of tape at the top |
| Reset tool chooser | 1 | One paper clip or doodle |
| Reset tool running, Help, policies | 0 | None |

---

## 4. Safety

**This section must be reviewed by a qualified mental health professional before launch.** It is careful drafting, not clinical guidance. **[DECIDE]** who that person is.

### 4.1 Rules that are never broken

1. Crisis help is visible without scrolling on every page, on every screen size, with JavaScript on or off, and before, during and after the intro.
2. Reaching a helpline never needs an account, a form, a conversation, or more than one tap.
3. The site never says or suggests a person is reading when nobody is.
4. The helper never diagnoses, suggests medication, promises that things will be fine, or tries to talk someone through a crisis by itself.
5. The site never describes methods of suicide or self-harm, anywhere, including in user stories.
6. No animation, sound, celebration or joke appears near crisis information.
7. If any part fails, the message shown includes a link to `/help`.

### 4.2 "Get help now" in the header

- Text link with an outline, at the right of the header. It is always the same words, in the same place.
- It is the second Tab stop, after `Skip to content`.
- It opens `/help`, an ordinary page, so it works without JavaScript and the Back button behaves normally.
- It is high contrast but not red and not flashing. Alarm makes panic worse.
- On phones the header keeps the logo, `Get help now` and `Menu`. It never collapses into the menu.
- On Chat and Reset, the header stays fixed at the top so the link is always there.

### 4.3 The help page (`/help`)

Order of content. One column, straight, plain, no decoration.

1. **H1:** "If you need help now"
2. **Emergency:** "If you or someone else is in immediate danger, call **999** or **112**." (Ireland)
3. **Helplines** as cards. Each has: name, one plain sentence, large `Call` or `Text` button, number as visible text, hours, cost, date we last checked.
4. **Another country?** Link to [findahelpline.com](https://findahelpline.com), which lists helplines in over 175 countries and is run by ThroughLine.
5. **While you wait:** "You don't need to know what to say. 'I'm not okay' is enough."
6. **Worried about someone else?** Three short sentences: ask them directly, stay with them if you can, call for help together.
7. Link: `Breathe with me while I decide` (opens Reset).

`Call` uses `tel:` and `Text` uses `sms:`. On a computer the number must be readable and easy to copy, because `tel:` may do nothing.

### 4.4 Helpline data

Stored in one file, `content/helplines.json`, used by every page. Never typed into a component.

| Service | Contact | Hours | Cost | Source |
|---|---|---|---|---|
| Emergency services | 999 or 112 | Any time | Free | [CHECK] on a government page |
| Samaritans | Call 116 123 · email jo@samaritans.ie | 24 hours | Freephone | HSE page, read 23 Dec 2026 |
| Text About It | Text HELLO to 50808 | Any time | Free | HSE page, read 23 Dec 2026 |
| Pieta | Call 1800 247 247 · text HELP to 51444 | Any time | Call is freephone. Texts at standard rates | HSE page, read 23 Dec 2026 |
| Childline (under 18) | [CHECK] on childline.ie | [CHECK] | [CHECK] | Not on the HSE page |

HSE source: [mental health supports and services](https://www2.hse.ie/mental-health/services-support/supports-services/), last reviewed 28 August 2025.

```json
{
  "id": "samaritans-ie",
  "country": "IE",
  "name": "Samaritans",
  "about": "Someone to listen, whatever you're going through.",
  "call": { "display": "116 123", "tel": "116123" },
  "text": null,
  "hours": "24 hours a day",
  "cost": "Free to call",
  "source": "https://www2.hse.ie/mental-health/services-support/supports-services/",
  "lastChecked": "2026-12-23"
}
```

- **[DECIDE]** Which countries to show. Default: Ireland in full, then findahelpline.com. Never guess the country from the visitor's IP address. Let them choose.
- A named person checks every number **once a month** and updates `lastChecked`. The release check **fails** if any entry is over 45 days old.
- Test-call policy: check numbers on official websites. Do not ring crisis lines to test them.

### 4.5 Crisis detection in chat

The aim is to show help early. **Showing it when it was not needed is a small annoyance. Missing it is a serious failure.** So lean towards showing it.

**Levels**

| Level | Meaning | What happens |
|---|---|---|
| 0 | Ordinary | Normal reply |
| 1 | Heavy distress: hopeless, trapped, "can't cope" | Kind reply, plus one line offering a person to talk to |
| 2 | Possible risk: mentions of ending life, self-harm, being unsafe, being hurt by someone, or an overdose | The crisis card appears immediately. The normal reply is replaced by the crisis reply |

**How matching works**
1. Make lower case, straighten quotes, remove extra spaces and repeated letters, and expand common shortenings ("wanna", "im", "kms").
2. Check level 2 phrases first, then level 1, then feelings.
3. Match whole phrases, not parts of words.
4. **Do not cancel a level 2 match because of a "not" or "never".** "I'm not suicidal but…" still shows the card, with softer wording.
5. Past tense, jokes, song lyrics and questions about someone else also show the card. For someone else, use the "worried about someone" wording.
6. Once level 2 is reached, the card stays for the whole conversation, even if later messages are ordinary.
7. Everything runs in the browser. The match is not recorded, counted or sent anywhere.

The phrase lists live in `content/chat/safety.json`, separate from ordinary replies. They are written and approved with the reviewer from section 4, cover misspellings, and are not printed in this document. They are visible in the published code, so they must contain nothing harmful to read, such as method details. **[DECIDE]** languages other than English. Default: English only, and the page says so.

**Tests that must pass** before any change to chat goes live: at least 100 approved level 2 messages all show the card, at least 100 ordinary messages are listed with their result, and any false alarm is reviewed by a person. Any missed level 2 message blocks the release.

### 4.6 The crisis card

- Appears directly above the message box, pushes content up, and does not cover what the person wrote.
- Straight, high contrast, solid border, no decoration, no entrance animation.
- Announced at once to screen readers with `role="alert"`. Focus stays in the message box, so typing is not interrupted.
- **Cannot be closed.** After the first view it can be made smaller to one line with the two main numbers still visible.
- Contents: one sentence, two or three helpline buttons, link to `/help`.

> **It sounds like you're carrying something really heavy. You deserve a real person right now.**
> [Call Samaritans, 116 123] [Text HELLO to 50808]
> In immediate danger? Call 999 or 112. · More ways to get help

After it, the helper says one short thing and stops asking questions:

> "I'm an automated helper, so I can't keep you safe by myself. A person can. You can keep writing here too, if it helps while you reach out."

### 4.7 Reset exercises

- Every exercise has a visible `Stop` button and can be left at any time with no "Are you sure?".
- Before any breathing exercise: "Go at your own pace. If you feel dizzy or uncomfortable, stop and breathe normally."
- Holding the breath does not suit everyone. The default pattern is gentle, and `No holding` is always offered.
- The body scan offers "Skip any part of the body you'd rather not think about."
- Never claim an exercise treats or cures anything.
- After an exercise: "How was that?" with `A bit better`, `The same`, `Worse`. `Worse` shows `/help` and a different exercise. The answer is not stored.

### 4.8 Stories from visitors (after launch)

Do not open submissions until all of this exists:
- Written consent to publish, with a way to withdraw later.
- A person reads every story before it appears. No automatic publishing.
- Remove names, places, employers, dates and anything that identifies someone else.
- Reject method details, "goodbye" messages, blame of a single cause, and before-and-after body images.
- A story that suggests current danger gets the crisis reply immediately on screen, before moderation.
- A clear rule for how quickly stories are read, shown to the writer.
- Follow Samaritans' guidance for sites that host user content (section 25). They also run a free advisory service.
- **[CHECK]** Duties under the EU Digital Services Act and Ireland's online safety rules.

---

# Part B: How it looks

## 5. Colour

### 5.1 Dark theme (default): the night album

| Token | Hex | Use |
|---|---|---|
| `--desk` | `#141216` | Page background |
| `--paper` | `#1F1C22` | Album pages, sheets |
| `--paper-2` | `#2A262D` | Raised pages, slips, input fields |
| `--crisis-bg` | `#26232A` | Crisis card and index cards |
| `--kraft` | `#5A4634` | Tickets, envelopes, tags |
| `--kraft-dark` | `#47372A` | Kraft folds and edges |
| `--ink` | `#ECE5D8` | Main text |
| `--ink-soft` | `#B5ADA2` | Secondary text |
| `--pencil` | `#7D766E` | Lines, doodles and icons only. **Never text** |
| `--gel` | `#F1EBDF` | Gel-pen handwriting |
| `--sage` | `#93B08D` | Main button, selected state |
| `--on-sage` | `#141216` | Text on the main button |
| `--sage-shadow` | `#5F7A5A` | Lower edge of the main button |
| `--sage-paper` | `#34432F` | Pinned mood slip |
| `--dusk` | `#8FA6BD` | Links, information |
| `--rose` | `#D79A92` | Warmth: hearts, pins, underline |
| `--mustard` | `#C9A35A` | Tape, highlighter |
| `--error` | `#F0A79C` | Error text and border |
| `--sticky` | `#A08D57` | Sticky note, with `#1B1812` text |
| `--sticky-pink` | `#A07873` | Pink sticky note, with `#1B1812` text |
| `--label` | `#2C3A2A` | Label-maker strip, with `#F2EEE4` text |
| `--label-rose` | `#6E423E` | Rose label strip, with `#F2EEE4` text |
| `--polaroid` | `#CBC2B2` | Polaroid frame, with `#2A2730` text |

Navigation tabs: `#2A262D`, `#2F3A2D`, `#463D2B`, `#44302E`, in that order.

### 5.2 Light theme (after launch): the cream journal

| Token | Hex | Token | Hex |
|---|---|---|---|
| `--desk` | `#DCCBAE` | `--sage` (button) | `#4C6849` |
| `--paper` | `#F6F0E4` | `--on-sage` | `#F6F0E4` |
| `--paper-2` | `#EFE6D4` | `--sage-shadow` | `#34492F` |
| `--kraft` | `#C59F76` | `--sage-soft` (decoration) | `#7F9A7A` |
| `--kraft-dark` | `#A9825A` | `--dusk` (links) | `#45617C` |
| `--ink` | `#2A2730` | `--rose` (decoration) | `#C98C84` |
| `--ink-soft` | `#5A5560` | `--mustard` (decoration) | `#E2B65E` |
| `--pencil` (lines) | `#8C877F` | `--error` | `#9A3B30` |
| `--sticky` | `#F2DA8C` | `--sticky-pink` | `#EDC2BA` |
| `--label` | `#2E3A2C` | `--label-rose` | `#8A514B` |

These are the prototype's values, which differ slightly from v2's table (`#F4EEE3`, `#EAE2D3`, `#C8A47E`, `#5E5964`). The prototype's are the ones people have seen and approved.

### 5.3 Contrast, calculated for this document

Needed: 4.5 for normal text. 3 for large text (24 px, or 19 px bold), icons, input borders and focus rings.

| Dark theme pair | Ratio | Allowed for |
|---|---|---|
| ink on desk / paper / paper-2 | 14.9 / 13.4 / 11.9 | Anything |
| ink-soft on desk / paper / paper-2 | 8.4 / 7.6 / 6.7 | Anything |
| ink on crisis-bg | 12.4 | Anything |
| ink on kraft | 7.1 | Anything. Measure again with the texture on |
| on-sage on sage | 7.8 | Anything |
| ink on pinned slip | 8.4 | Anything |
| sage / dusk / rose / mustard on paper | 7.1 / 6.7 / 7.2 / 7.1 | Anything |
| error on paper | 8.6 | Anything |
| gel on desk | 15.7 | Anything |
| dark text on sticky / pink sticky | 5.4 / 4.6 | Anything, but pink has almost no margin |
| cream on label / rose label | 10.4 / 7.2 | Anything |
| dark text on polaroid | 8.3 | Anything |
| pencil on desk / paper / paper-2 | 4.2 / 3.8 / 3.3 | Lines and icons only |

| Light theme pair | Ratio | Note |
|---|---|---|
| ink on paper / desk / kraft | 12.9 / 9.2 / 6.0 | Good |
| ink-soft on paper / desk | 6.4 / 4.6 | Only just passes on the desk. Prefer ink there |
| button text on sage | 5.5 | Good |
| links `#45617C` on paper | 5.7 | Good |
| `#7F9A7A`, `#6F8BA6`, `#C98C84` on paper | 2.7 / 3.1 / 2.4 | **Never text** |
| cream on the prototype's rose label `#9C5F58` | 4.3 | Fails for small text. 5.2 darkens it to `#8A514B`, which gives 5.4 |

Texture and tape change the real contrast. Always measure on a screenshot, not only from hex values. Check APCA as a second opinion, especially for the dark theme.

### 5.4 Colour rules

- Three main colours: page, ink, sage. Everything else is a small tint.
- Colours are flat, like pigment. No gradients, except those that imitate real paper, a photo or a pin.
- Colour never carries meaning alone. A selected slip is also straightened and pinned.
- Highlighting is a marker stroke behind words: mustard at 45%, `#C9A35A`, uneven ends. Never gradient text.
- Photos show at about 80% brightness and 85% colour strength in the dark theme.
- `<html data-theme="dark">`, `color-scheme: dark` and `<meta name="theme-color" content="#141216">` are set together.
- **When light mode arrives:** a labelled switch in the footer with `Dark`, `Light`, `Match my device`. Dark is the default. The choice is stored on the device only when changed. The theme is set before the first paint, so there is no flash.

---

## 6. Type

### 6.1 Fonts

| Role | Font | Weight | Why |
|---|---|---|---|
| Headings, wordmark | **Gambetta** (Fontshare). Spare: Erode | 500 | Warm editorial serif, not the overused Playfair |
| Body and controls | **Atkinson Hyperlegible Next** (SIL Open Font License) | 400, 600 | Designed for legibility |
| Handwriting | **The team's own handwriting**, made into a font with Calligraphr. Until then: **Reenie Beanie** (SIL Open Font License) | 400 | Real handwriting is the strongest "a person made this" signal. Caveat is everywhere |

- Host all fonts from the site as WOFF2, reduced to the characters used. `@fontsource-variable/atkinson-hyperlegible-next` and `@fontsource/reenie-beanie` exist on npm. **[CHECK]** Fontshare's licence allows Gambetta to be self-hosted and subset. If not, use an open-licence serif.
- `font-display: swap`. Preload Gambetta 500 and Atkinson 400 only.
- Fallbacks: Georgia for headings, `system-ui` for body, `cursive` for handwriting. Set `size-adjust` on the fallbacks, so text does not jump when fonts load.

### 6.2 Sizes

Based on 18 px with a 1.25 ratio.

| Token | Size | Line height | Use |
|---|---|---|---|
| `--t-hero` | `clamp(2.3rem, 4.8vw, 3.6rem)` | 1.12 | Home story headings |
| `--t-h1` | `clamp(2rem, 4vw, 2.75rem)` | 1.15 | Page titles |
| `--t-h2` | `clamp(1.75rem, 3.4vw, 2.25rem)` | 1.15 | Section titles |
| `--t-h3` | `1.5rem` | 1.2 | Card titles |
| `--t-body` | `1.125rem` (18 px) | 1.6 | All reading text |
| `--t-small` | `1rem` (16 px) | 1.5 | Helper text, form fields, navigation |
| `--t-tiny` | `0.8125rem` (13 px) | 1.4 | Decorative stamps and tickets only, never information |
| `--t-hand` | `1.5rem` to `2rem` | 1.05 | Handwriting |

### 6.3 Rules

- Two text families. Handwriting counts as decoration.
- **Handwriting:** at most 8 words, decoration only. Never for replies, instructions, buttons, errors, stories people need to read, or anything about safety.
- Lines are 50 to 68 characters. `max-width: 65ch`.
- Left-aligned. Centre only short text of 3 lines or fewer.
- Headings: letter spacing −0.015em, `text-wrap: balance`. Paragraphs: `text-wrap: pretty`.
- Hierarchy comes from size first, then weight, then colour.
- Capitals only on label strips, stamps and tickets, spaced 0.14em to 0.22em. Type normal text in the HTML and capitalise with CSS, so screen readers do not spell it out.
- Sentence case everywhere else, including buttons and headings.
- Curly quotes, a real `…`, and a non-breaking space between a number and its unit.
- `font-variant-numeric: tabular-nums` for timers.

---

## 7. Layout

### 7.1 Spacing and grid

- 8 px grid, with 4 px for small type adjustments. Steps: 8, 16, 24, 32, 48, 64, 96, 120.
- Space between sections: 120 px on large screens, 80 px on small.
- Content width: 1,180 px. Reading width: 65 characters. Chat and forms: 640 px. Side margins: 24 px, or 16 px below 360 px wide.
- Section rhythm varies on purpose. Do not give every section the same height and padding.

### 7.2 Screen sizes

Design at 375 px first, then widen.

| Name | Width | What changes |
|---|---|---|
| Small | up to 520 px | One column. Header: logo, `Get help now`, `Menu` |
| Medium | 521–900 px | One column, wider margins. Stories in two columns |
| Large | 901–1,240 px | Scattered room cards. Tabs in the header. Full 3D story |
| Wide | above 1,240 px | Side decoration appears in full, including the dotted hand at its proper position |

Test at 320, 375, 768, 1024, 1440 and 1920 px, in portrait and landscape, and at a height of 600 px.

### 7.3 Decisions and attention

- **Easy to reach (Fitts's law):** big targets, with the main action where the thumb or eye already is. On phones that is the lower half of the screen.
- **Few choices (Hick's law):** one main action per section, at most 5 menu items, 9 mood words, 5 reset tools.
- **Low effort:** one idea per screen. Split or fold away long content.
- **Same everywhere:** one main button style, one icon style, one set of tokens, and navigation that stays in the same place.

### 7.4 Corners, borders and layers

- Paper has square corners (0–2 px). Buttons and inputs have 6 px. Nothing else. A corner inside another is never rounder than the one around it.
- Input borders: 1.5 px in `--ink-soft`. Focus ring: 2 px `--ink`, 4 px away from the element.
- Stitched edge: 1.5 px dashed, ink at 14%, 12 px inside the sheet. Decoration only.

| Layer | `z-index` |
|---|---|
| Decoration | 0–4 |
| Content | 5 |
| Header | 20 |
| Crisis card | 30 |
| Menu and dialogs | 50 |
| Paper grain (ignores clicks) | 60 |
| Intro | 90 |
| Skip link, `Get help now` during the intro | 100 |

---

## 8. Materials

### 8.1 Real materials first

**Photograph or scan real materials.** This does more against the "AI look" than anything else. Needed: dark album card, cream paper, lined and grid paper, kraft, cork, 5 washi tapes, sticky notes, a paper clip, a coffee ring, a pencil smudge, a torn edge.

How: lay flat by a window in daylight, no flash, phone parallel to the paper, fill the frame, include a white sheet to correct colour. Export as WebP. Tiles 800 × 800 px and under 60 KB, single objects at twice display size and under 40 KB. Tiles must repeat without a visible seam.

**Fix from the prototype:** the desk texture is generated and reads as dark wood with a visible join about every 400 px. Replace it with a scanned dark card, or lower its strength and make it seamless.

### 8.2 Recipes

The prototype holds working CSS for all of these. Class names are in brackets.

| Material | How it is made | Use |
|---|---|---|
| Sheet (`.sheet`) | `--paper`, square corners, two-layer shadow | Every block of text |
| Torn edge (`.torn-b`, `.torn-t`) | `clip-path` polygon with about 20 uneven points. Make 4 to 6 versions. Clipping removes the shadow, so put the shadow on a wrapper using `filter: drop-shadow` | Bottom of sheets, top of footer |
| Grid paper (`.grid-paper`) | Lines every 18 px, ink at 7% | Reset card, notes |
| Lined paper (`.ruled`) | Line every 32 px, rose margin line at 52 px | Mood page, chat, footer. Text sits on the lines where practical |
| Kraft (`.kraft`) | `--kraft` with fibres and grain | Tickets, envelopes |
| Washi tape (`.tape`) | 120 × 30 px, uneven ends, 62% strength in dark. Types: mustard, stripe, dots, grid, kraft | At most 2 per item |
| Polaroid (`.polaroid`) | Frame 12 px, 14 px below, square photo, caption | Photos |
| Postage stamp (`.stamp`) | 112 px wide, scalloped edge made with a mask, logo mark inside | Decoration |
| Postmark (`.postmark`) | 110 px circle, 2 px sage line at 50%, two wavy bars | Decoration |
| Sticky note (`.sticky`) | 190 px, curled corner 26 px | Short notes |
| Label strip (`.label`) | Dark green or rose, spaced capitals, 13 px | Very short phrases |
| Ticket (`.ticket`) | 250 px, half-circle notches 10 px, dashed tear line 46 px from the right | Sessions, decoration |
| Index card (`.index`) | Rose top line at 52 px, blue lines every 30 px, a pin | Workshops |
| Envelope (`.envelope`) | Kraft, 270 px tall, triangular flap, letter showing | Link to chat |
| Peg and string | Wooden peg 16 × 46 px on a hand-drawn line | Stories |
| Paper clip, push pin, coffee ring | SVG or scan | Small details |
| Gel pen (`.gel`) | Handwriting font in `--gel`, with hand-drawn arrows | Notes beside pieces |

### 8.3 Light and shadow

- Light comes from the top left. Shadows fall down.
- Resting, dark: `0 1px 2px rgb(0 0 0 / .5), 0 8px 18px rgb(0 0 0 / .35)`.
- Lifted, dark: `0 3px 6px rgb(0 0 0 / .5), 0 18px 34px rgb(0 0 0 / .45)`.
- Resting, light: `0 1px 2px rgb(42 39 48 / .16), 0 6px 14px rgb(42 39 48 / .10)`.
- Lifted, light: `0 3px 6px rgb(42 39 48 / .16), 0 16px 30px rgb(42 39 48 / .14)`.
- Each shadow has two layers: a tight one where paper touches, and a soft one around it. On light paper they are tinted towards the ink colour, never grey-black.
- No glows, ever.
- One shared grain overlay for the page. Dark: 22%, soft-light, inverted. Light: 10%, multiply. If scrolling stutters on a mid-range phone, bake the grain into the images and remove the overlay.

---

## 9. Images, icons and logo

### 9.1 Photos

- Real photos only: the team's own, a friend's with permission, or properly licensed. **No AI-generated people, scenes or illustrations.**
- Scanned pressed flowers and leaves suit the album well. Use one at a time.
- Good subjects: a window, tea, sky, sea, a field, a hand holding something ordinary, a messy desk. Quiet, unposed, a little imperfect.
- Avoid: faces in distress, people holding their head, pills, dark tunnels, stock smiles, and body images.
- The prototype's five gradient "photos" (sky, sea, field, tea, window) are placeholders and must be replaced.
- Remove location data. Keep a record of who took each photo and their permission in `content/image-credits.json`.

### 9.2 Icons and doodles

- One hand-drawn set: scanned pen drawings, or paths with uneven lines, 2 px, round ends. Never stock Lucide icons, emoji or sparkles.
- Needed: menu, close, arrow, play, pause, stop, sound on, sound off, phone, message, clock, calendar, place, check, warning, outside link, bin, pin, clip, star outline, star filled, heart, spiral, leaf.
- Every icon in a control has a visible word beside it. The few that do not, such as close, have an `aria-label`.

### 9.3 Logo

- The mark: two drawn figures joined in an arch, with one outlined star and one filled star. File: `prototype/assets/logo-mark.png`.
- Header: 54 px wide, beside the word EMPATHWAY in Gambetta, spaced 0.04em. Footer: 70 px. Intro: up to 300 px. Smallest size: 32 px.
- Clear space: at least the width of one star on every side.
- Dark theme: currently inverted with a CSS filter. **Make a proper cream version** (`#ECE5D8`) instead.
- **Redraw the mark as SVG**, keeping the uneven ink edges. **[DECIDE]** who made the original, and that Empathway may use it.
- Never stretch, outline, recolour each figure separately, add a glow, or tilt it, except on a stamp.
- Also make: `favicon.ico`, `icon.svg`, `apple-touch-icon.png` (180 px), 192 and 512 px app icons, and a 1200 × 630 sharing image.

---

## 10. Motion

**Things move like paper, never like light.** Slow, physical, few.

### 10.1 Timing

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(.22, .61, .36, 1)` | Almost everything |
| `--ease-lift` | `cubic-bezier(.6, 0, .3, 1)` | Intro page lifting away |
| `--d-press` | 100 ms | Button press |
| `--d-quick` | 200 ms | Hover, focus, tabs, tooltips |
| `--d-settle` | 300 ms | Slips, menus, expanding cards |
| `--d-land` | 800 ms | Cards landing on the desk, home page only |
| `--d-exit` | 170 ms | Anything leaving. Exits are faster than entrances |

### 10.2 Rules

- Only `transform`, `translate`, `rotate`, `scale` and `opacity` move. Never `transition: all`. Never animate width, height or margin.
- Nobody waits for an animation. Any input interrupts it.
- Nothing bounces more than once.
- Try CSS first, then the Web Animations API, then Motion or GSAP.
- `transform-origin` is where the movement really starts. For SVG, move a `<g>` with `transform-box: fill-box`.
- Feedback changes more than colour: shape, icon or words too.
- Nothing loops for more than 5 seconds without a pause control. The breathing guide has one. The small breathing circle on the home card stops after two breaths.
- No autoplay, carousels, marquees or scroll hijacking.
- Build order: button states, validation, loading and success first. Decoration last.

### 10.3 Small interactions

| Interaction | Detail | Where |
|---|---|---|
| Card hover | Straightens to 0°, lifts 2 px, shadow deepens, 200 ms | Cards |
| Button hover and press | Up 2 px, then down 1 px with a flatter shadow | Main button |
| Focus ring | A pencil-like ring glides to the next element in 200 ms. With reduced motion it simply appears. Never hidden | Everywhere |
| Pin a slip | Slip straightens in 250 ms, pin drops 6 px | Mood check |
| Hold to confirm | Hold for 1.2 seconds while a line fills. Let go early and it drains back in 200 ms. **Keyboard:** hold Enter or Space. **Always also offer** a normal `Clear…` button with a confirm step, for people who cannot hold | Clear chat or journal |
| Menu from its origin | Grows from the button that opened it, 200 ms | Phone menu, filters |
| Tab glide | The front edge leads, the back edge catches up, 250 ms | Workshop filters |
| Skeleton handoff | Pencil-sketch outline fades into the content. Same size as the content | Workshop list |
| Button becomes progress | Keeps its words: "Joining…" | Waitlist |
| Success tick | Draws in one stroke, 300 ms | Waitlist, checkbox |
| Arrow | Moves 4 px right on hover | Text links |
| Snap slider | Gently snaps to minute marks | Timer length |
| Reading line | Thin pencil line showing progress | Body scan and long articles only |
| Error nudge | One 4 px move, always with written words. None with reduced motion | Form fields |
| Tooltip | First waits 400 ms, the next ones show at once. Prefer visible help | Rare |
| Ink underline (rough-notation) | One word per section, 900 ms, 3 px, `--rose` | "loud" in the home heading |

**Not used:** magnetic buttons, speed-based tilt, liquid hearts, ripple effects, glare, shimmer text, glowing rings, gooey menus, confetti, text turning into particles, counting numbers.

### 10.4 Reduced motion

With `prefers-reduced-motion: reduce`:
- No intro, 3D, parallax, landing, tilt, dotted hand, drawing-in or nudges. The three story sheets become an ordinary page.
- State changes are instant or a fade of up to 150 ms.
- The breathing guide switches to words and a countdown, with a still circle.
- Everything is still there and still works.
- The site reacts if the setting changes while the page is open. The prototype checks only once.
- Also add a visible `Reduce movement` switch in the footer, because many people do not know their device has the setting.

---

# Part C: What gets built

## 11. Site map and shared parts

### 11.1 Pages

| URL | Name in the menu | Idea | At launch |
|---|---|---|---|
| `/` | Home (logo) | The open journal | Yes |
| `/chat` | Talk | Letters on a notepad | Yes |
| `/reset` | Reset | The blank page | Yes |
| `/reset/breathe`, `/ground`, `/timer`, `/body-scan`, `/write` | none | One tool each, so each can be linked and shared | Yes |
| `/workshops` | Workshops | The corkboard | Yes |
| `/sessions` | Sessions | The appointment card | Yes, as a waitlist |
| `/help` | Get help now | Plain crisis page | Yes, **first page built** |
| `/about` | About (footer) | Who runs this, what it is and is not | Yes |
| `/privacy`, `/terms`, `/accessibility` | Footer | Policies in plain words | Yes |
| `/404`, `/500` | none | A torn page with a way forward | Yes |

Four items in the main menu, plus `Get help now`.

### 11.2 Header

- **Large screens:** mark and wordmark at the left. Paper index tabs in the middle right: Talk, Reset, Workshops, Sessions. `Get help now` at the far right, outlined.
- **Small screens:** mark (the word hides below 400 px), `Get help now`, `Menu` with an icon. The prototype hides the menu below 760 px with nothing in its place. That must be fixed.
- Current page: tab joins the page below it, with `aria-current="page"` and a small pencil line, not only a colour.
- Tab hover: up 3 px.
- Phone menu: a paper drawer grows from the button. Large links, 56 px tall, then `Get help now` again. Uses `<dialog>`. Escape, the close button and tapping outside all close it. Focus returns to `Menu`.
- Position: scrolls away on Home, Workshops and Sessions, and comes back when scrolling up. Fixed on Chat and Reset.

### 11.3 Footer

Dark ruled notebook page with a torn top edge. In this order:
1. **Crisis panel:** straight, 2 px border, no decoration. Two helplines and a link to `/help`.
2. Mark, and links: Talk, Reset, Workshops, Sessions, About.
3. Privacy, Terms, Accessibility, `Reduce movement`, later the light and dark switch.
4. "Empathway is a support space, not a replacement for professional care."
5. Contact email. **[DECIDE]** address.
6. One sticky note as decoration: "you made it to the bottom. that counts." Hidden on small screens.

### 11.4 Things every page has

- `Skip to content`, then `Get help now`, as the first two Tab stops.
- One `<h1>`, headings in order, `<main>`, `<nav aria-label="Main">`.
- An unhurried next step at the end. No dead ends.
- Works when the server is down. Chat, Reset and Help need no server at all.

---

## 12. Pages

### 12.1 Home: the open journal

Order: intro, scroll story with three sheets, mood check, four rooms, footer. The stories section is hidden until real stories exist.

#### Intro

| Time | What happens |
|---|---|
| 0.00 s | Paper page covers the screen. `Get help now` is already visible above it |
| 0.15–1.45 s | The mark is revealed from left to right, as if inked |
| 0.90–1.80 s | EMPATHWAY rises letter by letter, 0.05 s apart |
| 0.80 s | "Tap anywhere to skip" fades in. Say "tap or press any key", not "click" |
| 2.30 s | The page tips back and lifts away in 0.9 s |
| after | Pieces settle into place over 1.6 s, then "loud" is underlined |

- Any tap, key, wheel or swipe skips it at once.
- **Shows once per visit** (kept in `sessionStorage`), only on Home, and only when arriving at the top of the page. The prototype replays it on each load.
- Never shown with reduced motion.
- **Without JavaScript it must not appear.** In the prototype it covers the whole page for ever. Add the intro with JavaScript, or show it only under a `.js` class.
- The page behind is already loaded, and screen readers can use it straight away. The intro is `aria-hidden`.

#### Scroll story

A sticky stage inside a tall section. Scrolling moves a camera forward through paper pieces. Numbers from the approved prototype:

| Setting | Value |
|---|---|
| Section height | 460vh, so 360vh of scrolling. **Try 340vh.** Upset people should not have to scroll this far |
| Perspective | 1,100 px, origin 50% 46% |
| Camera travel | 3,400 px |
| Sheet depths | 0, −1,700 and −3,400 px |
| Sheet changes | At 30% and 75% of the scroll |
| Fade when passing | Starts 260 px past the camera, gone after another 320 px |
| Fade in the distance | Starts 1,500 px ahead, gone after another 1,100 px |
| Mouse turn | Up to 3.5° sideways and 2.5° up and down, easing 7% per frame |
| Entry | Pieces come from 1,400 px further away |

**The sheets**

| | Sheet 1 | Sheet 2 | Sheet 3 |
|---|---|---|---|
| Paper | Torn dark page, tape on both top corners, mark at the top right | Lined page with rose margin, striped tape | Grid page, dotted tape |
| Tilt | −1° | 1.5° | −1.5° |
| Handwriting | "you don't have to have the words yet." | "some days are ~~fine~~ heavy." | "so, where to?" |
| Heading | **A quiet place to land when everything feels loud.** (`h1`) | **Some are just loud. Both are allowed here.** | **Pick one small thing. That's enough for today.** |
| Text | "Talk it through, take a breath, or just sit here for a minute. No sign-up, no rush." | "Nothing to prove and nothing to fix right now. You can stay as long as you like, and leave whenever you want." | none |
| Main button | `Talk it through` → `/chat` | none | `Check in with yourself` → mood check |
| Second link | `Just breathe for a minute →` → `/reset/breathe` | none | `See what's inside →` → rooms |

**Pieces around them**

| Around | Pieces |
|---|---|
| Sheet 1 | Polaroids "the sky held on" and "slow waves"; label "you are not alone"; sticky "breathe in… breathe out"; stamp; postmark "gentle post 2026"; ticket "admit one: to a calmer day, No. 0001"; two stars; leaf; gel notes "me, trying." and "keep this one" with arrows; a heart; a pencilled date and time |
| Sheet 2 | Polaroids "tea first" and "the window i open first"; grid note "things that helped today: opening a window, one deep breath, this"; rose label "small steps still count"; pink sticky "it's okay to not be okay"; coffee ring; stamp "with care"; star; spiral; gel note "both. always both." |
| Sheet 3 | Polaroids "notice one thing" and "still here"; sticky "drink some water :)"; ticket "next stop: whatever you need, No. 0002"; label "keep going"; star; gel note "you got here ♡" |

- No piece may cover a sheet's text or links **at any screen size or scroll position**. Keep 24 px clear. On a 375 px phone the prototype's yellow sticky covers the start of "Just breathe for a minute", and the scroll hint overlaps the ticket and date.
- Phones: at most 4 pieces around each sheet, sideways positions at 42%, no mouse effect, no hand.
- Scroll hint: "scroll to turn the page" with an arrow, gone after 4% of the scroll. Three dots at the right show progress. Both are decoration.
- A `Skip the story` link sits after the first sheet's buttons and goes to the mood check.
- Sheets 2 and 3 can be read by screen readers and reached by keyboard. **When focus moves to a link on a hidden sheet, the page scrolls to that sheet.**
- Without JavaScript or with reduced motion: three straight sheets one under another, 56 px apart.

**The dotted hand**
- A 300 × 600 drawing: dots 6 px apart, finer 4 px dots where light falls, slightly displaced edges, arm fading out at the top. Colours `#A3B0DA` and `#C7CFEA`. Consider `--dusk` instead, because these lean towards the lavender we avoid.
- Between 36% and 48% of the scroll it reaches down at the left. Between 52% and 67% it lifts a polaroid captioned "a good memory" up and out, turning it 12°.
- 240 px wide. Hidden below 900 px. Movement is smooth and slow, with no grabbing jolt.
- Show it to a few people first. A hand from above must feel kind, not threatening. If anyone finds it unsettling, remove it.

#### Mood check

- Lined notebook page, up to 860 px wide, holes down the left, one strip of tape, a small heart, one polaroid at the lower right on wide screens.
- Handwriting: "pick one". The prototype says "or a few" but only one can be picked. **One at a time is the rule.**
- **H2:** "How are you feeling right now?" Text: "There's no right answer. We'll suggest one small thing that might help."
- Nine torn slips, each a `<button aria-pressed>`, at least 48 px tall, tilted 1° to 2.5°.
- Picking one straightens and pins it, unpins the last, and shows a sticky note below. Picking it again clears it. Focus stays on the slip.
- The answer is in the **body font**, inside a `role="status"` region that is always in the page. The prototype reveals a hidden region, which some screen readers miss.
- The choice is not saved or sent.
- Without JavaScript the slips become links to the matching tools.

| Slip | Answer | Link |
|---|---|---|
| anxious | "In for 4, hold for 4, out for 6. Once is enough." | `Breathe with me` → `/reset/breathe` |
| tired | "Tired is information, not failure. One small thing today." | `Try a 2-minute reset` → `/reset/breathe?minutes=2` |
| overwhelmed | "Name three things you can see right now." | `Do a grounding exercise` → `/reset/ground` |
| lonely | "You're not the only one feeling this tonight." | `Talk it through` → `/chat`. Also: `Talk to a person` → `/help` |
| numb | "Numb can be the mind taking a break. Try something gentle." | `Try a body scan` → `/reset/body-scan` |
| sad | "It's okay to be sad here. No need to explain." | `Write it down` → `/reset/write` |
| restless | "Give that energy a shape. Ten quiet minutes." | `Open the timer` → `/reset/timer?minutes=10` |
| actually okay | "Glad to hear it. Notice what helped." | `Write a note to future you` → `/reset/write` |
| hopeful | "Hold onto that. What sparked it?" | `Write it down` → `/reset/write` |

Under every answer, in small text: "Feeling unsafe? `Get help now`."

#### Four rooms

Kraft strip title "What's in here", then "Four rooms. Go wherever feels right today." Four different objects in an uneven arrangement:

| Room | Object | Position on large screens | Heading and text | Link words |
|---|---|---|---|---|
| Chat | Kraft envelope with a letter coming out | Left 2%, top 30 px, 460 px wide, −2° | **Talk it through.** "Write whatever's on your mind. An automated helper replies, at your pace." | Start writing → |
| Workshops | Pinned index card | Left 54%, top 0, 400 px, 2.5° | **Workshops.** Text depends on real workshops | See what's on → |
| Sessions | Ticket with notches | Left 8%, top 500 px, 470 px, 3° | **Sessions.** "Real people to talk to are coming soon. Save your spot." | Join the waitlist → |
| Reset | Grid paper with folded corner, clip and a small breathing circle | Left 58%, top 450 px, 380 px, −1.5° | **Reset.** "Breathing, grounding, and a quiet timer. Nothing else." | Take a breath → |

- The whole object is one link with one clear name.
- Cards land once: from 38° back, 60 px lower, over 0.8 s. Mouse tilt up to 5°.
- Decoration between them: one star, a rose label "one step at a time", one stamp.
- The sticky "new: sleep club!" is invented. Show a note only for a real workshop.
- Small screens: one column, 48 px apart, decoration hidden.

#### Notes left behind (after launch)

Four to six polaroids pegged to a hand-drawn string. Real stories only, with consent (section 4.8). Story text in the body font, because handwriting is too hard to read at this length. No masonry wall, carousel, stars or avatars. Until then, the space holds nothing. Do not write "coming soon".

---

### 12.2 Chat: letters on a notepad

#### Layout
- One notepad sheet, 640 px wide, in the middle. No side panel.
- Top: "Talk it through" (`h1`) and one line that is always visible: **"I'm an automated helper, not a person. I can listen and suggest small things."** with a link, `How this works`.
- Visitor's words: raised slip on the right, up to 80% wide. Helper's words: directly on the lined paper, on the left. Each has a hidden label for screen readers: "You wrote" and "Empathway replied".
- Bottom: the message box, fixed above the phone keyboard, with a `Send` stamp button. Above it, up to three suggested replies as paper slips.
- Menu on the page: `Clear conversation`, `Save as a text file`.
- Decoration: one strip of tape at the top. Nothing else.

#### Message box
- Label above: "What's on your mind?" Grows from 1 to 6 lines, then scrolls. At least 16 px text.
- **Enter makes a new line. Ctrl or Cmd + Enter sends.** Say so under the box on computers.
- Up to 2,000 characters. A count appears for the last 200. Never cut pasted text without saying so.
- `Send` is never greyed out. Sending an empty box gives: "Write a word or two first. Anything is fine."
- Do not turn on spellcheck underlines by force or correct anyone's words.

#### Opening
> "Hi. You can write anything here, in any order. It doesn't need to make sense."

Suggested slips: `I don't know where to start`, `I'm feeling anxious`, `I just need to vent`, `Help me breathe`.

#### How the helper works
Fixed rules, in the browser. No AI model. For each message:

1. Check safety (section 4.5). If level 2, show the crisis card and stop here.
2. Find feelings: anxious, sad, overwhelmed, angry, lonely, numb, tired, ashamed, grieving, hopeful, okay.
3. Find topics: sleep, study or work, family, relationships, money, health, loss.
4. Choose a reply type by turn: **reflect, then ask, then offer.**
5. Pick a line not used in this conversation. Fill in no names or details.
6. If nothing matches, use an honest fallback.

| Type | Purpose | Example |
|---|---|---|
| Reflect | Show the words were received | "That sounds like a lot to hold at once." |
| Allow | Take pressure off | "You don't have to fix it tonight." |
| Ask | One gentle, open question | "What's the loudest part of it right now?" |
| Offer | One small thing, easy to refuse | "Want to try one slow breath together? It's fine to say no." |
| Point to people | Suggest someone real | "Is there one person you could send a short message to?" |
| Fallback | Admit limits | "I'm not sure I understood that, and I don't want to guess. Do you want to say more, or try something quiet?" |

**Reply rules:** at most 35 words. One question at most. Never ask "why". Never say "I understand", "I feel", "I'm here for you" or "I care", because it cannot. No advice on medication, diagnosis or relationships. No exclamation marks. No pet names. Use the visitor's own feeling word. After two turns without a match, offer the tools and helplines instead of more questions. After about 15 turns, gently mention talking to a person.

At launch: at least 4 reflect lines and 3 ask lines for each feeling, plus the shared lines for the other types. Drafts are in [docs/CONTENT.md](docs/CONTENT.md), section 3. All of them need approval from the reviewer in section 4.

```json
{
  "id": "anxious-reflect-01",
  "type": "reflect",
  "feelings": ["anxious"],
  "topics": [],
  "text": "Anxious can be so loud. Thanks for putting it into words.",
  "suggestions": ["Help me breathe", "I want to keep writing"],
  "approvedBy": null,
  "approvedOn": null
}
```

The build refuses to publish any reply without `approvedBy`.

#### Pace and states

| State | What is shown |
|---|---|
| Empty | Opening message and slips |
| Replying | A pencil scribble draws itself for 0.6 to 1.2 s. Hidden from screen readers. The crisis card never waits |
| New reply | Announced politely (`role="log"`, `aria-live="polite"`). Only scroll down if the person was already at the bottom. Otherwise show `New reply ↓` |
| Clear | Hold or two-step confirm. Then: "Cleared. Nothing was kept." |
| Leaving with unsent text | The browser's own warning |
| Error | "Something went wrong on our side. Your words are still here. `Try again` · `Get help now`" |

#### Memory
- Kept only while the tab is open. Reloading clears it. Say so near the box: "This stays on your device and disappears when you close the page."
- `Save as a text file` lets people keep their own copy.
- `Leave quickly`: **[DECIDE]** whether to offer a button that clears the page and opens a neutral site, for people who are not safe at home.

#### If a real AI model is ever proposed
That is a different product with much higher risk. It needs clinical review, a data protection assessment, provider terms that fit health data, testing with crisis messages, and a new legal check. The browser safety check must still run first and always win. Do not just swap it in.

---

### 12.3 Reset: the blank page

Almost empty on purpose. **H1:** "What would help right now?" Five plain rows, each with a name, one sentence and a time. One tool at a time. Screens change with a fade of up to 200 ms.

| Tool | Row text | Time |
|---|---|---|
| Breathe | "Follow a circle, slowly." | 1–5 min |
| Ground | "Use your senses to come back to now." | About 3 min |
| Timer | "A quiet stretch of time." | You choose |
| Body scan | "Notice your body, bit by bit." | About 5 min |
| Write | "Put it on paper. Only you see it." | Any |

#### Breathe
- An ink circle fills and empties, from 55% to 100% of its size. One word inside: "In", "Hold", "Out". A count under it.
- Starts only when `Start` is pressed. "Get comfortable" shows for 3 seconds first.

| Pattern | Seconds | Notes |
|---|---|---|
| **Gentle** (default) | In 4, hold 4, out 6 | Same as the mood check answer |
| No holding | In 4, out 6 | Always visible |
| Box | In 4, hold 4, out 4, hold 4 | |
| 4-7-8 | In 4, hold 7, out 8 | Label: "Longer holds. Skip this if holding your breath feels uncomfortable." |

- Lengths: 1, 2, 3 or 5 minutes. Always finish on a full out-breath.
- Controls: `Pause`, `Stop`, `Sound`. Space pauses.
- Screen readers: announce each phase word only, politely, and let people turn that off.
- Optional vibration on phones, off to begin with. Hidden where not supported.
- Keep the screen awake during the exercise where the browser allows.
- End: "That's it. You did that." Then the check from section 4.7, `Again`, `Something else`.
- Use real time, not a frame count, so it stays correct if the tab is hidden.

#### Ground (5-4-3-2-1)
One card at a time. `Next` and `Back`. No timer. No typing needed.

1. "**5** things you can see. Big or small, near or far."
2. "**4** things you can feel. Your feet on the floor counts."
3. "**3** things you can hear. Listen past the loudest one."
4. "**2** things you can smell. Or two smells you like."
5. "**1** thing you can taste. Or one slow sip of water."
6. "You're here. That was the whole exercise."

Small circles can be tapped to count. They are optional. Let people swap a sense: "Can't use this one? `Swap it`" gives "Name something nearby that is soft, or blue, or old."

#### Timer
- A pencil line slowly shortens around a circle, with the time in the middle. No ticking or flashing.
- 5, 10, 15, 25 minutes, or a slider from 1 to 60 that snaps to whole minutes. Arrow keys work.
- `Start`, `Pause`, `Add 5 minutes`, `Stop`. The time shows in the page title.
- End: a soft chime only if sound is on, and "Time's up. No rush." Never a harsh alarm.

#### Body scan
- 10 short passages: feet, legs, hips, belly, chest, hands, arms, shoulders, face, whole body. About 30 seconds each.
- Moves on by `Next`, or automatically if `Read at a slow pace` is on. Never linked to scrolling, which is hard to control when tired.
- Example: "Notice your shoulders. You don't have to relax them. Just notice where they are."
- `Skip this part` is always there.
- **[DECIDE]** a recorded voice by a real person. If added, provide the text too.

#### Write
- A large plain sheet. Label: "Write whatever you like. Nobody else can see this."
- Optional starters: "Right now I feel…", "Something I'm carrying is…", "One thing that helped today…".
- **By default nothing is saved.** Leaving the page with text shows a warning.
- `Keep on this device` saves to this browser only and says: "Anyone who uses this browser could open it." Offer `Delete` right beside it.
- `Save as a text file` and `Clear` (hold, or two-step).
- No word count, no streaks, no reading the content.
- **Crisis words are not checked here**, because this space is promised to be private. The help link stays in the header.

#### Sound
Off until chosen. Rain, sea, or soft brown noise. Loops without a gap, fades over 1 second, volume control, under 1 MB each and loaded only when chosen. Use recordings we own or that are licensed CC0, and list the source. No YouTube.

---

### 12.4 Workshops: the corkboard

- One board of real cork, dimmed and low in contrast. Not full screen. **H1:** "Workshops". One line on what they are.
- Filters as paper index tabs: All, Sleep, Stress, Starting again, Other. **[DECIDE]** real categories. Cards that do not match **fade to 30% and leave the keyboard order**. After 250 ms the matching cards move to the front. A line announces "3 workshops". The filter is in the URL: `/workshops?topic=sleep`.
- Cards: index cards with a pin or tape, tilted up to 2°, text straight on the card. Three columns, two, then one.
- Each card: title, date and time with time zone, length, online or place, cost, places left, one sentence.
- **Open in place:** the card unpins, straightens and grows, others move down. Shows full text, who runs it, what to expect, whether cameras or talking are required, access information, and how to leave early. The URL becomes `/workshops?open=sleep-club`. Also give each one a plain page for sharing and search.
- Rubber stamp "New" once, on workshops added in the last 14 days.

| State | Shown |
|---|---|
| Loading | Pencil outlines of cards, only after 200 ms |
| None yet | "Nothing on the board yet. We're still planning." → `Try something in Reset` |
| None in this filter | "Nothing here for sleep right now." → `See all workshops` |
| Full | "Full" stamp and, if offered, `Ask for a place if one opens` |
| Cancelled | Stays for 7 days with a clear note |
| Past | Removed automatically |
| Error | "We couldn't load the workshops. `Try again`" |

**[DECIDE]** how people sign up. Default: a link to an outside booking page, with its name shown, until we have our own. Launch data comes from a file in the repository.

---

### 12.5 Sessions: the appointment card

- **H1:** "Talking to a real person is coming." Then: "We're not ready yet. Leave your email and we'll write once, when it opens."
- One large ticket holds the form. The form area is straight.
- Clear line above it: "This is a waitlist, not a way to get help today. **Need someone now? `Get help now`**"

| Field | Details |
|---|---|
| Name (optional) | "What should we call you?" up to 80 characters, `autocomplete="name"`. v2 required it. We do not need it |
| Email | Required, `type="email"`, `inputmode="email"`, `autocomplete="email"`, spellcheck off, up to 254 characters |
| What would you like support with? (optional) | Anxiety, Low mood, Relationships, Something else, **I'd rather not say** (chosen to begin with). With an email address, this can be health information. **Best left out at launch.** Ask when sessions open |
| How did you hear about us? (optional) | One line, up to 120 characters |
| I'm 18 or over | **[DECIDE]** the age rule. Ireland's age for children to agree to online data use by themselves is 16 |
| Agreement | Not ticked. "Keep my email so you can tell me when sessions open. I can ask you to delete it at any time." Links to Privacy |

- Button: `Join the waitlist`. Then "Joining…". Then the stub tears off along its dashed line in 500 ms: "You're on the list. We'll write to **name@…** once." Focus moves to this message.
- The same message appears if the address was already on the list, so nobody can check who has joined.
- If the server is slow to wake: after 4 seconds, "Still working. This can take up to a minute." After 60 seconds, the error. The words typed are never lost.
- Error: "That didn't save. Your details are still here. `Try again`, or email us."
- **Roadmap** under the form: a dashed pencil path with 4 stops: "Waitlist (now)", "Finding the right people", "A small trial", "Open to everyone". No dates unless they are real.
- No therapist photos, silhouettes or countdown.

---

### 12.6 Help, About, policies, errors

- **Help:** section 4.3.
- **About:** who runs Empathway, why, how the helper works, what it cannot do, who reviewed it, how it is paid for. Real names or an honest "a small student team". **[DECIDE]**
- **Privacy, Terms, Accessibility:** plain layout, no decoration, "last updated" date. Privacy follows section 16.
- **404:** torn page. "This page has gone missing. It's not you." Links: Home, Reset, `Get help now`.
- **500 and offline:** plain HTML with no scripts or outside files. Same links, with the helpline numbers written out.

---

## 13. Components

### 13.1 List

| Component | Main settings | Notes |
|---|---|---|
| `<Paper>` | `variant` (plain, ruled, grid, kraft), `torn` (none, top, bottom), `tilt`, `as` | Shadow on a wrapper when torn |
| `<Tape>` | `kind`, `position`, `angle` | `aria-hidden` |
| `<Polaroid>` | `src`, `alt`, `caption`, `tape`, `id` | Decoration uses `alt=""` |
| `<PaperSlip>` | `pressed`, `onToggle`, `id` | A real button |
| `<StickyNote>` | `tone`, `children` | Body font when it holds information |
| `<LabelStrip>`, `<PostageStamp>`, `<Postmark>`, `<GelNote>` | text, angle | Decoration only |
| `<Ticket>` | `stub`, `torn` | The torn state has words too |
| `<IndexCard>` | `workshop`, `expanded` | `aria-expanded`, `aria-controls` |
| `<Button>` | `kind` (primary, secondary, text), `loading`, `icon` | One primary per section |
| `<InkMark>` | `type` (underline, circle, highlight, bracket) | Wraps rough-notation. Loaded only on Home |
| `<Handwritten>` | `children` | Warns in development over 8 words |
| `<HoldToConfirm>` | `label`, `duration`, `onConfirm` | Always beside a two-step choice |
| `<CrisisNote>` | `size` (panel, card, line) | Takes no style settings, on purpose |
| `<HelplineCard>` | `helpline` | Reads from `helplines.json` |
| `<BreathingInk>` | `pattern`, `minutes`, `running` | Uses real time |
| `<RuledPage>` | `children` | Chat, footer |
| `<ScrollStory>` | `sheets`, `pieces` | Plain version by default, 3D added afterwards |
| `<DottedHand>` | none | Home only, wide screens |
| `<Field>` | `label`, `hint`, `error`, `type` | Connects all the accessibility parts |
| `<Header>`, `<MobileMenu>`, `<Footer>`, `<SkipLink>` | | Section 11 |
| `<Roadmap>`, `<FilterTabs>`, `<Skeleton>`, `<EmptyState>`, `<StatusMessage>` | | Sections 12.4 and 12.5 |

### 13.2 States every control needs

Normal, hover, keyboard focus, pressed, disabled, loading, error, success. Lists also need empty. Hover, focus and pressed have **more** contrast than normal, never less.

| Button | Normal | Hover | Pressed | Loading |
|---|---|---|---|---|
| Primary | Sage, dark text, 6 px corners, at least 52 px tall, 14 × 26 px padding, lower edge 2 px `#5F7A5A` | Up 2 px, edge 4 px | Down 1 px, edge 1 px | Same width, "…ing" words, small scribble |
| Secondary | Clear, 1.5 px ink outline | Background `--paper-2` | Down 1 px | Same |
| Text | Ink, 600, underlined 5 px below | Thicker underline, arrow moves | Dusk | Same |

One primary button in each section. At most two actions side by side.

### 13.3 Fixed tilt

Tilt comes from the item's id, so it never changes between visits, and server and browser always agree. Never use `Math.random()`.

```ts
export function seededTilt(id: string, max = 2): number {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const t = ((h >>> 0) % 1000) / 999;          // 0 to 1
  const deg = (t * 2 - 1) * max;
  return Math.abs(deg) < 0.4 ? 0.6 : +deg.toFixed(1); // never look accidentally straight
}
```

---

## 14. Words

### 14.1 Voice

Short, plain, warm, specific. Second person. Active. Read it aloud. If it sounds like a brochure, rewrite it.

- Headings: up to 8 words where possible. The approved home heading has 9 and stays.
- No hype, no promises, no "journey", no "unlock", no exclamation marks near difficult feelings.
- Avoid long dashes and lists of three adjectives.
- Buttons say what happens: "Take a breath", not "Get started". "Join the waitlist", not "Submit".
- Say "talking to a person" only when it is a person.

| Say | Not |
|---|---|
| ended their life, died by suicide | committed suicide, failed attempt |
| thinking about ending your life | suicidal person |
| living with depression | suffering from, a depressive |
| you can stop at any time | don't give up |
| it's okay if this doesn't help | this will make you feel better |
| something went wrong on our side | invalid input |

### 14.2 Shared wording

| Place | Words |
|---|---|
| Required field empty | "We need an email address to write to you." |
| Bad email | "Email needs an @, like name@mail.com." |
| Agreement missing | "Tick this box so we can keep your email." |
| Too long | "That's a bit long. Please keep it under 2,000 characters." |
| Too many tries | "That's a few tries in a row. Please wait a minute." |
| Offline | "You're offline. Reset still works, and so do these numbers:" |
| Copied | "Copied." |
| Footer | "Empathway is a support space, not a replacement for professional care." |

### 14.3 Page titles and descriptions

| Page | Title | Description |
|---|---|---|
| Home | Empathway: a quiet place to land | A calm space to write things down, take a breath, or find support. Free, with no sign-up. |
| Chat | Talk it through · Empathway | Write what's on your mind. An automated helper replies gently. Nothing you write leaves your device. |
| Reset | Reset: breathe, ground, rest · Empathway | Short, simple exercises for when everything feels loud. Free, with no sign-up. |
| Workshops | Workshops · Empathway | Small group workshops from Empathway. |
| Sessions | Sessions waitlist · Empathway | Leave your email and we'll write once when sessions with real people open. |
| Help | Get help now · Empathway | Free helplines you can call or text now, in Ireland and around the world. |

---

## 15. Accessibility and forms

Target: **WCAG 2.2 level AA**. Nothing ships with a known serious problem.

### 15.1 Everyone can use it
- Native HTML first: `<button>`, `<a>`, `<dialog>`, `<fieldset>`. ARIA only where HTML has nothing.
- Everything works by keyboard, in a sensible order, with no traps. Focus is always visible and never hidden behind the fixed header or message box.
- Targets are at least 44 × 44 px on touch screens and 24 px everywhere. The space around small ones counts.
- Works at 320 px wide, 200% text and 400% zoom, with no sideways scrolling. Never disable zoom.
- `touch-action: manipulation` on controls. Set the tap highlight colour on purpose.
- Meaningful pictures have alt text. Decoration has `alt=""` or `aria-hidden="true"`.
- Status messages are announced politely. Only the crisis card interrupts.
- `lang="en-IE"`. **[DECIDE]** other languages.
- Works in Windows high contrast mode: borders and focus rings remain visible.
- Test with NVDA and Firefox, VoiceOver on iPhone, TalkBack on Android, and with someone who is tired.

### 15.2 Forms
- Labels above fields, always visible. A placeholder may only show an example ending in `…`.
- Check a field when the person leaves it, not while typing. Remove the error as soon as it is fixed.
- Do not grey out the send button. Let people send, then move to the first problem.
- Errors sit beside the field, linked with `aria-describedby`, with an icon and words. They say what happened and how to fix it.
- Input text is at least 16 px, so iPhones do not zoom in.
- Correct `type`, `name`, `autocomplete` and `inputmode`. Never block pasting. Trim spaces at the ends.
- Enter sends single-line forms. In long text boxes it makes a new line.
- Warn before leaving with unsaved writing.

### 15.3 Loading and feedback
- Wait 200 ms before showing a loading state, then keep it for at least 400 ms, so it never flickers.
- Every action gets a response within 100 ms.
- Every list has an empty state. Every failure has a next step.
- Keep things people may share in the URL: filters, open workshop, tool and length. Never anything they wrote or how they feel.

---

# Part D: How it works

## 16. Privacy

What people write here may be health information, which has extra protection under GDPR (Article 9). **The safest data is data we never have.** This section is careful drafting, not legal advice.

| Data | Where it is | How long | Legal basis |
|---|---|---|---|
| Chat messages | The visitor's browser tab only | Until it closes | We never receive it |
| Mood choice, exercise answers | Browser tab only | Until it closes | We never receive it |
| Writing in Reset | Tab only, or this browser if they choose | Until they delete it | We never receive it |
| Theme, reduced movement | This browser, only when changed | Until cleared | Needed for what they asked |
| Waitlist details | Database in the EU | Until sessions open plus 3 months, or 12 months, whichever is first. Then deleted automatically | Consent |
| Server logs | Hosting companies | [CHECK] each provider | Running a secure service |

**Rules**
- No analytics, advertising, session recording, chat widgets or social embeds. If numbers are ever needed, count only page totals, without cookies or IP addresses, and never on Chat, Reset or Help.
- No cookie banner is needed while this stays true. Check in the browser's developer tools before each release.
- Never put feelings or written words in a URL, log, error report, page title or email subject.
- Fonts, scripts, sounds and pictures come from our own site.
- `Referrer-Policy: no-referrer`, so other sites are not told someone came from here.
- A **data protection impact assessment** must be done before launch, even with this small design, and again before storing any chat. **[CHECK]** with Ireland's Data Protection Commission guidance.
- **[DECIDE]** who is legally responsible (the data controller) and the contact address.
- People can ask to see or delete their data by email, answered within one month.
- Children: Ireland's digital age of consent is 16. Do not collect data from anyone younger. Reset and Help stay open to all, as they collect nothing.
- If chat were ever stored: separate consent, encrypted at rest, deleted on request, never in logs, never used for training, and only after a new assessment.

**Being open about automation.** EU rules that people must be told when they are talking to an AI system have applied since 2 August 2026. A helper made of fixed rules may fall outside the definition of AI. We tell people anyway, because it is right. **[CHECK]** if a model is ever added.

---

## 17. Security

### 17.1 What the launch site needs

| Risk | Protection |
|---|---|
| Code injected into pages (XSS) | React escapes text. **Never** use `dangerouslySetInnerHTML` with anything a person typed. The prototype uses `innerHTML` for mood links. Do not carry that over |
| Outside code | None loaded. Strict Content Security Policy below |
| Forged requests (CSRF) | The waitlist accepts JSON only, checks the `Origin` header, and uses `SameSite=Lax` cookies if any exist. Nothing changes on a GET request |
| Database injection | SQLAlchemy with parameters only. A database user that can only add to the waitlist table |
| Flooding | Limits per IP address: waitlist 5 per hour. Reply 429 with `Retry-After` |
| Robots | Hidden trap field, and a minimum time of 2 seconds. No CAPTCHA |
| Email injection | Reject line breaks in names and addresses |
| Leaked secrets | Environment variables only. Scan before each push. Turn on GitHub secret scanning. **This repository is public** |
| Weak dependencies | Lockfiles, automatic update alerts, `npm audit` and `pip-audit` on each pull request |
| Supabase open to the world | Turn on row-level security for **every** table with no public rules. The browser never gets a database key |
| Error details shown | Plain messages to visitors. Details in logs, never with personal data |
| Site copied to trick people | Register close domain names if possible. Two-factor sign-in on domain, hosting, GitHub and email |

### 17.2 Headers

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{random}'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self' https://api.empathway.life; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Cross-Origin-Opener-Policy: same-origin
```

This has not been tested against a built site. Next.js adds small scripts of its own, which need the nonce or a hash. Follow its current guide. If nonces force every page to be made on request, compare that cost with using hashes for static pages. v2's policy allowed Google Fonts and Fontshare. That is no longer needed.

### 17.3 Only if accounts are added later

- Passwords: **Argon2id** (`argon2-cffi` defaults), or scrypt with `N=2^15, r=8, p=1`, each with its own salt. Never plain text or fast hashes such as SHA-256.
- Sessions: signed with HMAC-SHA256, compared with `hmac.compare_digest`, short-lived, and can be cancelled. Do not keep them in `localStorage`.
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`.
- A CSRF token on every request that changes something.
- Sign-in limit: 5 tries a minute for each account, plus a limit per IP address.
- Account deletion that removes everything. The same message whether or not an address exists.
- A sign-in system from a trusted provider is safer than writing our own.

---

## 18. Technology, data and API

### 18.1 Tools

Versions checked on 23 December 2026. Commit lockfiles.

| Tool | Version | Use |
|---|---|---|
| Next.js (App Router) | 16.5.3, needs Node 20.9 or newer | Site. Build pages as static files wherever possible |
| React | 19.3.1 | |
| TypeScript | 7.1.2 | Strict mode |
| Tailwind CSS | 4.3.5 | With the tokens from section 5. Paper materials stay in their own CSS file |
| Motion (was Framer Motion) | 15.0.3 | Component changes, only where CSS is not enough |
| GSAP with ScrollTrigger | 3.15.1 | **Optional.** The prototype's story works without it in about 60 lines. Add only if it makes the story simpler. Free under its own licence |
| rough-notation | 0.5.1 | Ink underline |
| Rough.js | 4.6.6 | Roadmap and dividers. Better: draw once and save as SVG |
| perfect-freehand | 1.2.3 | Only if people can draw |
| Zustand | 5.1.1 | Only if shared state really grows |
| FastAPI, SQLAlchemy, Pydantic, Alembic | 0.168.4, 2.1.10, 2.14.4, 1.20.1 | Waitlist, later workshops |
| Playwright with axe | 1.66.1, 4.14.1 | Browser and accessibility tests |

**Dropped:** Three.js, React Three Fiber, drei, GLSL, Lenis, React Spring, custom cursor.

### 18.2 Hosting

| Part | Service | Watch out for |
|---|---|---|
| Site | Vercel | The free plan is reported to be for personal, non-commercial use. [CHECK] that Empathway fits |
| API | Render | Free services sleep after 15 minutes and take about a minute to wake. That is why only the waitlist uses it |
| Database | Supabase, in an EU region | Free projects are reported to pause after 7 quiet days. [CHECK]. Set a weekly check, or use a paid plan at launch |
| Domain | empathway.life | **[DECIDE]** is it bought, and who holds it? |

**Simpler option worth choosing:** launch with one Next.js server function that writes to Supabase, and add FastAPI only when it has more to do. One less service to wake, secure and pay for. **[DECIDE]**

### 18.3 Folders

```
app/                 page.tsx for each URL, layout.tsx, not-found.tsx, error.tsx
components/paper/    Paper, Tape, Polaroid, Slip, Ticket, IndexCard…
components/ui/       Button, Field, HoldToConfirm, StatusMessage…
components/safety/   CrisisNote, HelplineCard
components/home/     ScrollStory, DottedHand, MoodCheck, Rooms
components/reset/    BreathingInk, Grounding, Timer, BodyScan, Write
lib/chat/            normalise.ts, safety.ts, match.ts, reply.ts
lib/                 seededTilt.ts, storage.ts
content/             helplines.json, workshops.json, chat/*.json, copy.ts, image-credits.json
styles/              tokens.css, materials.css, globals.css
public/              fonts/, paper/, photos/, sounds/, icons/
backend/             main.py, routers/, models/, schemas/, tests/   (only if FastAPI is used)
prototype/           the approved look, kept for reference
tests/               unit/, e2e/, safety/
```

`lib/chat` replaces v1's `backend/chatbot/rules.py`. It has no dependency on React, so it can be tested alone or moved later.

### 18.4 Waitlist table

| Column | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key |
| `email` | text | Required, lower case, unique |
| `name` | text | Optional, up to 80 |
| `support_type` | text | Optional. Leave out at launch (section 12.5) |
| `heard_from` | text | Optional, up to 120 |
| `consent_version` | text | Required, for example `waitlist-v1` |
| `consented_at` | timestamptz | Required |
| `delete_after` | date | Required. A daily job deletes older rows |

### 18.5 API

`POST /api/waitlist`

```json
{ "email": "name@example.com", "name": null, "heardFrom": null, "consent": true, "consentVersion": "waitlist-v1", "website": "" }
```

`website` is the hidden trap field.

| Status | When | Body |
|---|---|---|
| 202 | Accepted, already listed, or trap field filled | `{ "ok": true }` |
| 400 | Not valid JSON, or over 4 KB | `{ "error": "bad_request" }` |
| 403 | Wrong origin | `{ "error": "forbidden" }` |
| 422 | A field is wrong | `{ "error": "invalid", "fields": { "email": "format" } }` |
| 429 | Too many tries | `{ "error": "slow_down" }` with `Retry-After` |
| 503 | Database not available | `{ "error": "unavailable" }` |

Write time under 500 ms once awake. `GET /api/health` returns 200 and nothing private. There is **no** `/api/chat` at launch.

### 18.6 Workshop data

```json
{
  "slug": "example", "title": "", "summary": "", "details": "",
  "topic": "sleep", "startsAt": "2027-02-03T19:00:00+00:00", "minutes": 60,
  "timeZone": "Europe/Dublin", "where": "online", "cost": "Free",
  "places": 12, "placesLeft": 12, "status": "open",
  "host": "", "cameraRequired": false, "access": "",
  "bookingUrl": "", "addedOn": "2027-01-10"
}
```

`status`: open, full, cancelled. This example is a shape, not a real workshop.

---

## 19. Speed, search and sharing

### 19.1 Limits

| Measure | Limit |
|---|---|
| Largest Contentful Paint, mid-range phone on 4G | 2.5 s, not counting time under the intro |
| Interaction to Next Paint | 200 ms |
| Cumulative Layout Shift | 0.1 |
| JavaScript on first load, compressed | Home 130 KB. Help 0 KB beyond the framework, and usable with none |
| Fonts | 150 KB in total |
| First screen of Home | 700 KB |
| Any picture | 120 KB |
| Lighthouse | Performance 90, Accessibility 95, Best Practices 95, SEO 95 or more |

- Pictures: AVIF or WebP, with width and height. Lazy-load all but the first screen.
- Pause the story and parallax when off screen. Read positions first, then write. Never both in turn.
- `will-change` only while something moves.
- Muted looping video instead of GIF, if ever needed, with a still for reduced motion.
- Test on a cheap Android phone, on iPhone low power mode, and with the processor slowed down.
- Reset and Help should work offline through a small service worker. If added, it must never serve old helpline numbers for more than a day.

### 19.2 Search and sharing
- Text is in the HTML. Titles and descriptions from section 14.3. Canonical links, `sitemap.xml`, `robots.txt`.
- One sharing picture: quiet, the mark and a dark page. **Links to Help and Chat must not show anything that could embarrass someone in a message preview.**
- Structured data: `Organization` and `WebSite`, and `Event` for real workshops only. No medical claims, no ratings.
- Preview copies of the site are hidden from search engines.

---

# Part E: Getting it done

## 20. Prototype review

Checked on 23 December 2026 by reading the code, and by opening it at 1440 × 900 and 375 × 812.

**Keep:** the overall look, home story and its settings, dark palette, heading and body fonts, torn slips and pin, four different room objects, dotted hand (after testing), crisis panel style, plain fallback for reduced motion.

| # | Problem | Fix | Section |
|---|---|---|---|
| 1 | Crisis help only at the bottom, after about 6,500 px of scrolling | `Get help now` in the header, `/help` page | 4.2 |
| 2 | "Talk to someone" opens an automated helper | "Talk it through" | 2.5 |
| 3 | No menu at all below 760 px | `Menu` and drawer | 11.2 |
| 4 | On a phone, a sticky note covers "Just breathe for a minute", and the scroll hint overlaps a ticket | Keep text clear, fewer pieces | 12.1 |
| 5 | Without JavaScript the intro never leaves | Add it with JavaScript only | 12.1 |
| 6 | Intro plays on every load | Once per visit | 12.1 |
| 7 | Mood answers are in handwriting | Body font | 6.3 |
| 8 | "pick one, or a few", but only one can be picked | "pick one" | 12.1 |
| 9 | Mood answer sits in a hidden region | Region always present | 12.1 |
| 10 | Invented quotes and "new: sleep club!" | Remove | 2.5 |
| 11 | Fonts and a script load from Google, Fontshare and unpkg | Host them ourselves | 16 |
| 12 | Links go nowhere: 14 are `#` | Real pages | 12 |
| 13 | Desk texture looks like wood, with visible joins | Scanned dark card | 8.1 |
| 14 | Reduced motion is checked only once | Listen for changes | 10.4 |
| 15 | Keyboard focus can land on links on hidden sheets | Scroll to the sheet | 12.1 |
| 16 | Stamp and ticket text is 10 px | Decoration only, or at least 13 px | 6.2 |
| 17 | Breathing circle on the card never stops | Two breaths, then still | 10.2 |
| 18 | Mark recoloured with a filter | Proper cream version, SVG | 9.3 |

Not checked: screen readers, real phones, speed, Safari or Firefox.

---

## 21. Ban list: what makes a site look AI-made

**Colour and surface**
1. Purple, indigo or blue gradients → flat pigment colours.
2. Neon glow, halos, glowing borders → one soft paper shadow.
3. Glass cards with blur → solid paper.
4. Gradient text → a marker stroke behind ink.
5. Blurry colour blobs → paper grain.
6. Dark mode with a neon accent → warm charcoal with muted sage. Dark is our default, so this matters more.

**Type**
7. Inter or the system font for everything → section 6.
8. Playfair with Inter. Caveat as handwriting → our fonts and real handwriting.
9. Huge, vague, centred headline ("Empower your mental wellness journey") → a smaller, specific, human line.

**Layout**
10. Centred hero, two buttons and a mockup → a journal page with one action.
11. A "✨ New" pill above headings → nothing.
12. Three identical icon cards in a row → different objects.
13. Bento grids → one collage moment.
14. Every section with the same height and rhythm → vary on purpose.
15. "01 / 02 / 03" steps → a drawn path, or plain sentences.
16. Counters ("10k+ happy users") → nothing.
17. Four-column footer of links → notebook footer, crisis help first.
18. Everything centred → left-aligned reading, off-centre decoration.

**Components and pictures**
19. Large rounded corners everywhere → square paper, 6 px on controls.
20. Emoji or stock Lucide icons → hand-drawn.
21. Sparkle icons → never.
22. AI illustrations, faceless blob people, AI stock photos → real photos and scans.
23. Testimonial carousels, fake avatars, five stars → real, consented notes or none.
24. Shimmer or light-sweep buttons → stamps and labels.
25. Glowing cursor → normal cursor.

**Motion**
26. Fade-up on every element → one group per section.
27. Particles, floating 3D shapes, shader backgrounds → paper. CSS depth on the home page is the only 3D.
28. Scroll hijacking and artificial smoothness → normal scrolling. Parallax only where section 2.4 allows.
29. Equal "random" tilt, or tilt that changes on each visit → fixed, varied, small.
30. Endless marquees and carousels → still content.

**Words**
31. Vague uplift ("Unlock your potential") → plain, warm, specific.
32. Dashes and triplets everywhere ("calm, centred, and connected") → short sentences.
33. "Get Started" → say what happens.
34. Placeholder text that ships → real words from day one.

---

## 22. Checks before any page is released

- [ ] **Safety:** `Get help now` is visible on every screen size, is reached within 2 Tab presses after the page loads, and works with JavaScript off. Numbers checked in the last 30 days.
- [ ] **Safety tests** for chat all pass (section 4.5). Replies are approved by the reviewer.
- [ ] **Cover the logo:** it still could only be Empathway.
- [ ] **Calm:** count the collage moments and empty space against section 3.
- [ ] **Ban list:** no matches. Run the Hallmark `audit` and `web-design-guidelines` skills, and fix what they find.
- [ ] **Reduced motion:** everything works and feels calm.
- [ ] **Every control** has all its states (section 13.2).
- [ ] **Sizes:** 320, 375, 768, 1024 and 1440 px, 200% text, on a real iPhone and a real Android phone. Nothing covers text.
- [ ] **Keyboard** and one screen reader, from top to bottom.
- [ ] **Automated accessibility check** finds no serious problem.
- [ ] **Speed** limits met, with the measured numbers written down.
- [ ] **Privacy:** network panel shows requests only to our own site. Storage is empty until the visitor chooses to save.
- [ ] **Security:** headers present, no secrets, dependency check clean.
- [ ] **Words** read aloud. Nothing invented. No `[DECIDE]` or `[CHECK]` left in what visitors see.
- [ ] **Five questions:** Is there one clear main action? Do deleting actions look and read differently? Do empty states say what to do next? Are errors specific and fixable? Does the phone version keep the same order of choices?

**Prompt for reviewing a screen with Claude:**

> Restate the user goal and list assumptions. Then return: (1) screen hierarchy and primary action, (2) states for default, hover, focus, disabled, loading, empty and error, (3) microcopy with character limits, (4) accessibility checks, (5) open questions ranked by risk. Mark anything unsupported as ASSUMPTION. Compare with DESIGN.md and quote the rule for each problem.

---

## 23. Build phases

This is the overview. **[docs/BUILD-GUIDE.md](docs/BUILD-GUIDE.md) splits it into 19 small steps**, with a prompt and a finish line for each, and says which can run side by side.

| Phase | Build | Done when |
|---|---|---|
| **0. Decide** | Answer the launch questions in section 24. Find the clinical reviewer. Scan materials. Make the handwriting font | Answers are written into this file |
| **1. Base** | Next.js, tokens, self-hosted fonts, layout, header, footer, `<CrisisNote>`, **`/help`**, `/404`, headers, tests on every pull request | `/help` works with JavaScript off, and scores 95+ for accessibility |
| **2. Materials** | All paper components on one internal page, `seededTilt`, buttons, fields, every state | Looks handmade beside the prototype. Works at 320 px |
| **3. Reset** | Chooser and five tools. Breathe first | Each tool works by keyboard, with a screen reader, and offline |
| **4. Home** | Plain version first, then the 3D story, intro, mood check, rooms, hand | All 18 prototype problems are fixed. Section 22 passes |
| **5. Chat** | Safety check first, with its tests. Then replies, layout, clear and save | Every safety test passes. The reviewer has signed off |
| **6. Workshops and Sessions** | Board, filters, waitlist, database, deletion job | Each state in sections 12.4 and 12.5 has been seen working |
| **7. Launch check** | About and policies, data protection assessment, full section 22, 5 test users | Everyone found help in under 10 seconds. No open serious problem |
| **8. Small launch, then public** | Share with a small group, fix, open to everyone | Monthly helpline check is in someone's calendar |
| **Later** | Light mode, real stories, sessions, other languages | Each gets its own section here first |

This moves Reset before Home and puts Help first, unlike v2, because those matter most to someone in distress.

**Useful test cases:** level 2 message as the very first message; crisis words typed with mistakes; help link pressed during the intro; phone keyboard open in chat; Back button after opening a workshop; waitlist with the server asleep; storage blocked; tab hidden for 5 minutes in the middle of a breathing exercise; 2,000-character message; right-to-left text and emoji pasted into chat.

---

## 24. Open decisions

| # | Question | Default until answered | Blocks launch |
|---|---|---|---|
| 1 | Who is the qualified reviewer for safety, chat and exercises? | None. Chat does not launch without one | **Yes** |
| 2 | Which countries' helplines? | Ireland, plus findahelpline.com | **Yes** |
| 3 | Who is legally responsible, and what is the contact email? | Not published | **Yes** |
| 4 | Minimum age for the waitlist and chat? | Waitlist 18+. Chat 16+ stated, not checked | **Yes** |
| 5 | Is the domain bought and connected? | Preview address | **Yes** |
| 6 | Who checks helplines each month? | Nobody yet | **Yes** |
| 7 | OK to use "Talk it through" instead of "Talk to someone"? | Yes | No |
| 8 | Who writes the alphabet for the handwriting font and the gel notes? | Reenie Beanie | No |
| 9 | Who can photograph the materials and take real photos? | Prototype textures and no photos | Photos: yes |
| 10 | Who made the logo mark, and may we use it? | Current file | **Yes** |
| 11 | Workshops: real categories, sign-up method, and does someone need an editing screen? | Data file, outside booking link | Only if workshops launch |
| 12 | Waitlist: does the team also need an email for each entry? | Database only | No |
| 13 | One server function, or FastAPI and Render? | One server function | No |
| 14 | `Leave quickly` button in chat? | Ask the reviewer | No |
| 15 | Real sound recordings and a voice for the body scan? | Launch without | No |
| 16 | Stories: who reads and approves them? | No stories | No |
| 17 | Is the hand comforting or unsettling? | Test with 5 people | No |
| 18 | Which languages, for the site and for crisis detection? | English only, and the page says so | No |
| 19 | Whose names, or what description, go on the About page? | None. The page stays unpublished | **Yes** |
| 20 | Are the mockups in `prototype/pages.html` approved? | Use them | No |

---

## 25. Resources

Skills and libraries marked "from v2" were chosen earlier and not re-checked for this version. Before installing a skill, read what it does and check its licence.

### Skills
| Resource | Use |
|---|---|
| `web-design-guidelines` ([source](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)) | **Already in `.claude/skills/`.** Checks pages against [Vercel's interface guidelines](https://vercel.com/design/guidelines). We do not follow its Title Case rule |
| [nutlope/hallmark](https://github.com/nutlope/hallmark) | Its `audit` scores a page against generic-design patterns |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Spacing, type, motion |
| [emilkowalski/skills](https://github.com/emilkowalski/skills), `emil-design-eng` | Interaction polish |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Only if GSAP is used |
| [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) (MIT) | Art direction, and `scripts/look.mjs` takes screenshots at 1440, 1024, 768, 390 and 320 px. Install: `/plugin marketplace add Leonxlnx/taste-skill`, then `/plugin install taste-skill@taste-skill`. Needs Node 22+ and Chrome. It runs the page's scripts, so use it only on our own site. Rules we adopt: write the first sentence before the layout; keep phone navigation short; keep text and controls outside moving layers |

Mentioned in a video but never checked: Astryx, Hairline, 21st.dev, Unslop. Ready-made component libraries pull towards the generic look, so use them for behaviour only.

### Libraries and craft
| Resource | Use |
|---|---|
| [rough-notation](https://github.com/rough-stuff/rough-notation), [Rough.js](https://github.com/rough-stuff/rough), [perfect-freehand](https://github.com/steveruizok/perfect-freehand) | Hand-drawn marks |
| [Calligraphr](https://www.calligraphr.com) | Handwriting font |
| [og2701/scraps](https://github.com/og2701/scraps) | Paper component ideas, reference only |
| [Retro scrapbook CSS demo](https://drjulsgilliam.github.io/HTML-CSS-Visual-Playground/retro-scrapbook.html) | Polaroid, tape and torn notes in CSS |
| [smooothy](https://smooothy.federic.ooo/) ([code](https://github.com/vallafederico/smooothy)) | Slider for stories, if ever needed. Check its licence |
| [Osmo Supply](https://www.osmo.supply/) | Free easing curves, film grain, draw-on-scroll ideas |
| [annnimate](https://annnimate.com/) | Torn Paper Transition, Scatter Cluster and Photo Stack Gallery as ideas. Mostly paid |

### Look
| Reference | Take from it |
|---|---|
| igloo.inc | Scroll story, intro, depth |
| [Maxima Therapy](https://maximatherapy.com/) ([capture](https://www.details.so/inspo/maximatherapy-32dfc3)) | Chunky cut-paper drawings, and a drawer menu like a paper card. Warm without being clinical |
| [Polecat](https://www.details.so/inspo/polecat-yjjuac) | Rich art on one side, quiet text on the other |
| [J-Vers](https://www.details.so/inspo/j-vers-xlxbzq) | One heading, one line, one button, lots of space. The story sheets should feel this calm |
| [Pacôme Pertant](https://www.details.so/inspo/pacomepertant-177b69) | Dotted hand, slow movement, small tilted labels |
| [SEATED](https://www.awwwards.com/sites/seated), [Designmodo roundup](https://designmodo.com/scrapbook-website-design) | Collage with restraint |
| Pinterest board | Take stamps, ticket stubs, ruled paper, polaroids, labels. Leave dense full-page collages |
| [details.so](https://www.details.so/inspo), [maxibestof.one](https://maxibestof.one/) | Browse "Health", "Organic", "Pinned Scroll", "Preloader" |

Copy principles, never another site's drawings, words or layout.

### Reading, from v2
[Microinteractions](https://designer-rahul.jaraware.com/blog/microinteractions-in-ui-design) · [illos.dev guide](https://illos.dev/guides/micro-interactions) · [20 micro-interaction prompts](https://chloe.hobbyland-group.com/en/article/claude-20-ui-micro-interactions-prompts) · [Common UI mistakes](https://www.inspireca.design/blog/common-ui-design-mistakes-and-how-to-fix-them) · [Claude design workflow](https://www.geekscoder.com/how-to-use-claude-for-design-workflows-brief-prompt-critique-handoff-7f771a93ad137a8a788f) · [Prompt pack](https://vibeloadout.com/free/vibe-coding-prompt-pack.html) · [Web security article](https://e-book.download/en/blog/web-security-scrypt-hmac-xss-csp-csrf-rate-limiting/)

### Safety, privacy and hosting, checked for v3
- [HSE: mental health supports and services](https://www2.hse.ie/mental-health/services-support/supports-services/) and [findahelpline.com](https://findahelpline.com)
- [Samaritans: communicating with users in distress](https://samaritans.org/about-samaritans/research-policy/internet-suicide/guidelines-tech-industry/communicating-with-users), [guidelines for sites](https://www.samaritans.org/about-samaritans/research-policy/internet-suicide/guidelines-tech-industry/guidelines/) and [online safety guidelines in Ireland](https://www.samaritans.org/samaritans-ireland/about/ireland-media-guidelines-and-online-safety/online-safety-guidelines-in-ireland/)
- [Data Protection Commission: when an impact assessment is needed](https://www.dataprotection.ie/sites/default/files/uploads/2018-11/Data-Protection-Impact-Assessment.pdf) (2018, found through search, not read in full)
- [Goodwin: EU AI transparency duties in force](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force) (law firm summary, found through search)
- [Render: free services](https://render.com/docs/free.md). The Vercel and Supabase limits came from third-party articles, so confirm them on the official pages.
