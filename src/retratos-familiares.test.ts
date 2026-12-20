import { expect, it } from "vitest";
import { historicalPortrait } from "@/lib/historical-portrait";
import { seedDataset } from "@/lib/genealogy/store";
import { derive } from "@/lib/genealogy/derive";
import { directAncestorRows } from "@/lib/genealogy/direct-ancestors";
it("places each new portrait on an exact direct ancestor up to generation four", async () => {
  const ds = await seedDataset();
  const d = derive(ds);
  const rows = directAncestorRows(d, ds.meta.root);
  const direct = new Set(rows.flatMap(r => Object.values(r.groups).flatMap(g => [...g.keys()].map(id => d.byId.get(id)?.fsId))));
  for (const id of ["93DV-3CR","99R3-1TL"]) { expect(direct.has(id), id).toBe(true); expect(historicalPortrait(id)?.url, id).toBeTruthy(); }
});
