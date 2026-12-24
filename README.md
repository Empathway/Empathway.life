# Empathway.life

A quiet, handmade space to write things down, take a breath, or find support.

**Status:** built, not published. A production build stops until the release check passes, so nothing can go public early. People still have to supply facts and approvals before launch: see **[docs/LAUNCH.md](docs/LAUNCH.md)**.

## Run it

You need Node 22.18 or newer.

```sh
npm ci
npm run build:public && npm run start:public     # what visitors will get, on http://localhost:3000
npm run build:preview && npm run start:preview   # everything, with a "Preview" banner
```

To use another port, add it after two dashes: `npm run start:public -- -p 4000`. Always build with these commands, never plain `next build`: they add the security hashes, and without them no script on the page runs.

The two versions differ on purpose. In the Public version chat is off and the waitlist form is hidden until a reviewer approves the chat content and a database is set up. The Preview version shows everything and is hidden from search engines.

## Check it

```sh
npm run typecheck      # types
npm test               # unit tests
npm run test:e2e       # builds both versions, then runs the browser tests (first time: npx playwright install chromium)
npm run launch-check   # the release check: fails until the facts and approvals in docs/LAUNCH.md are in
```

`launch-check` is meant to fail for now. Do not change it to make it pass.

## How it was built

Open this repository in Claude Code and type `BUILD`. Details are in **[docs/AUTOBUILD.md](docs/AUTOBUILD.md)**. What each step did, tested and could not check is in **[docs/BUILD-PROGRESS.md](docs/BUILD-PROGRESS.md)**.

## What's here

- **[DESIGN.md](DESIGN.md)**: the design rules and the reasons for them. Start here.
- **[docs/BUILD-GUIDE.md](docs/BUILD-GUIDE.md)**: how to build the whole site, step by step, with prompts for Claude.
- **[docs/PAGE-LAYOUTS.md](docs/PAGE-LAYOUTS.md)**: where everything goes on each page, on computers and phones.
- **[docs/CONTENT.md](docs/CONTENT.md)**: all the words, including draft chat replies and policies.
- **[prototype/home.html](prototype/home.html)** and **[prototype/pages.html](prototype/pages.html)**: how Home and every other page look. Download the repository and open them in a browser.
- **[docs/LAUNCH.md](docs/LAUNCH.md)**: what people must do before launch, and how to publish and go back. Every task in detail: [docs/LAUNCH-DETAILS.md](docs/LAUNCH-DETAILS.md).
- **[CLAUDE.md](CLAUDE.md)**: rules Claude Code reads automatically.
- **`.claude/skills/web-design-guidelines`**: interface and accessibility checks for Claude Code.

Empathway is a support space, not a replacement for professional care. If you need help now, call your local emergency number or find a free helpline at [findahelpline.com](https://findahelpline.com).
