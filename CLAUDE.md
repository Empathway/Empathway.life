# Rules for this repository

Empathway is a calm, handmade-looking mental health support site. Visitors may be in real distress. Safety comes before looks.

## BUILD
If the user's message is `BUILD` (any capitals), or asks to build the whole site, follow `docs/AUTOBUILD.md` from start to finish without asking questions between steps. It covers steps 1 to 17, on one branch, and allows pushing that branch and opening a draft pull request. All the "Never" rules below still apply.

## Read first
1. The step you were asked for in `docs/BUILD-GUIDE.md`
2. The sections it names in `DESIGN.md` (rules), `docs/PAGE-LAYOUTS.md` (where things go) and `docs/CONTENT.md` (words)
3. For anything visual, `prototype/home.html` and `prototype/pages.html`

If they disagree: safety (DESIGN.md 4), privacy and security (16, 17), accessibility (15), calm (3), then looks. DESIGN.md beats the other files and the prototypes.

## Always
- Do only the step you were asked for, on its own branch (`BUILD` is the exception). Never push to `main`, publish or deploy unless told to.
- Keep `Get help now` visible and working on every page and size, without JavaScript and during any animation.
- Take helpline numbers only from `content/helplines.json`, once it exists.
- Copy wording exactly from CONTENT.md and DESIGN.md. Leave `[square brackets]`, `[DECIDE]` and `[CHECK]` in place and mention them.
- Build phone, keyboard, screen reader and reduced-motion versions with the feature, not later.
- Look at your work: screenshots at 375 and 1440 px beside the mockup. Fix what is weak before saying it is done.
- Check current official docs before using a framework or hosting setting.
- Finish by saying what you tested, what failed and what you could not check.

## Never
- Write or guess crisis phrase lists, clinical advice, helplines, reviews, visitor stories, workshops or staff. A person supplies these.
- Mark anything as approved. Only the human reviewer can.
- Suggest that the chat helper is a person, or that it feels, cares or understands.
- Send, store or log what visitors write or how they feel. The waitlist form is the only thing that reaches a server.
- Add analytics, trackers, outside fonts, embeds, CDNs, AI models or new dependencies without asking. Packages listed in DESIGN.md 18.1, and test tools needed by step 1, are fine.
- Decorate, tilt, animate or hide crisis information.
- Use anything in the ban list (DESIGN.md 21): gradients, glow, glass, large rounded cards, stock icons, emoji, AI images, particles, scroll hijacking.
- Commit secrets or personal data. This repository is public.

## Skill
Run `web-design-guidelines` on each page before it is finished. Ignore its Title Case rule: we use sentence case.
