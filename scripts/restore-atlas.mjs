import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const compressed = new URL("../src/data/atlas.json.gz", import.meta.url);
const atlasPath = new URL("../src/data/atlas.json", import.meta.url);
if (!existsSync(atlasPath)) writeFileSync(atlasPath, gunzipSync(readFileSync(compressed)));
const atlas = JSON.parse(readFileSync(atlasPath, "utf8"));
const expected = { persons: 2976, links: 6420, unions: 748 };
for (const [key, count] of Object.entries(expected)) {
  if (!Array.isArray(atlas[key]) || atlas[key].length !== count) throw new Error(`Atlas mismatch in ${key}: expected ${count}, got ${atlas[key]?.length}`);
}
console.log("Atlas verified: 2976 persons, 6420 parental links, 748 unions.");
