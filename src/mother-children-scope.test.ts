import { expect, it } from "vitest";
import { derive } from "./lib/genealogy/derive";
import { seedDataset } from "./lib/genealogy/store";
import { motherChildren } from "./lib/genealogy/mother-children";
import scope from "./data/maternal-children.json";
it("limits the additional menus to the four ancestor generations and does not modify graph records", async () => {
  const ds = await seedDataset(), d = derive(ds), originalCount = ds.persons.length;
  let level = new Set([ds.meta.root]);
  const eligible = new Set<string>();
  for (let i=0;i<4;i++) {
    const next = new Set<string>();
    for (const id of level) for (const link of d.parents.get(id) ?? []) {
      const p = d.byId.get(link.parent);
      if (!p) continue;
      next.add(p.id);
      if (link.role === "madre" && p.fsId) eligible.add(p.fsId);
    }
    level = next;
  }
  expect(new Set(Object.keys(scope))).toEqual(eligible);
  expect(Object.values(scope).every(row => row.depth >= 1 && row.depth <= 4)).toBe(true);
  expect([...d.byId.values()].filter(p => motherChildren(d,p.id).length).every(p => eligible.has(p.fsId))).toBe(true);
  expect(d.byId.size).toBe(originalCount);
  expect(Object.values(scope).flatMap(x=>x.children).length).toBeGreaterThan(0);
});
