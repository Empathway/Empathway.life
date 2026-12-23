# BUILD: make the whole website from one word

When someone types `BUILD`, Claude follows this file and [BUILD-GUIDE.md](BUILD-GUIDE.md) from step 1 to step 17, without stopping between steps. Step 18, launching, is always a person's decision.

## For the person typing it

1. Install [Node](https://nodejs.org) 22 or newer, and Git.
2. Get the project, then start Claude Code inside its folder:
   ```
   git clone https://github.com/Empathway/Empathway.life.git
   cd Empathway.life
   claude
   ```
   You can also open the repository in Claude Code on the web.
3. Type `BUILD`.

It is a long job. Claude may ask permission to run commands. If it stops, or you reach a usage limit, open Claude in the same folder and type `BUILD` again. It carries on from the last finished step.

**What you get:** the finished website running on your computer, a draft pull request, and `docs/LAUNCH.md`, a short list of what only people can do.

**What it cannot do:** approve its own mental health content, choose who is legally responsible, or prove that it works for people in distress. Those parts are built, then kept switched off until someone supplies what is missing. The rest of the site is complete without them.

---

## For Claude: how to run

### Start or carry on
1. Read `CLAUDE.md`, all of `DESIGN.md`, `docs/PAGE-LAYOUTS.md`, `docs/CONTENT.md` and `docs/BUILD-GUIDE.md`. Open both prototypes in a browser and look at them.
2. If `docs/BUILD-PROGRESS.md` exists, check that its finished steps really work, then carry on from the first unfinished one. If not, create it with a row for each step 1 to 17: status, evidence, assumptions, problems.
3. Work on one branch, `build/site`, or on the branch this session was given if it is not `main`. If `build/site` exists on GitHub, continue it. This replaces "one step, one branch" and "new session for each step" in the build guide.

### For each step
1. Read its prompt and every section it names again. Do not rely on memory.
2. Build all of it, with tests.
3. Run type check, tests and a production build. Look at screenshots at 375 and 1440 px beside the mockup. Fix what is weak, then look again.
4. Check each "Done when" line. If a line needs a person, such as five testers or a real phone, do the closest check you can, add it to `docs/LAUNCH.md`, and carry on. Never claim that the person's check was done.
5. Update `docs/BUILD-PROGRESS.md`, commit, and push the branch. If you cannot push, keep the commits and say so at the end.

### Do not stop to ask
Use the defaults in DESIGN.md section 24 and the table below, and write down each assumption. Typing `BUILD` approves: the items in DESIGN.md 2.5, the mockups, packages listed in DESIGN.md 18.1, and the tools that step 1 of the guide needs for tests. It does not approve merging, deploying, creating accounts, spending money, or sending anything to anyone.

Stop only if Node or Git is missing, the same problem has survived three different fixes and blocks every remaining step, or going on would break a safety rule.

### When something is missing

| Missing | Do this |
|---|---|
| Legal name, contact email, team names | Read them from `content/site.json`. Create it with every value `null`. Never make one up |
| About, Privacy, Terms or Accessibility facts | Build the pages. In previews, show the brackets, marked as missing. The release check fails while any are left |
| Reviewer for chat replies | Build all of chat. Set `approvedBy` to `null`. Chat is **off** in the public version (see below) |
| Crisis phrase lists | Never write them. Use the made-up test words from step 11 |
| Reviewer for exercises | Build them from the drafts. List them in `docs/LAUNCH.md`. The release check fails until they are approved |
| Database | Build and test the waitlist against a local or fake database. With no database settings, hide the form and show: "The waitlist isn't open yet." Never show success for an email that was not saved |
| Workshops | Empty file, empty board |
| Photos | Use real photos from a source whose licence allows this use, and record the licence and source in `content/image-credits.json`. If you cannot confirm the licence, leave the photo out and use another paper object. No AI images, and no gradient placeholders |
| Scanned paper | Use the prototype's CSS and SVG materials, with the desk texture fixed |
| Handwriting font | Reenie Beanie |
| Gambetta licence unclear | Use an open-licence serif with a similar warmth, and record which |
| Logo as SVG | Make a cream version of the current file. Trace it to SVG only if the result matches it. List the rights question in `docs/LAUNCH.md` |
| Sound and voice recordings | Leave the controls out |
| Helpline facts marked [CHECK] | Read the official website. Use the fact only if it is there, and save the link. If you cannot confirm it, leave that helpline out. 999 and 112 stay in. A person confirms every number before launch |
| Helpline check over 45 days old | Warn in development and previews. Fail only the release check |

### Two versions of the site

- **Preview:** everything is visible, for the team and reviewer. It has `noindex` and a plain line at the top: "Preview, not open to the public". In preview chat, the crisis card is always showing, because the real phrase lists do not exist yet.
- **Public:** only what is ready. This is the default, so a mistake in settings can never switch on something unapproved.

While chat is off in the public version, it must not look like something is missing:
- Leave Talk out of the header, menu, footer and rooms. Three rooms are arranged as a finished layout.
- On Home, the main button is `Take a breath`, which opens Breathe. The second link, `Just breathe`, is left out.
- Mood answers that lead to chat lead to Write or Ground instead.
- `/chat` shows the short message in step 12 of the guide, with links to Reset and Help.
- No page text promises chat.

### The release check

Make one command, `npm run launch-check`. It fails, with a plain list, if any of these is true: a value in `content/site.json` is missing; visible text has square brackets, `[DECIDE]` or `[CHECK]`; exercises are not approved; chat is on but its replies or phrase lists are not approved; a helpline check is over 45 days old; an image has no credit; the waitlist is on without a database; or a test fails. **It is meant to fail after BUILD.** That is correct, not a bug. Never weaken it to make it pass, and never fill in approvals yourself.

### Quality bar

After step 17, before saying you are finished:
1. Look at every page and state at 320, 375, 768, 1024 and 1440 px. For each, write down the three weakest things and fix them. Do this twice.
2. Put Home beside `prototype/home.html`. It must look at least as handmade, with all 18 problems in DESIGN.md section 20 fixed.
3. Run the ban list (section 21), the page checks (section 22), and the three review prompts in step 17.
4. Click through the public version as a visitor. There must be no dead link, empty space where something is switched off, placeholder, console error or outside request.
5. Turn JavaScript off and reach a helpline. Turn on reduced motion and use every page.

### Finish
1. Write `docs/LAUNCH.md`: what a person must supply or do, in order, with the exact file and field for each, and how to publish and go back. Keep it to one page.
2. Update `README.md` with how to run the site.
3. Push, and open a **draft** pull request into `main`. Do not merge or deploy.
4. Start the site and give its local address. Then say what is finished, what is switched off and why, what you could not check, and the first thing the person should do next.
