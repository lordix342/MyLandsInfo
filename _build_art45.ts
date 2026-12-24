// Builds docs/calculator/img/ArtifactSets45.png using live coordinates from
// the heropedia ArtifactAssets atlas manifest so re-packed atlases never drift.
import { Buffer } from "node:buffer";
import { PNG } from "npm:pngjs";

const SRC = "docs/calculator/img/ArtifactAssets.png";
const OUT = "docs/calculator/img/ArtifactSets45.png";

// Calculator slot order (0..11) -> ArtifactAssets filename
const SLOT_FILES = [
  "helmet",         // 0 HEAD
  "necklace",       // 1 NECK
  "ring",           // 2 FINGER
  "weapon",         // 3 LEFT_HAND
  "wear",           // 4 CHEST
  "belt",           // 5 WAIST
  "footwear",       // 6 LEGS
  "item",           // 7 ITEM
  "weapon_offhand", // 8 RIGHT_HAND
  "wrist",          // 9 WRIST
  "thigh",          // 10 THIGH
  "back",           // 11 BACK
];

// Order MUST match data.sets in lvl45_sets.js, with MUSKETER always last!
const ORDER: [string, number][] = [
  ["SNAKE", 4],
  ["WASP", 4],
  ["MANDRAKE", 4],
  ["MAG", 4],
  ["GHOST", 4],
  ["MEDUZE", 4], // no weapon_offhand (two-handed bow)
  ["SPIDER", 5],
  ["ARCHANGEL", 5],
  ["ILFAR", 5],
  ["WIZARD", 5],
  ["DEATHKNIGHT", 5],
  ["WATERDRAGON", 5],
  ["MINOTAUR", 5],
  ["ROCKGOLEM", 4],
  ["PHOENIX", 5],
  ["MUSKETER", 4], // legacy patch at index 19, art lives in last row
];

const init = await (await fetch("https://ru.mlgame.org/portal-init-params?app=heropedia&viewType=ARTIFACTS")).json();
const manifest = await (await fetch("https://ru.mlgame.org" + init.pathToAssetsJson)).json();
const [atlasUrl, group] = Object.entries(manifest.ArtifactAssets.atlas)[0] as [
  string,
  { assets: Record<string, string> },
];

// Download fresh atlas so image and manifest are guaranteed to match
const atlasBuf = new Uint8Array(await (await fetch("https://ru.mlgame.org/" + atlasUrl)).arrayBuffer());
await Deno.writeFile(SRC, atlasBuf);
const sheet = PNG.sync.read(Buffer.from(atlasBuf));

const TILE = 50;
const atlas = new PNG({ width: 12 * TILE, height: ORDER.length * TILE });

let painted = 0;
let missing = 0;

for (let row = 0; row < ORDER.length; row++) {
  const [setKey, lvl] = ORDER[row];
  for (let slot = 0; slot < 12; slot++) {
    const assetKey = `shared/artifacts/${lvl}/${setKey.toLowerCase()}/${SLOT_FILES[slot]}.png`;
    const rectStr = group.assets[assetKey];
    if (!rectStr) {
      if (!(setKey === "MEDUZE" && SLOT_FILES[slot] === "weapon_offhand")) {
        console.warn("MISSING:", assetKey);
        missing++;
      }
      continue;
    }
    const [hx, hy, sw, sh] = rectStr.split(":").map(Number);
    const dx = slot * TILE;
    const dy = row * TILE;
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const sx = Math.max(0, Math.min(sheet.width - 1, Math.round(hx + (x + 0.5) * sw / TILE)));
        const sy = Math.max(0, Math.min(sheet.height - 1, Math.round(hy + (y + 0.5) * sh / TILE)));
        const si = (sy * sheet.width + sx) * 4;
        const di = ((dy + y) * atlas.width + (dx + x)) * 4;
        atlas.data[di] = sheet.data[si];
        atlas.data[di + 1] = sheet.data[si + 1];
        atlas.data[di + 2] = sheet.data[si + 2];
        atlas.data[di + 3] = sheet.data[si + 3];
      }
    }
    painted++;
  }
}

const out = PNG.sync.write(atlas, { deflateLevel: 9 });
await Deno.writeFile(OUT, out);
console.log(`wrote ${OUT} ${atlas.width}x${atlas.height} (${out.byteLength} bytes), painted=${painted}, missing=${missing}`);
