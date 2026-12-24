# Build progress

Kept by `BUILD` (see [AUTOBUILD.md](AUTOBUILD.md)). One row per step. A step is finished only when its evidence is written here.

Branch: `build/site`. Started 24 December 2026.

| Step | Makes | Status | Evidence | Assumptions | Problems |
|---|---|---|---|---|---|
| 1 | Project base | Not started | | | |
| 2 | Header, footer, Help | Not started | | | |
| 3 | Paper materials and controls | Not started | | | |
| 4 | Reset chooser | Not started | | | |
| 5 | Breathe | Not started | | | |
| 6 | Ground, Body scan | Not started | | | |
| 7 | Timer, Write, sound | Not started | | | |
| 8 | Home, plain version | Not started | | | |
| 9 | Home, 3D story and intro | Not started | | | |
| 10 | Home, hand and polish | Not started | | | |
| 11 | Chat safety check | Not started | | | |
| 12 | Chat | Not started | | | |
| 13 | Workshops | Not started | | | |
| 14 | Sessions waitlist | Not started | | | |
| 15 | About, policies, error pages | Not started | | | |
| 16 | Speed, search, offline | Not started | | | |
| 17 | Full check | Not started | | | |

## Conventions

Later steps follow what earlier steps set up. Each step adds its own here.

## Step 0: what was unclear, and the reading chosen

- The build guide says "one step, one branch" and "a new session for each step". AUTOBUILD.md replaces both for `BUILD`: one branch, `build/site`. Each step is still built in a fresh session that reads the documents again.
- DESIGN.md 23 says the build guide has 19 steps. It has steps 0 to 18.
- DESIGN.md 22 asks for the Hallmark `audit` skill. Only `web-design-guidelines` is in the repository, and DESIGN.md 25 says to read and licence-check a skill before installing it. Hallmark is not installed; it is listed in LAUNCH.md for a person to decide.
- DESIGN.md 12.1 gives the story section as 460vh and says "Try 340vh". 340vh is used, because upset people should not have to scroll far.
- DESIGN.md 12.1 gives the hand's colours as `#A3B0DA` and `#C7CFEA` and says to consider `--dusk` instead. `--dusk` is used, since the others lean towards the lavender the design avoids.
- Open decisions (DESIGN.md 24) use their defaults: no reviewer (chat off in public), Ireland helplines plus findahelpline.com, nothing published about who is responsible, waitlist 18+, one server function instead of FastAPI, Reenie Beanie for handwriting, no sound, no stories, English only.

## Detailed notes by step
