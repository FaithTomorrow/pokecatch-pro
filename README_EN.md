# PokéCatch Pro 0.4.0

An unofficial, local-only, read-only Chrome MV3 side panel built with React, TypeScript and Vite.
Not affiliated with Pokémon, Nintendo, Game Freak or PokéCatch. No paid API or external backend required.

## Installation

Unzip `pokecatch-pro-v0.4.0.zip`. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the folder containing manifest.json (or the generated `dist`). Chrome 116+ is required.
Open https://pokecatch-online.app/, load your game, allow it to save, then reload the game page after installing the extension. Click the extension toolbar action and Refresh in the side panel.
Chrome cannot load the ZIP directly. This is a local development package, not a signed Store package.

## Implemented

Mega predictions across chapter raids, conditional wild drops, and hidden Spots: normal/shiny ownership, current counters, cumulative drop ordinal, remaining eligible attempts, locations/prerequisites, shared Charizard X/Y simulation, Lucario's fixed shiny raid, pending Spot guard, filters, sorting and nearby reminders.
Collection progress covers 32 stones / 63 droppable channel variants, not the entire game collection.
Chinese interface with dark/light themes and an initial locale dictionary. No copyrighted Pokémon artwork is bundled.

Eggs now show saved server results, explicit flags, validated legacy local outcomes, counters, berry queue/stock and client-rule comparisons. Modern unresolved eggs remain **pending server determination**: there is no reliable local prediction of the next online shiny. Wild shiny scenarios use a fixed selected region and a fixed berry multiplier, with explicit applicability limits. The training page now shows your actual owned roster (team, PC, pension and underground), including fmt=2 compact saves, Chinese names/types and filtering. Type/level team heuristics use only owned available members. Pokédex and legendary pages show historical collection and candidate locations; resources show saved money and inventory. Full skill-based battle simulation, optimized training routes and income history remain unavailable.
No fake player data or simulated win rates are displayed.

## Compatibility and evidence

Research date: 2026-12-10. Supported asset: `app.4a1547283b.js`, build `095768bf4e`.
Unknown assets block predictions. The supplied TXT algorithm differs from the current game; separate profiles prevent old rates from being used in the UI.
Original-script golden tests and current public wild/Spot function golden tests use synthetic saves. Real-player gameplay validation is still pending.
Predictions assume all future attempts meet the stated prerequisites; the extension does not automatically validate your current map, party or unlock status.
See [research](docs/RESEARCH.md), [privacy](PRIVACY.md), [licenses](THIRD_PARTY_NOTICES.md) and [screenshots](docs/screenshots/v0.4.0/eggs-dark.png). Screenshots are visibly labeled synthetic.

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
The extension reads only the game save key and projects only required fields. No mutation, automation, authentication access, telemetry, or uploads. Only theme preference persists.
No explicit official permission for third-party prediction extensions was found in the public resources reviewed.
Original code is MIT licensed; inspected game bundles and the user-supplied original script are not redistributed.

## Upgrade from 0.1.0

Reload the existing unpacked extension in chrome://extensions, refresh the game and reopen the panel. If installed from a separate directory, replace its contents with the new ZIP first. No save migration required.

273 automated tests pass, including 48 official client hatch-function vectors and compact-save parity. See [egg evidence and limitations](docs/EGGS_020.md). Online egg_open can override local Hash; no server access or account state is queried.

## 0.4.0 redesign

Five navigation groups preserve all eleven modules. Compact result cards expand on demand; technical explanations are tucked into disclosures. See [current evidence](docs/RELEASE_040.md) and [validation](docs/VALIDATION.md).

## GitHub downloads

Source: https://github.com/FaithTomorrow/pokecatch-pro . Download the artifact from a successful Actions run (GitHub sign-in required), then extract the outer artifact and inner extension ZIP. No GitHub Release or Chrome Store listing has been published.
