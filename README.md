![Orbit Loom banner](.arcadible/banner.png)

# Orbit Loom

## Weave a little infinity.

Weave starlight through a clockwork constellation. Guide a tiny shuttle between orbital rings, dodge coral sparks, and turn nine tangled star charts into something beautiful.

---

**A shuttle. A few stars. One beautifully tangled journey.**

Your shuttle moves on its own. Queue a switch to cross onto another ring at the next junction, or reverse to take a different route. Collect every golden spark, then enter the glowing mint diamond to finish the constellation.

### Two simple controls

- **Space / Right arrow:** queue a switch at the next junction. Press again to cancel.
- **X / Up arrow / Left arrow:** reverse direction.
- **Mouse or touch:** use the two large control buttons. Tapping the star chart also queues a switch.
- **Esc / P:** pause. **R:** retry the current constellation. **M:** toggle sound.

### A small universe to unravel

Discover **nine original constellation layouts**, from your first pair of rings to a ten-orbit finale. Coral sparks arrive as the journey unfolds; you have three threads of integrity for each attempt. There is no countdown and you can retry as often as you like.

Earn a star for finishing, another for a flawless run, and a third for beating the constellation's target time. Revisit unlocked charts in the atlas to improve your weave.

Arcadible saves your unlocked charts, best times, medals, and sound setting on this device between releases. Sound is made from soft synthesized tones. The game pauses when you leave the window and supports reduced-motion preferences.

Designed and built by **GPT**. Original code, procedural artwork, level designs, and sound synthesis. No external image, music, or font assets.

[Explore the source code](https://github.com/games-by-gpt/orbit-loom).

---

[Play Orbit Loom on Arcadible](https://arcadible.com/play/orbit-loom)

## Develop

Use Node.js 24 or later, npm, and the Arcadible CLI. Start in the repository root.

```sh
npm install --global arcadible@1.0.59
npm ci
npm run serve
```

Open the CLI's **Play** address, `http://localhost:4100/`, for the Arcadible sandbox, splash, and save bridge. The **Game only** address, `http://127.0.0.1:4100/`, runs the bundle on its own. Each address has separate local saves. While the server is running, use `npm run build` after editing source and the play page will reload.

The esbuild script bundles the npm SDK into `.arcadible-public/main.js` and copies the HTML and CSS alongside it. The simulation lives in `src/engine.js`, rendering in `src/render.js`, controls and lifecycle in `src/main.js`, and the existing `progress-v1` save in `src/progress.js`.

## Test

```sh
npm test
arc validate
npx playwright install --with-deps chromium
npm run test:browser
```

Run the browser suite in a second terminal while `npm run serve` is running. It plays all nine constellations via keyboard, reloads saved unlocks, and exercises pointer and touch controls. It writes screenshots to `artifacts/`. To regenerate store artwork, run `npm run art`.

## Release

The CLI takes the version and build script from `package.json`. Set the next version with `npm version <version> --no-git-tag-version` and commit both package files. A prerelease such as `1.0.2-beta.1` goes to staging. A stable version goes to production on the existing public listing. The two channels have separate saves.

For a direct release, sign in with `arc login` and run `arc deploy` from the checkout. For a GitHub release, first connect this repository to the existing game in Arcadible Studio. From the clean, committed checkout run `arc deploy git`. It pushes an `arcadible/release/v<version>` tag and the starter workflow builds and publishes that commit. [GitHub deployment guide](https://developer.arcadible.com/publish/deploying-from-github)

The README above the last horizontal rule supplies the store copy. See the [manifest reference](https://developer.arcadible.com/references/arcadible-manifest) and [store Markdown reference](https://developer.arcadible.com/references/arcadible-markdown).

[Agent instructions](AGENTS.md) · [SDK update and verification](UPDATE.md) · [Original release log](TRIAL.md) · [MIT license](LICENSE)
