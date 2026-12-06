import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const compressed = new URL("../src/data/atlas.json.gz", import.meta.url);
const atlasPath = new URL("../src/data/atlas.json", import.meta.url);
if (!existsSync(atlasPath)) writeFileSync(atlasPath, gunzipSync(readFileSync(compressed)));
const atlas = JSON.parse(readFileSync(atlasPath, "utf8"));
const expected = { persons: 2963, links: 6410, unions: 740 };
for (const [key, count] of Object.entries(expected)) {
  if (!Array.isArray(atlas[key]) || atlas[key].length !== count) throw new Error(`Atlas mismatch in ${key}: expected ${count}, got ${atlas[key]?.length}`);
}
console.log("Atlas verified: 2963 persons, 6410 parental links, 740 unions.");
