# Artifact & Set Update Notes (docs-only pipeline)

This project publishes directly from the repository root (`index.html` + `docs/`). The legacy `offline-mlkalk/` copy and offline PHP server scripts have been removed.

## Active Data & Build Pipeline

1. **Game config dumps** (`_data/`, gitignored raw files):
   - `_data/heroconfig_MILITARY.json`
   - `_data/heroconfig_HEROIC.json`
   - `_data/heroconfig_OPER8.json` (Operative server, includes Elementals sets)
   - Distilled JSONs committed in `_data/`: `sets_lvl45_MILITARY.json`, `sets_lvl45_HEROIC.json`, `sets_lvl45_OPER8.json`.

2. **Battle calculator level 4–5 sets**:
   - `_build_art45.ts` builds `docs/calculator/img/ArtifactSets45.png` from `docs/calculator/img/ArtifactAssets.png`.
     - `ORDER` contains the 15 new sets (`SNAKE`, `WASP`, `MANDRAKE`, `MAG`, `GHOST`, `MEDUZE`, `SPIDER`, `ARCHANGEL`, `ILFAR`, `WIZARD`, `DEATHKNIGHT`, `WATERDRAGON`, `MINOTAUR`, `ROCKGOLEM`, `PHOENIX`), with `MUSKETER` **always last** (`row = data.sets.length`).
   - `_build_lvl45_sets.ts` + `_lvl45_runtime.js` build `docs/calculator/js/lvl45_sets.js` from `_data/sets_lvl45_OPER8.json` and locale templates.
     - `ROCKGOLEM` (level 4, *Доспехи геоменталя*) and `PHOENIX` (level 5, *Огненный феникс*) are the Elementals racial sets from `OPER8`.

3. **Artifacts catalog tab**:
   - `mlgame_artifact_sets.json` stores set order, artifact codes, and localized names (currently 62 sets).
   - `scripts/build-artifacts-data.ts` builds `docs/artifacts_data.js` and crops icons into `docs/wp-content/assets/shared/artifacts/`.
     - Sets found only on `HEROIC`, `MILITARY`, or `OPER8` receive a server badge in `docs/artifacts.html`.

## Rebuild commands (Deno)

```powershell
deno run --allow-read --allow-write _build_art45.ts
deno run --allow-read --allow-write _build_lvl45_sets.ts
deno run --allow-read --allow-write --allow-net scripts/build-artifacts-data.ts
```

## Notes

- `custom_set_overrides.js` is superseded by `lvl45_sets.js`.
- Active spell cloaks (e.g. `ARCHANGEL`, `ILFAR`, `WIZARD`, `PHOENIX`) use `BUFF_INFECTION` rather than passive stat lines.
- Check `docs/calculator/index.html` and `docs/artifacts.html` cache-busting query strings after rebuilding.
