import { expect, it } from "vitest";
import type { Derived, ParentLink, Person } from "@/lib/genealogy/types";
import { referenceAncestors } from "@/lib/genealogy/reference-ancestors";
import { derive } from "@/lib/genealogy/derive";
import { seedDataset } from "@/lib/genealogy/store";

it("finds pictured ancestors from G6 on, once per identity, from recorded links only", () => {
  const links = [["r1","a"], ["a","b"], ["b","c"], ["c","d"], ["d","old"], ["r2","e"], ["e","f"], ["f","g"], ["g","h"], ["h","old2"], ["old","deeper"], ["old2","deeper"], ["deeper","r1"], ["side","old"], ["r1","recent"], ["deeper","no-image"]];
  const d: Pick<Derived, "byId" | "parents"> = { byId: new Map(), parents: new Map() };
  const fsIds: Record<string,string> = { old:"L5YB-NWK", old2:"L5YB-NWK", deeper:"L2SJ-QSH", recent:"L2MQ-CNF", side:"GQKG-X6R" };
  for (const [child, parent] of links) {
    for (const id of [child!,parent!]) d.byId.set(id, { id, name: id, fsId: fsIds[id] || "" } as Person);
    d.parents.set(child!, [...(d.parents.get(child!) ?? []), { child, parent, role:"padre", sources:[] } as ParentLink]);
  }
  const entries = referenceAncestors(d, ["r1","r2"]);
  expect(entries.map(x => x.person.fsId)).toEqual(["L5YB-NWK","L2SJ-QSH"]);
  expect(entries.map(x => x.generations)).toEqual([[6],[7]]);
  expect(entries[0]?.image.url).toContain("escudo-del-rio.webp");
});

it("catalogues all photographed and illustrated ancestors in the published Hall tree", async () => {
  const ds = await seedDataset();
  const d = derive(ds);
  const entries = referenceAncestors(d, [ds.meta.root, "I3963", "I3964"]);
  expect(entries.length).toBeGreaterThan(0);
  expect(entries.every(e => e.generations.every(g => g >= 6))).toBe(true);
  expect(new Set(entries.map(e => e.person.fsId || e.person.id)).size).toBe(entries.length);
  console.log("HALL_GALLERY_COUNT", entries.length);
});
