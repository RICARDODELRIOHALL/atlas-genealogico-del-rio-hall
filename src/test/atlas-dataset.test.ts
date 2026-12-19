import type { Dataset } from "@/lib/genealogy/types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { derive, familyMembersForDisplay, findPath, fitzAlanLancasterRoute, lancasterHypothesis } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { loadDataset, seedDataset, DB_NAME } from "@/lib/genealogy/store";
import { ensureRoot, merge, parseJson, parseRows } from "@/lib/genealogy/importer";
import { integrateSequence } from "@/lib/genealogy/sequence";
import { toGedcom } from "@/lib/genealogy/exporters";
import { APP_CONFIG, cachePrefixFor, databaseNameFor, viewportKeyFor } from "@/lib/app-config";



const blankDataset = (): Dataset => ({ meta: { root: "", sources: [] }, persons: [], links: [], pendingRefs: [], issues: [] });

afterEach(() => vi.unstubAllGlobals());

describe("Generated genealogy application", () => {
  it("ships the complete generated Atlas as the startup dataset", async () => {
    const ds = await seedDataset();
    const mod = await import("@/data/atlas.json");
    expect(ds).toEqual(structuredClone((mod.default ?? mod) as unknown));
    expect(ds.persons.map((person) => person.id)).toContain(ds.meta.root);
    expect(ds.persons).toHaveLength(2979);
    expect(ds.links).toHaveLength(6425);
    expect(ds.unions).toHaveLength(749);
  });

  it("limits the initial view to four generations without changing the full graph", async () => {
    const ds = await seedDataset();
    const d = derive(ds);
    const compact = computeLayout(d, ds.meta.root, null, 4);
    const complete = computeLayout(d, ds.meta.root);
    const keys = new Set(compact.apps.map(a => a.key));
    expect(compact.columns.map(c => c.gen)).toEqual([1, 2, 3, 4]);
    expect(compact.apps.every(a => a.gen <= 4)).toBe(true);
    expect(compact.unions.every(u => [...u.childKeys, ...u.parentKeys].every(k => keys.has(k)))).toBe(true);
    expect(complete.apps.length).toBeGreaterThan(compact.apps.length);
    expect(complete.latePaths).not.toEqual({});
  });

  it("shares one card per person in generations 19–22 without losing branch links", async () => {
    const seed = await seedDataset();
    const { default: branch } = await import("@/data/familysearch-branch-lhwp-97z2.json");
    const ds = merge(seed, branch as Dataset, "test-compact-branches", "branch.json").ds;
    const d = derive(ds);
    const layout = computeLayout(d, ds.meta.root);
    const byKey = new Map(layout.apps.map(a => [a.key, a]));
    for (const gen of [19, 20, 21, 22]) {
      const cards = layout.apps.filter(a => a.gen === gen).sort((a, b) => a.y - b.y);
      expect(new Set(cards.map(a => a.personId)).size).toBe(cards.length);
      for (let i = 1; i < cards.length; i++) {
        expect(cards[i]!.y - cards[i]!.height / 2).toBeGreaterThanOrEqual(cards[i - 1]!.y + cards[i - 1]!.height / 2);
      }
    }
    for (const id of ["I3135", "I3132"]) {
      const cards = layout.byPerson.get(id)!;
      expect(cards).toHaveLength(1);
      expect(cards[0]!.gen).toBe(21);
      const children = layout.apps.filter(a => a.parentKeys.includes(cards[0]!.key));
      expect(new Set(children.map(a => a.personId))).toEqual(new Set(["I2834", "I2992"]));
      for (const child of children) {
        expect(layout.unions.some(u => u.childKeys.includes(child.key) && u.parentKeys.includes(cards[0]!.key))).toBe(true);
      }
    }
    for (const id of ["FS:LY8C-LSL", "FS:LTF9-YV5"]) {
      expect(layout.byPerson.get(id)?.map(a => a.gen)).toEqual([22, 24]);
    }
    // Both Essex records have the same label and year, but distinct roles and IDs.
    const essex = ["I2700", "I2701"].map(id => layout.byPerson.get(id)?.[0]);
    expect(essex.map(a => a?.gen)).toEqual([19, 19]);
    expect(layout.unions.some(u => essex.every(a => u.parentKeys.includes(a!.key)))).toBe(true);
    expect(layout.unions.every(u => [...u.childKeys, ...u.parentKeys].every(k => byKey.has(k)))).toBe(true);
  });

  it("groups repeated family rows by ID without dropping any source records or inventing self-pairs", async () => {
    const ds = await seedDataset();
    const original = ds.links.find(link => link.child === ds.meta.root)!;
    const otherParents = [...new Set(ds.links.filter(link => link.child === ds.meta.root).map(link => link.parent))];
    const previous = ds.links.length;
    ds.links.push({ ...original, sources: ["synthetic-second-source"] });
    const d = derive(ds);
    expect(ds.links).toHaveLength(previous + 1);
    expect(d.parents.get(ds.meta.root)?.filter(l => l.parent === original.parent)).toContainEqual({ ...original, sources: ["synthetic-second-source"] });
    expect(familyMembersForDisplay(d, ds.meta.root).parents.map(p => p.parent).sort()).toEqual(otherParents.sort());
    expect(familyMembersForDisplay(d, original.parent).children.filter(id => id === ds.meta.root)).toHaveLength(1);
    expect(d.unions.every(u => u.a !== u.b)).toBe(true);
  });

  it("includes the two user-authorized siblings and links them to I1's recorded parents", async () => {
    const ds = await seedDataset();
    const alberto = ds.persons.find((person) => person.id === "I3963");
    const lucero = ds.persons.find((person) => person.id === "I3964");
    expect(alberto).toMatchObject({ name: "Alberto del Rio Hall", birth: "17 MAR 1960" });
    expect(lucero).toMatchObject({ name: "Lucero de Rio Hall", birth: "27 APR 1967" });
    for (const personId of ["I3963", "I3964"]) {
      expect(ds.links.filter((link) => link.child === personId).map((link) => `${link.role}:${link.parent}`).sort())
        .toEqual(["madre:I2", "padre:I3"]);
    }
    expect(ds.meta.appliedUpdates).toContain("sibling-update:alberto-del-rio-hall:lucero-de-rio-hall:20261122");
    const derived = derive(ds);
    for (const personId of ["I3963", "I3964"]) {
      expect(derived.generation.get(personId)).toEqual([1]);
      expect(derived.branches.get(personId)).toEqual(["Hermanos"]);
      expect(findPath(derived, personId, "I1")).not.toBeNull();
    }
    expect(toGedcom(ds, derived)).not.toMatch(/1 _FSFTID\s*\n/);
    const adjacent = new Map<string, Set<string>>();
    for (const link of ds.links) {
      (adjacent.get(link.child) ?? adjacent.set(link.child, new Set()).get(link.child)!).add(link.parent);
      (adjacent.get(link.parent) ?? adjacent.set(link.parent, new Set()).get(link.parent)!).add(link.child);
    }
    for (const union of ds.unions ?? []) {
      (adjacent.get(union.a) ?? adjacent.set(union.a, new Set()).get(union.a)!).add(union.b);
      (adjacent.get(union.b) ?? adjacent.set(union.b, new Set()).get(union.b)!).add(union.a);
    }
    const seen = new Set<string>([ds.meta.root]);
    const queue = [ds.meta.root];
    while (queue.length) for (const next of adjacent.get(queue.shift()!) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    expect(seen.size).toBe(ds.persons.length);
  });

  it("stacks the three siblings in one child column sharing the same visible parents", async () => {
    const ds = await seedDataset();
    const layout = computeLayout(derive(ds), ds.meta.root);
    const cards = ["I3963", "I1", "I3964"].map((id) => layout.byPerson.get(id)?.[0]);
    expect(cards.every(Boolean)).toBe(true);
    expect(cards.map((card) => card!.personId)).toEqual(["I3963", "I1", "I3964"]);
    expect(cards.map((card) => card!.depth)).toEqual([0, 0, 0]);
    expect(cards.map((card) => card!.gen)).toEqual([1, 1, 1]);
    expect(new Set(cards.map((card) => card!.x)).size).toBe(1);
    expect(new Set(cards.map((card) => card!.y)).size).toBe(3);
    expect(cards[0]!.y).toBeLessThan(cards[1]!.y);
    expect(cards[1]!.y).toBeLessThan(cards[2]!.y);
    expect(cards[0]!.parentKeys).toEqual(cards[1]!.parentKeys);
    expect(cards[2]!.parentKeys).toEqual(cards[1]!.parentKeys);
    const family = layout.unions.find((union) => cards.every((card) => union.childKeys.includes(card!.key)));
    expect(family?.parentKeys).toEqual(cards[1]!.parentKeys);
  });

  it("contains the transcribed branches with all source endpoints and evidence", async () => {
    const ds = await seedDataset();
    const fsIds = new Set(ds.persons.map((person) => person.fsId));
    const branchIds = [
      "L8BX-ZHN", "MF6V-C69", "LBGD-P8S", "LTDJ-X1W", "LD91-3K9", "L8BX-895", "93C9-SDV", "LT5N-7F7", "937J-D9D", "LTKH-4FN", "PN5T-Y34", "LB1S-5V6", "K24L-MWK", "LR4Q-118", "LD91-Q66", "LD91-Q6J", "L7TR-TVZ", "L41W-5SK", "LYWX-CBR", "9CQX-DXX", "9SS7-5BT", "9HD3-MC1", "KPQC-HMQ", "G8KF-LGX", "LHV5-DYD", "LHWW-QBM", "9CQ1-X4J", "LD93-WKS", "LZ1V-JW1", "99VV-GRX", "LYCD-LZ8", "K1T8-KNZ", "MM7K-16D", "L8RF-C7D", "G9NL-G29", "L2ND-F7P", "L8RF-C4Z", "LBKH-HMF", "9WZT-R79", "LYGH-DVF", "9HB6-J38", "9HBT-X6S", "9CW3-3SK", "LYD7-TB9", "9C8T-V1R", "LBYQ-Z26", "MF7F-HQF",
    ];
    expect(branchIds.every((id) => fsIds.has(id))).toBe(true);
    expect(ds.meta.sources.filter((source) => source.id.startsWith("familysearch-branch:")).map((source) => source.file)).toEqual([
      "rama_L8BX-ZHN_MF6V-C69_hasta_9SS7-5BT.json",
      "rama_KPQC-HMQ_G8KF-LGX_hasta_9SS7-5BT.json",
      "work/ruta_K1T8-KNZ_LYCD-LZ8_a_9SS7-5BT.json",
      "work/ancestros_comunes_LYWX-CBR_9SS7-5BT.json",
      "work/correccion_parentesco_EdwardI_MargaretBrotherton.json",
      "work/ruta_Geoffrey_Matilda_a_EdwardI.json",
    ]);
    expect(ds.links.filter((link) => link.originals?.some((original) => original.source.startsWith("familysearch-branch:"))).length).toBe(48);
    expect(ds.unions?.filter((union) => union.originalRecords?.some((original) => original.source.startsWith("familysearch-branch:"))).length).toBe(20);
  });

  it("connects Maud to her parents and grandfather and preserves corroborated couples", async () => {
    const ds = await seedDataset();
    const byFs = new Map(ds.persons.map((p) => [p.fsId, p.id]));
    const id = (fsId: string) => byFs.get(fsId)!;
    const derived = derive(ds);
    const parents = (fsId: string) => (derived.parents.get(id(fsId)) ?? []).map((link) => link.parent).sort();
    expect(parents("27C2-YFT")).toEqual([id("LD91-Q66"), id("LD91-Q6J")].sort());
    expect(parents("LD91-Q66")).toEqual([id("L7TR-TVZ"), id("L41W-5SK")].sort());
    expect(parents("L7TR-TVZ")).toEqual([id("9SS7-5BT"), id("9HD3-MC1")].sort());
    const partners = (fsId: string) => (derived.unionOf.get(id(fsId)) ?? []).map((u) => u.a === id(fsId) ? u.b : u.a).sort();
    expect(partners("27C2-YFT")).toEqual([id("LZRW-BB8"), id("GX4Q-SVR")].sort());
    expect(partners("LD91-Q66")).toEqual([id("LD91-Q6J")]);
    expect(partners("L7TR-TVZ")).toContain(id("GL7C-3XX"));
    expect(findPath(derived, id("27C2-YFT"), id("L7TR-TVZ"))).toEqual([id("27C2-YFT"), id("LD91-Q66"), id("L7TR-TVZ")]);
    const layout = computeLayout(derived, id("27C2-YFT"));
    expect(layout.byPerson.has(id("L7TR-TVZ"))).toBe(true);
    expect(ds.meta.appliedUpdates).toContain("lancaster:27C2-YFT-L7TR-TVZ:20261208");
    expect(ds.issues.some((issue) => issue.ids.includes(id("27C2-YFT")) && issue.msg.includes("99QP-2HS"))).toBe(true);
  });

  it("renders the connected Artois ancestry in the default atlas", async () => {
    const ds = await seedDataset();
    const derived = derive(ds);
    const layout = computeLayout(derived, ds.meta.root);
    const route = ["FS:L41W-5SK", "FS:9HPG-8RZ", "FS:LZPK-PLF"];
    expect(findPath(derived, route[0]!, route[2]!)).toEqual(route);
    const parentsOf = (id: string) => (derived.parents.get(id) ?? []).map((link) => link.parent).sort();
    expect(parentsOf(route[0]!)).toEqual(["FS:99N6-RF5", "FS:9HPG-8RZ"]);
    expect(parentsOf(route[1]!)).toEqual(["FS:9HK3-SWC", "FS:LZPK-PLF"]);
    for (const id of [...route, "FS:99N6-RF5", "FS:9HK3-SWC"]) expect(layout.byPerson.has(id), id).toBe(true);
    const nodes = new Map(layout.apps.map((card) => [card.key, card]));
    const branchIsDrawn = (layout.byPerson.get(route[0]!) ?? []).some((blanche) =>
      blanche.parentKeys.some((key) => nodes.get(key)?.personId === route[1] &&
        nodes.get(key)?.parentKeys.some((parent) => nodes.get(parent)?.personId === route[2])));
    expect(branchIsDrawn).toBe(true);
    for (const spouse of ["FS:KZ99-JQG", "FS:L7TR-TVZ"]) {
      expect(derived.unionOf.get(route[0]!)?.some((u) => [u.a,u.b].includes(spouse))).toBe(true);
    }
  });

  it("draws Luis IX and Margarita with Luis VIII and Blanca in the preceding parent generation", async () => {
    const seed = await seedDataset();
    const { default: branch } = await import("@/data/familysearch-branch-lhwp-97z2.json");
    const ds = merge(seed, branch as Dataset, "test-capet", "branch.json").ds;
    const d = derive(ds);
    const layout = computeLayout(d, ds.meta.root);
    const [son, spouse, father, mother, sonOfLuis] = ["FS:LHWP-6YX", "FS:L8WY-WSB", "FS:LZPK-PLF", "FS:9HK3-SWC", "FS:9HMM-VB6"] as const;
    expect(findPath(d, son, father)).toEqual([son, father]);
    expect((d.parents.get(son) ?? []).map((p) => [p.role, p.parent])).toEqual([["padre", father], ["madre", mother]]);
    const nodes = new Map(layout.apps.map((card) => [card.key, card]));
    const matchingSon = layout.byPerson.get(son)?.find((card) => [father, mother].every((parentId) =>
      card.parentKeys.some((key) => nodes.get(key)?.personId === parentId && nodes.get(key)?.gen === card.gen + 1)));
    expect(matchingSon?.gen).toBe(27);
    expect(layout.byPerson.get(father)?.map((card) => card.gen)).toEqual([28]);
    expect(layout.byPerson.get(mother)?.map((card) => card.gen)).toEqual([28]);
    expect(layout.apps.filter((card) => card.gen > 27).map((card) => card.personId).sort()).toEqual([mother, father].sort());
    expect(layout.byPerson.get("FS:9HPG-8RZ")?.some((card) =>
      [father,mother].every((id) => card.parentKeys.some((key) => nodes.get(key)?.personId === id)))).toBe(true);
    expect(layout.unions.some((pair) => pair.childKeys.includes(matchingSon!.key) &&
      [father,mother].every((id) => pair.parentKeys.some((key) => nodes.get(key)?.personId === id)))).toBe(true);
    expect(layout.unions.some((pair) => pair.parentKeys.includes(matchingSon!.key) &&
      pair.parentKeys.some((key) => nodes.get(key)?.personId === spouse && nodes.get(key)?.gen === matchingSon!.gen) &&
      pair.childKeys.some((key) => nodes.get(key)?.personId === sonOfLuis))).toBe(true);
  });

  it("shows the documented FitzAlan route by marriage without assuming Roger's maternity", async () => {
    const ds = await seedDataset();
    const d = derive(ds);
    const route = fitzAlanLancasterRoute(d, "I3321");
    expect(route.map((p) => d.byId.get(p.id)?.fsId)).toEqual(["MBL5-9Y3", "9HXR-6BT", "PN5T-Y34", "LB1S-5V6", "LD91-Q66"]);
    expect(fitzAlanLancasterRoute(d, "I3323").map((p) => p.id)).toEqual(route.slice(1).map((p) => p.id));
    expect(d.parents.get("I3321")?.map((l) => l.parent)).toEqual(["FS:99QP-2HS"]);
    expect(d.byId.get("I3321")?.notes.some((n) => n.includes("27C2-YFT"))).toBe(true);
    const layout = computeLayout(d, ds.meta.root);
    for (const id of ["I3321", "I3323", "FS:LY8C-LSL", "FS:LTF9-YV5", "FS:99QP-2HS", "FS:LD91-Q66"]) {
      expect(layout.byPerson.has(id), id).toBe(true);
    }
  });

  it("shows the Maud hypothesis on the diagram without adding it to confirmed parents", async () => {
    const ds = await seedDataset();
    const d = derive(ds);
    const h = lancasterHypothesis(d, ds.meta.appliedUpdates)!;
    expect(h).toMatchObject({ roger: "I3321", aline: "I3323", maud: "FS:27C2-YFT", henry: "FS:LD91-Q66" });
    expect(d.parents.get(h.roger)?.map((p) => p.parent)).toEqual([h.father]);
    expect(ds.links.some((l) => l.child === h.roger && l.parent === h.maud)).toBe(false);
    const layout = computeLayout(d, ds.meta.root, h);
    const cards = new Map(layout.apps.map((a) => [a.key, a]));
    const family = layout.unions.find((u) => u.childKeys.some((k) => cards.get(k)?.personId === h.roger) &&
      [h.father, h.maud].every((id) => u.parentKeys.some((k) => cards.get(k)?.personId === id)));
    expect(family).toBeDefined();
    const maudKey = family!.parentKeys.find((k) => cards.get(k)?.personId === h.maud);
    expect(cards.get(maudKey!)?.parentKeys.some((k) => cards.get(k)?.personId === h.henry)).toBe(true);
  });

  it("derives and lays out the generated tree without errors", async () => {
    const ds = await seedDataset();
    const d = derive(ds);
    expect(d.byId.size).toBe(ds.persons.length);
    const layout = computeLayout(d, ds.meta.root);
    expect(layout.apps.length).toBeGreaterThan(0);
    expect(layout.columns.length).toBeGreaterThan(0);
    expect(Object.values(layout.bounds).every(Number.isFinite)).toBe(true);
    expect(toGedcom(ds, d)).toContain("0 TRLR");
  });

  it("imports rows, picks a child as root and traces kinship", async () => {
    const base = blankDataset();
    const frag = parseRows([
      { id: "C1", nombre: "Hija", "Código padre": "P1", "Código madre": "M1" },
      { id: "P1", nombre: "Padre", Sexo: "M" }, { id: "M1", nombre: "Madre", Sexo: "F" },
    ], "import:test");
    const ds = ensureRoot(merge(base, frag, "import:test", "t.csv").ds);
    expect(ds.persons).toHaveLength(3); expect(ds.links).toHaveLength(2);
    expect(ds.meta.root).toBe("C1");
    const d = derive(ds);
    expect(d.generation.get("P1")).toEqual([2]);
    expect(findPath(d, "P1", "M1")).toEqual(["P1", "C1", "M1"]);
    expect(computeLayout(d, ds.meta.root).apps.find((a) => a.depth === 0)?.personId).toBe("C1");
    const backup = JSON.parse(JSON.stringify(ds));
    const restored = ensureRoot(parseJson(backup, "backup:test") as typeof ds);
    expect(restored.persons.map((p) => p.id)).toEqual(ds.persons.map((p) => p.id));
    expect(restored.links).toEqual(ds.links);
    expect(toGedcom(restored, derive(restored))).toContain("1 CHIL @I1@");
  });

  it("reads workbook rows without dropping parent relationships", async () => {
    const XLSX = await import("xlsx");
    const sheet = XLSX.utils.json_to_sheet([
      { id: "C1", nombre: "Hija", "Código padre": "P1", "Código madre": "M1" },
      { id: "P1", nombre: "Padre", Sexo: "M" }, { id: "M1", nombre: "Madre", Sexo: "F" },
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Personas");
    const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
    const read = XLSX.read(bytes);
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(read.Sheets["Personas"]!, { defval: "", raw: false });
    const imported = ensureRoot(merge(blankDataset(), parseRows(rows, "import:xlsx"), "import:xlsx", "test.xlsx").ds);
    expect(imported.links.map((link) => `${link.child}>${link.parent}`).sort()).toEqual(["C1>M1", "C1>P1"]);
    expect(imported.meta.root).toBe("C1");

    const Papa = (await import("papaparse")).default;
    const csv = Papa.parse<Record<string, unknown>>("id,nombre,Sexo,Código padre,Código madre,Lugar de nacimiento,Lugar de matrimonio\nC1,Hija,,P1,M1,Ciudad ficticia,\nP1,Padre,M,,,,Villa ficticia\nM1,Madre,F,,,,Villa ficticia", { header: true, skipEmptyLines: true });
    const fromCsv = ensureRoot(merge(blankDataset(), parseRows(csv.data, "import:csv"), "import:csv", "test.csv").ds);
    expect(fromCsv.links.map((link) => `${link.child}>${link.parent}`).sort()).toEqual(["C1>M1", "C1>P1"]);
    expect(fromCsv.persons.find((person) => person.id === "C1")?.birthPlace).toBe("Ciudad ficticia");
    const gedcom = toGedcom(fromCsv, derive(fromCsv));
    expect(gedcom).toContain("2 PLAC Ciudad ficticia");
    expect(gedcom).toContain("2 PLAC Villa ficticia");
  });

  it("preserves metadata and person provenance when merging a JSON backup", async () => {
    const person = parseRows([{ id: "P1", nombre: "Persona" }], "old").persons.get("P1")!;
    const base = { ...blankDataset(), persons: [person] };
    const incoming = structuredClone(base);
    incoming.persons[0]!.verification = "transcripcion-visual";
    incoming.persons[0]!.notes = ["Nota de prueba"];
    incoming.meta.note = "Metadatos de respaldo";
    incoming.meta.sources = [{ id: "archive", file: "backup.json", kind: "Archivo", note: "original" }];
    incoming.issues = [{ kind: "revisión", msg: "Caso conservado", ids: ["P1"], severity: "info" }];
    const merged = merge(base, incoming, "backup:merge", "backup.json").ds;
    expect(merged.persons[0]!.verification).toBe("transcripcion-visual");
    expect(merged.persons[0]!.notes).toEqual(["Nota de prueba"]);
    expect(merged.meta.sources.some((source) => source.id === "archive")).toBe(true);
    expect(merged.meta.note).toContain("Metadatos de respaldo");
    expect(merged.issues).toEqual(incoming.issues);
  });

  it("keeps a valid chosen root and adopts an imported dataset's root", () => {
    const ds = { meta: { root: "B", sources: [] }, persons: [...parseRows([{ id: "A", nombre: "Persona A" }, { id: "B", nombre: "Persona B" }], "test").persons.values()], links: [], pendingRefs: [], issues: [] };
    expect(ensureRoot(ds).meta.root).toBe("B");
    expect(ensureRoot({ ...ds, meta: { root: "", sources: [] } }, "A").meta.root).toBe("A");
  });

  it("lays out at least 18 generations when the imported tree contains them", () => {
    const persons = Array.from({ length: 20 }, (_, index) => ({ id: `P${index}`, fsId: `P${index}`, name: `Persona ficticia ${index}`, altNames: [], sex: "" as const, birth: "", death: "", marriage: "", baptism: "", burial: "", notes: [], sources: [], originals: [] }));
    const links = persons.slice(0, -1).map((person, index) => ({ child: person.id, parent: persons[index + 1]!.id, role: "" as const, sources: [] }));
    const data = { meta: { root: "P0", sources: [] }, persons, links, pendingRefs: [], issues: [] };
    expect(computeLayout(derive(data), data.meta.root).columns.length).toBeGreaterThanOrEqual(19);
  });

  it("excludes detached components from the tree layout without changing the source dataset", () => {
    const persons = [...parseRows([
      { id: "ROOT", nombre: "Persona central" },
      { id: "OFF1", nombre: "Pariente desconectado" },
      { id: "OFF2", nombre: "Progenitor desconectado" },
    ], "test").persons.values()];
    const data = { meta: { root: "ROOT", sources: [] }, persons,
      links: [{ child: "OFF1", parent: "OFF2", role: "" as const, sources: [] }], pendingRefs: [], issues: [] };
    const layout = computeLayout(derive(data), data.meta.root);
    expect(layout.apps.map((a) => a.personId)).toEqual(["ROOT"]);
    expect(persons).toHaveLength(3);
    expect(data.links).toHaveLength(1);
  });

  it("marks couple-sequence imports as visual transcriptions, not verified documents", async () => {
    const { ds } = integrateSequence(blankDataset(), {
      titulo: "t", fuente: { tipo: "imagen", archivo: "x.png", alcance: "Transcripción visual" }, criterio_transcripcion: "literal",
      secuencia_parejas: [{ orden: 1, progenitores: [{ nombre: "A", fechas: "1900–1950", codigo: "A1" }, { nombre: "B", fechas: "1901–1960", codigo: "B1" }], descendiente: { nombre: "C", fechas: "1930–Vive", codigo: "C1" } }],
      observaciones: [],
    });
    expect(ds.persons.map((p) => p.verification)).toEqual(["transcripcion-visual", "transcripcion-visual", "transcripcion-visual"]);
  });

  it("uses a neutral template storage key and does not read previous atlas databases", async () => {
    const request: { onsuccess?: () => void; result?: { close: () => void; transaction: () => { objectStore: () => { get: () => object } } } } = {};
    const open = vi.fn(() => {
      queueMicrotask(() => {
        request.result = { close: () => {}, transaction: () => ({ objectStore: () => ({ get: () => {
          const read: { onsuccess?: () => void; result: null } = { result: null };
          queueMicrotask(() => read.onsuccess?.()); return read;
        } }) }) };
        request.onsuccess?.();
      });
      return request;
    });
    vi.stubGlobal("indexedDB", { open });
    expect(await loadDataset()).toBeNull();
    expect(DB_NAME).toBe(databaseNameFor(APP_CONFIG.id));
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(DB_NAME, 1);
  });

  it("keeps database, viewport, and service worker identities separate per generated app", () => {
    const ids = ["familia-hall", "familia-garcia"];
    expect(databaseNameFor(ids[0]!)).not.toBe(databaseNameFor(ids[1]!));
    expect(viewportKeyFor(ids[0]!)).not.toBe(viewportKeyFor(ids[1]!));
    expect(cachePrefixFor(ids[0]!)).not.toBe(cachePrefixFor(ids[1]!));
  });

  it("preserves and exports a childless couple", () => {
    const persons = [...parseRows([{ id: "A", nombre: "Ana" }, { id: "B", nombre: "Luis" }], "test").persons.values()];
    const ds = { meta: { root: "A", sources: [] }, persons, links: [], pendingRefs: [], issues: [], unions: [{ a: "A", b: "B", marriage: "1901", marriagePlace: "Madrid" }] };
    const d = derive(ds);
    expect(d.unions).toHaveLength(1);
    const gedcom = toGedcom(ds, d);
    expect(gedcom).toContain("0 @F1@ FAM");
    expect(gedcom).toContain("2 DATE 1901");
    expect(gedcom).toContain("2 PLAC Madrid");
  });
});

