import { expect, test } from "vitest";
import data from "./data/atlas.json";
import { arasBranch } from "./lib/aras-branch";

test("Aras markers follow existing direct parent links, not names", () => {
  const path = ["L2SF-1CK", "L2SN-7XW", "L5YB-NWK", "L2SN-XY4", "L2SN-5TR",
    "M925-92T", "LTVM-H9H", "L2SJ-9JV", "GGRZ-82K", "LCM7-8MJ", "LCMH-365"];
  if (data.persons.some(p => p.fsId === "L2SJ-QSH")) path.push("L2SJ-QSH");
  const ids = new Map(data.persons.map(p => [p.fsId, p.id]));
  for (const [i, id] of path.entries()) {
    expect(arasBranch(id)).toBeTruthy();
    expect(ids.has(id)).toBe(true);
    if (i > 0) expect(data.links.some(l => l.child === ids.get(path[i - 1]) && l.parent === ids.get(id))).toBe(true);
  }
  expect(arasBranch("L5YB-NWK")).toBe("migration");
  expect(arasBranch("L2SJ-QSH")).toBe("origin");
  expect(arasBranch("LXL7-1DT")).toBeUndefined();
});
