import { expect, it } from "vitest";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { seedDataset } from "@/lib/genealogy/store";
import { historicalPortrait } from "@/lib/historical-portrait";
import branch from "@/data/familysearch-branch-lhwp-97z2.json";
import { merge } from "@/lib/genealogy/importer";
import type { Dataset } from "@/lib/genealogy/types";

it("illustrates each exact historical identity already drawn by the full tree", async () => {
  const seed = await seedDataset();
  const ds = merge(seed, branch as unknown as Dataset, "test-portrait", "branch.json").ds;
  const ids = ["LHWP-6YX", "9SS7-5BT", "LYWX-CBR", "9CQX-DXX", "9HD3-MC1", "L41W-5SK", "L8WY-WSB", "LZPK-PLF", "9HK3-SWC", "LBYQ-Z26", "MF7F-HQF", "9HMM-VB6", "2Z3H-71Z"];
  const people = ds.persons.filter(p => historicalPortrait(p.fsId) && !historicalPortrait(p.fsId)?.url.includes("escudo-del-rio.webp"));
  const familyIds = ["KCVC-K45", "KD32-DX8", "L2SN-MVD", "L2MQ-CNF", "L2MQ-CGG", "L2SF-1CK", "MBTF-BQ4", "9K92-98N", "KL83-G8D", "9KFK-FJX"];
  expect([...new Set(people.map(p => p.fsId))].sort()).toEqual([...ids, ...familyIds, ...["93DV-3CR","99R3-1TL","GQKG-X6R","L2SN-MP1"]].sort());
  for (const id of familyIds) {
    expect(historicalPortrait(id)?.source).toBe(`https://www.familysearch.org/es/tree/person/${id}`);
  }
  const d = derive(ds);
  const layout = computeLayout(d, ds.meta.root);
  for (const fsId of ids) {
    const portrait = historicalPortrait(fsId)!;
    expect(portrait.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    const cards = people.filter(p => p.fsId === fsId).flatMap(p => layout.byPerson.get(p.id) ?? []);
    expect(cards.length, fsId).toBeGreaterThan(0);
    expect(cards.some(card => card.height >= 94), fsId).toBe(true);
  }
  expect(historicalPortrait("constructor")).toBeUndefined();
  expect(historicalPortrait("L7TR-TVZ")).toBeUndefined();
});
