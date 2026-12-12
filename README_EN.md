# PokéCatch Pro 0.5.1

An unofficial, local-only Chrome MV3 side panel with opt-in automation built with React, TypeScript and Vite.
Not affiliated with Pokémon, Nintendo, Game Freak or PokéCatch. No paid API or external backend required.

## Installation — no build required

1. [Download the repository ZIP](https://github.com/FaithTomorrow/pokecatch-pro/archive/refs/heads/main.zip) and extract it.
2. Open chrome://extensions, enable Developer mode and click **Load unpacked**.
3. **Select pokecatch-pro-main/dist, not the repository root.** It contains manifest.json, background.js, content.js, sidepanel.html and assets.
4. Open https://pokecatch-online.app/ in Chrome 116+, load your save and refresh the game page. Open the extension and click Refresh.

Earlier source ZIPs did not include dist: download again. The root manifest is a build input and cannot run without the compiled entrypoints. Do not load the ZIP directly or double-click the HTML file.

Actions artifacts remain an alternative (GitHub sign-in required); extract both the artifact wrapper and the inner extension ZIP. No Store listing or GitHub Release is published.

## Implemented

Mega predictions across chapter raids, conditional wild drops, and hidden Spots: normal/shiny ownership, current counters, cumulative drop ordinal, remaining eligible attempts, locations/prerequisites, shared Charizard X/Y simulation, Lucario's fixed shiny raid, pending Spot guard, filters, sorting and nearby reminders.
Collection progress covers 32 stones / 63 droppable channel variants, not the entire game collection.
Chinese interface with dark/light themes and an initial locale dictionary. No copyrighted Pokémon artwork is bundled.

Eggs now show saved server results, explicit flags, validated legacy local outcomes, counters, berry queue/stock and client-rule comparisons. Modern unresolved eggs remain **pending server determination**: there is no reliable local prediction of the next online shiny. Wild shiny scenarios use a fixed selected region and a fixed berry multiplier, with explicit applicability limits. The training page now shows your actual owned roster (team, PC, pension and underground), including fmt=2 compact saves, Chinese names/types and filtering. Type/level team heuristics use only owned available members. Pokédex and legendary pages show historical collection and candidate locations; resources show saved money and inventory. Full skill-based battle simulation, optimized training routes and income history remain unavailable.
No fake player data or simulated win rates are displayed.

## Compatibility and evidence

Research date: 2026-12-11. Last verified asset: `app.221fb9ce33.js`, build `53e07250b5`.
Unknown assets retain data views; predictions require explicit, visibly unverified previous-rule estimates. The supplied TXT algorithm differs from the last verified game; separate profiles prevent old rates from being used in the UI.
Original-script golden tests and current public wild/Spot function golden tests use synthetic saves. Real-player gameplay validation is still pending.
Predictions assume all future attempts meet the stated prerequisites; the extension does not automatically validate your current map, party or unlock status.
See [research](docs/RESEARCH.md), [privacy](PRIVACY.md), [licenses](THIRD_PARTY_NOTICES.md) and [screenshots](docs/screenshots/v0.5.1/eggs-dark.png). Screenshots are visibly labeled synthetic.

## Development

```sh
npm ci
npm run check
npx playwright install chromium
node scripts/smoke.mjs
npm run pack
```

Use Node 24 (minimum 22.12). The official WASM Rollup build avoids native module loading restrictions on Windows.
Build artifacts: `dist`, ZIP and SHA-256 checksum. The CI workflow builds artifacts without publishing a release.
The extension reads only the game save key and projects only required fields. No direct save writes, authentication access, telemetry, or uploads. Opt-in automation clicks native game controls. Only theme preference persists.
No explicit official permission for third-party prediction extensions was found in the public resources reviewed.
Original code is MIT licensed; inspected game bundles and the user-supplied original script are not redistributed.

## Upgrade from 0.1.0

Reload the existing unpacked extension in chrome://extensions, refresh the game and reopen the panel. If installed from a separate directory, replace its contents with the new ZIP first. No save migration required.

303 automated tests pass, including 48 official client hatch-function vectors and compact-save parity. See [egg evidence and limitations](docs/EGGS_020.md). Online egg_open can override local Hash; no server access or account state is queried.

## 0.5.1 redesign

Five navigation groups preserve all twelve modules. Compact result cards expand on demand; technical explanations are tucked into disclosures. See [current evidence](docs/COMPATIBILITY_051.md) and [validation](docs/VALIDATION.md).

## GitHub downloads

Source: https://github.com/FaithTomorrow/pokecatch-pro . Download the artifact from a successful Actions run (GitHub sign-in required), then extract the outer artifact and inner extension ZIP. No GitHub Release or Chrome Store listing has been published.

## Opt-in automation (0.5.1)

Tools → Add-ons enables a selected roaming target or Mega stone task. Native map/enter/restart buttons are clicked; the task stops when the saved target is owned. No ball-type or inventory controls are added. Native game behavior can continue after the extension stops. Tasks pause for account/tab/version changes and manual choices. No guarantee of success or account safety; synthetic-page tests only, no real-account gameplay acceptance. Hidden Spot claims and separate event/zone dungeons are unsupported.

## Compatibility modes

Unknown game builds retain schema-validated inventory, collection and resource views. Predictions default off; explicitly enabled previous-rule estimates are labeled unverified. Automation remains blocked. Unknown save formats still fail closed. See [compatibility modes](docs/COMPATIBILITY_MODES.md).
