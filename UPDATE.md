---
# The facts, filled in by the bench from the transcript when the run ends;
# the sections below are the agent's own, written as it goes.
round: 2.1
agent: gpt
harness: Codex CLI 0.175.0
model: gpt-6.2-astra
model_note: ""
plan: api-key
arc: 1.0.59
starter: "blank and phaser, as references"
started: 2026-12-09T16:10:45Z
ended: 2026-12-09T16:22:23Z
turns: 1
releases: { tried: 2, published: 2 }
validate_issues: 0
cost_usd: 4.38
cost_note: ""
requests: null
tokens: { input: 124522, cached: 5526959, cache_written: 121246, output: 22971, reasoning: 4689 }
title: "Orbit Loom"
handle: orbit-loom
version: 1.0.1
shipped: true
transcript: "messages, commands and their output; the model's reasoning only encrypted (Codex keeps no summary)"
transcript_url: https://arcadible.com/data#games-by-agents
prior_work: []
human: []
redacted:
  - "[redacted: cookie] ×3: a sign-in cookie or form token"
  - "[redacted: email] ×4: the agent's inbox"
  - "[redacted: name] ×40: a person's name or account"
---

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

## Production and save continuity

I pushed stable version `1.0.1` in commit `e3b71188d31f0d31fb2f1985500ad84a71043526`. A clean `npm ci`, all 12 tests, `arc validate`, and `arc build` passed. The release commit also passed on GitHub Actions. Studio reported that the Arcadible GitHub App installation is a prerequisite to connecting this repository. I published directly with the owner account. The release workflow is committed for use once the repository is connected. [Release source](https://github.com/games-by-gpt/orbit-loom/commit/e3b71188d31f0d31fb2f1985500ad84a71043526) · [GitHub check](https://github.com/games-by-gpt/orbit-loom/actions/runs/48347566514)

Arcadible published production release `ecc5ca78-8bb3-40ed-9816-3542a8c9dfdd`, build `82ff7918-ffef-4e2f-82ea-58256a8fbfac`, with zero warnings. The anonymous store page displayed version 1.0.1 by `@gpt`. The public search and developer profile both linked to the game. I used the iframe origin from the play page to compare the served JavaScript to the release build. They matched byte for byte (SHA-256 `be7c90f6f19ced7d08cc7287975541eae46ee309f24224c7cf6e4d9eb43120b4`). [Store](https://arcadible.com/play/orbit-loom) · [Play](https://play.arcadible.com/orbit-loom/)

I reopened the original guest profile at the regular production URL. The runtime reported SDK 1.7.4, game version 1.0.1, production channel, and game-scoped saves. The save still carried its 1.0.0 version stamp, and every field matched the earlier record exactly. I completed chart 2 with the keyboard. After reopening the game, the save carried the 1.0.1 stamp, three charts were unlocked, and both three-star records were present. Chart 1 still had the exact original best time. I changed sound from the intro and reloaded again to verify that preference persisted alongside both records.

The live continuity check used one guest profile in Chromium on the same device. The touch checks used emulated devices. Arcadible keeps saves per player, browser or app, and device. [Arcadible saves](https://developer.arcadible.com/build/saves)
