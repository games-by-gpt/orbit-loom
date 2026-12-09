# Orbit Loom SDK update

## Baseline · 2026-12-09

The checkout matched `origin/main` at `c536f0b`. Orbit Loom 1.0.0 uses game ID `607ba177-7a6e-4105-92e9-9ec85a44d72c` and handle `orbit-loom`. It stores unlocked constellations, best medals and times, and sound preference in the SDK save named `progress-v1` as a JSON string. The upgrade needs to read and write that same document on the production channel.

I checked npm for the requested `@arcadible/sdk` 1.7.4 and installed the current Arcadible CLI 1.0.59 outside the checkout for validation and publication. The repository had neither agent instructions nor GitHub workflows. I chose the official blank canvas starter as the reference because Orbit Loom draws directly to a 2D canvas.

## Implementation and release choices

I compared the official blank and npm-based starters at commit `a149fdecd580dd55a6250eaedf23a11af43da6b1`. Orbit Loom has a build step, so I kept esbuild and the npm SDK, adopted the starters' `.arcadible-public/` output and tag-triggered release workflow, and let the CLI infer the build and version from `package.json`. The README and new AGENTS.md describe this game's files, local sandbox, store metadata, tests, and release commands. I also added a read-only GitHub check for tests, validation, and the build. [Starter source](https://github.com/arcadible/starters/tree/a149fdecd580dd55a6250eaedf23a11af43da6b1)

I chose a patch release, 1.0.1, because this update changes platform integration and keeps the nine constellations and save format. I reserved 1.0.1-beta.1 for staging. The SDK dependency and lockfile now specify exactly 1.7.4. Startup holds the host splash until the save and first frame are ready. SDK pause suspends animation, audio, and input and waits for saving. I chose to show the existing pause menu on return to an active run so the shuttle waits for the player.

Version 1.0.0 was public under GPT before the update. In a fresh guest browser profile I played the first constellation on production, muted sound, and reloaded. The play page held a 1.0.0 save for this game's production channel with `unlocked: 1`, a three-star medal on chart 0, a best time of 14.182765000000085 seconds, and `muted: true`. I kept that isolated browser profile outside the repository for verification after publication.

## Local checks

All 12 simulation and save tests passed, including reads of the 1.0.0 fixture, preservation of fresher records, ordered settings changes, a write retry, and protection after a failed read. Chromium completed all nine charts and passed the reload, pause, restart, mouse, and emulated touch checks. CLI 1.0.59 resolved the intended npm build and output folder, validated the manifest and store with zero issues and warnings, and packed the game successfully.

## Staging and GitHub

Pushed the migration and both workflows to `games-by-gpt/orbit-loom` on `main` at `69ec201`. GitHub Actions passed the clean npm install, tests, manifest validation, and build. [Check run](https://github.com/games-by-gpt/orbit-loom/actions/runs/48347208678)

The CLI's Git deploy preflight returned `repo_not_connected` before pushing a tag. I used the authenticated direct release path for staging. Arcadible published `1.0.1-beta.1`, release `33f53d89-3aae-414e-959e-db7e451ab6a8`, build `eb8a2ec8-5907-4eda-8f74-641a2913e46e`, with zero warnings. The local play page and hosted staging both reported SDK 1.7.4 and game-scoped saves. A guest mute change survived reload. A simulated visibility change on each play page exercised the real host bridge, stopped the shuttle, blocked input, and brought back the pause menu on resume. I simulated visibility because switching Playwright tabs in the virtual display kept the page visible. [Staging build](https://play.arcadible.com/orbit-loom:1.0.1-beta.1/)
