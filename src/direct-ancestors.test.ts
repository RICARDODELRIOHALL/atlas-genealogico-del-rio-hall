import { expect, it } from "vitest";
import type { Derived, ParentLink, Person } from "./lib/genealogy/types";
import { directAncestorRows, principalSiblingIds } from "./lib/genealogy/direct-ancestors";

it("shows four generations of recorded direct ancestors without siblings, cycles or duplicate cards", () => {
  const links: [string, string, ParentLink["role"]][] = [
    ["root","p","padre"], ["root","m","madre"], ["root","u",""], ["sib","p","padre"],
    ["p","gp","padre"], ["p","gm","madre"], ["m","gp","padre"],
    ["gp","shared","padre"], ["gm","shared","padre"], ["u","gu","madre"],
    ["shared","great4","madre"], ["great4","great5","padre"], ["gm","root","padre"],
  ];
  const d: Pick<Derived, "byId" | "parents"> = { byId: new Map(), parents: new Map() };
  for (const [child,parent,role] of links) {
    for (const id of [child,parent]) d.byId.set(id, { id } as Person);
    d.parents.set(child,[...(d.parents.get(child) ?? []),{ child,parent,role,sources:[] }]);
  }
  const rows = directAncestorRows(d,"root");
  expect(rows.map(row => row.label)).toEqual(["Padres","Abuelos","Bisabuelos","Tatarabuelos"]);
  expect([...rows[0]!.groups["sin-rama"].keys()]).toEqual(["u"]);
  expect([...rows[2]!.groups.padre.keys()]).toEqual(["shared"]);
  expect(rows[2]!.groups.padre.get("shared")!.via.map(v => v.child)).toEqual(["gp","gm"]);
  expect([...rows[2]!.groups.madre.keys()]).toEqual(["shared"]);
  expect([...rows[3]!.groups.padre.keys()]).toEqual(["great4"]);
  const shown = rows.flatMap(r => Object.values(r.groups).flatMap(g => [...g.keys()]));
  for (const excluded of ["sib", "root", "great5"]) expect(shown).not.toContain(excluded);
});

it("only groups designated siblings with the same recorded parents", () => {
  const d: Pick<Derived, "byId" | "parents"> = { byId: new Map(), parents: new Map() };
  for (const id of ["root", "yes", "not-designated", "half", "p", "m", "other"]) d.byId.set(id, { id } as Person);
  for (const id of ["root", "yes", "not-designated", "half"]) {
    d.parents.set(id, [{ child: id, parent: "p", role: "padre", sources: [] },
      { child: id, parent: id === "half" ? "other" : "m", role: "madre", sources: [] }]);
  }
  expect(principalSiblingIds(d, "root")).toEqual([]);
  expect(principalSiblingIds(d, "root", ["root", "yes", "yes", "half", "missing"])).toEqual(["yes"]);
});
