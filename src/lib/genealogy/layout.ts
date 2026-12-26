// @ts-nocheck -- strict indexed-access checks relaxed for genealogy graph code
import { motherChildren } from "./mother-children";
import type { Derived } from "./types";
import { historicalPortrait } from "@/lib/historical-portrait";
import { routeLateFamilies } from "./late-connectors";

export const CARD_W = 410, CARD_H = 66, COL_W = 480;
const WIDE_COLUMN_FROM_GEN = 19, WIDE_COL_W = 640;
const FAMILY_DETAIL_FROM_GEN = 23, FAMILY_DETAIL_COL_W = 900;
const TIGHT = 6, GAP = 18, G25_GAP = 48, G26_GAP = 120;
const MAX_VISIBLE_GENERATION = 27;
const columnX = (depth: number) => {
  const generation = depth + 1;
  if (generation < WIDE_COLUMN_FROM_GEN) return depth * COL_W;
  if (generation >= FAMILY_DETAIL_FROM_GEN) {
    return (WIDE_COLUMN_FROM_GEN - 1) * COL_W
      + (FAMILY_DETAIL_FROM_GEN - WIDE_COLUMN_FROM_GEN) * WIDE_COL_W
      + (generation - FAMILY_DETAIL_FROM_GEN) * FAMILY_DETAIL_COL_W;
  }
  return (WIDE_COLUMN_FROM_GEN - 1) * COL_W + (generation - WIDE_COLUMN_FROM_GEN) * WIDE_COL_W;
};
export function personCardSize(name: string) {
  const text = name || "Sin nombre registrado";
  const width = Math.min(CARD_W, Math.max(250, Math.ceil(text.length * 8.2 + 28)));
  const lines = Math.max(1, Math.ceil(text.length / Math.max(18, Math.floor((width - 30) / 8.2))));
  return { width, height: Math.max(CARD_H, 16 + lines * 18 + 27) };
}

export interface Appearance {
  key: string; personId: string; gen: number; depth: number; isRef: boolean;
  childKey: string | null; parentKeys: string[]; x: number; y: number; width: number; height: number; group: "main" | "pending";
}
export interface LayoutResult {
  apps: Appearance[]; byPerson: Map<string, Appearance[]>;
  unions: { key: string; x: number; y: number; childKeys: string[]; parentKeys: string[] }[];
  columns: { gen: number; x: number; minY: number; maxY: number; count: number }[];
  latePaths: ReturnType<typeof routeLateFamilies>;
  pendingTop: number | null; bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

function orderedParents(d: Derived, id: string) {
  const ls = [...(d.parents.get(id) ?? [])];
  const rank = (pid: string, role: string) => {
    const s = d.byId.get(pid)!.sex;
    return role === "padre" || (!role && s === "M") ? 0 : role === "madre" || (!role && s === "F") ? 1 : 2;
  };
  const parents = ls.sort((a, b) => rank(a.parent, a.role) - rank(b.parent, b.role)).map((l) => l.parent);
  return [...new Set(parents)];
}

export function computeLayout(d: Derived, root: string, hypothesis?: { roger: string; maud: string } | null, maxGenerations = Infinity): LayoutResult {
  const apps = new Map<string, Appearance>();
  const byPerson = new Map<string, Appearance[]>();
  const expanded = new Set<string>();
  // Merge duplicate appearances within these generations; preserve appearances at
  // different depths so each relationship stays in its correct generation column.
  const deduplicatedGenerations = new Set([19, 20, 21, 22, 26]);
  const generationCards = new Map<number, Map<string, Appearance>>();
  let seq = 0;
  const mk = (pid: string, depth: number, child: string | null, group: Appearance["group"]) => {
    const person = d.byId.get(pid);
    const size = personCardSize(person?.name ?? "");
    if (historicalPortrait(person?.fsId || person?.id)) {
      size.width = Math.min(CARD_W, size.width + 70);
      size.height = Math.max(94, size.height);
    }
    if (motherChildren(d,pid).length) size.height += 26;
    const a: Appearance = { key: `a${seq++}`, personId: pid, gen: depth + 1, depth, isRef: false, childKey: child, parentKeys: [], x: 0, y: 0, ...size, group };
    if (deduplicatedGenerations.has(a.gen)) {
      const cards = generationCards.get(a.gen) ?? generationCards.set(a.gen, new Map()).get(a.gen)!;
      if (!cards.has(pid)) cards.set(pid, a);
    }
    apps.set(a.key, a); (byPerson.get(pid) ?? byPerson.set(pid, []).get(pid)!).push(a); return a;
  };
  const expandBFS = (start: Appearance[]) => {
    const q = [...start];
    while (q.length) {
      const a = q.shift()!;
      if (expanded.has(a.personId)) { a.isRef = true; continue; }
      expanded.add(a.personId);
      if (a.gen >= maxGenerations) continue;
      const parentIds = orderedParents(d, a.personId);
      if (hypothesis?.roger === a.personId && !parentIds.includes(hypothesis.maud)) parentIds.push(hypothesis.maud);
      for (const p of parentIds) {
        const parentGeneration = a.depth + 2;
        const sameGeneration = deduplicatedGenerations.has(parentGeneration) ? generationCards.get(parentGeneration)?.get(p) : undefined;
        if (sameGeneration) { a.parentKeys.push(sameGeneration.key); continue; }
        const pa = mk(p, a.depth + 1, a.key, a.group); a.parentKeys.push(pa.key); q.push(pa);
      }
    }
  };
  const roots: Appearance[] = [];
  if (d.byId.has(root)) { const r = mk(root, 0, null, "main"); roots.push(r); expandBFS([r]); }

  // Henry III and Eleanor share one visible couple across the uneven routes that
  // reach their children. Keep their deepest appearance beside Edward and Edmund,
  // and carry Henry's parent line forward so every generation still reads left to right.
  // The Capetian couple is also shared by children reached at different depths.
  // Keep one card per parent in the column beyond Luis IX, preserving both branches.
  const capetSonId = d.byId.has("FS:LHWP-6YX") ? "FS:LHWP-6YX" : [...d.byId.values()].find((p) => p.fsId === "LHWP-6YX")?.id;
  const capetParents = new Set((capetSonId ? orderedParents(d, capetSonId) : [])
    .filter((id) => ["LZPK-PLF", "9HK3-SWC"].includes(d.byId.get(id)?.fsId)));
  const consolidatedParents = new Set(["FS:9SS7-5BT", "FS:9HD3-MC1", ...capetParents]);
  const replacedAppearances = new Map<string, string>();
  for (const personId of consolidatedParents) {
    const appearances = byPerson.get(personId) ?? [];
    if (appearances.length < 2) continue;
    const canonical = appearances.reduce((best, current) =>
      current.gen > best.gen || (current.gen === best.gen && best.isRef && !current.isRef) ? current : best,
    );
    const source = appearances.find((a) => !a.isRef && a.parentKeys.length) ?? appearances.find((a) => !a.isRef) ?? canonical;
    const generationShift = canonical.depth - source.depth;
    if (!canonical.parentKeys.length) canonical.parentKeys = [...source.parentKeys];
    canonical.isRef = false;
    for (const appearance of appearances) {
      if (appearance === canonical) continue;
      replacedAppearances.set(appearance.key, canonical.key);
      apps.delete(appearance.key);
    }
    byPerson.set(personId, [canonical]);

    // Ancestors attached to the earlier occurrence move with the sole couple card.
    const moved = new Set<string>();
    const shiftAncestors = (key: string) => {
      if (moved.has(key)) return;
      moved.add(key);
      const ancestor = apps.get(key);
      if (!ancestor) return;
      ancestor.depth += generationShift;
      ancestor.gen = ancestor.depth + 1;
      for (const parentKey of ancestor.parentKeys) shiftAncestors(parentKey);
    };
    for (const key of source.parentKeys) shiftAncestors(key);
  }
  if (replacedAppearances.size) {
    for (const appearance of apps.values()) {
      appearance.parentKeys = appearance.parentKeys.map((key) => replacedAppearances.get(key) ?? key);
      if (appearance.childKey) appearance.childKey = replacedAppearances.get(appearance.childKey) ?? appearance.childKey;
    }
  }

  // Contornos (tipo Reingold–Tilford) por columna: parejas juntas salvo que sus ascendientes lo impidan
  type Contour = { top: number[]; bot: number[] };
  const offsets = new Map<string, number>();
  const contour = (a: Appearance): Contour => {
    const kids = a.parentKeys.map((k) => apps.get(k)!);
    const cs = kids.map(contour);
    const offs: number[] = [];
    for (let i = 0; i < cs.length; i++) {
      if (i === 0) { offs.push(0); continue; }
      let need = -Infinity;
      for (let j = 0; j < i; j++) {
        const depth = Math.min(cs[j].bot.length, cs[i].top.length);
        for (let dd = 0; dd < depth; dd++) {
          const generation = a.depth + 2 + dd;
          const minGap = generation === 26 ? G26_GAP : generation === 25 ? G25_GAP : dd === 0 ? TIGHT : GAP;
          need = Math.max(need, offs[j] + cs[j].bot[dd] - cs[i].top[dd] + minGap);
        }
      }
      offs.push(need);
    }
    const shift = cs.length ? (offs[0] + offs[offs.length - 1]) / 2 : 0;
    const top = [-a.height / 2], bot = [a.height / 2];
    cs.forEach((c, i) => {
      const o = offs[i] - shift; offsets.set(kids[i].key, o);
      c.top.forEach((v, dd) => { top[dd + 1] = Math.min(top[dd + 1] ?? Infinity, o + v); });
      c.bot.forEach((v, dd) => { bot[dd + 1] = Math.max(bot[dd + 1] ?? -Infinity, o + v); });
    });
    return { top, bot };
  };
  const placed = new Set<string>();
  const place = (a: Appearance, y: number) => {
    if (placed.has(a.key)) return;
    placed.add(a.key);
    a.y = y; a.x = columnX(a.depth);
    for (const k of a.parentKeys) place(apps.get(k)!, y + offsets.get(k)!);
  };
  let cursor = 0; const pendingTop: number | null = null;
  const placeRoot = (r: Appearance, first: boolean) => {
    const c = contour(r);
    const minTop = Math.min(...c.top);
    const y = first ? 0 : cursor - minTop;
    place(r, y);
    cursor = y + Math.max(...c.bot) + GAP * 2;
  };
  for (const r of roots) placeRoot(r, true);

  // Show the central person's full siblings beside them in the same generation.
  // Their parent appearances are shared, so all sibling cards visibly connect to
  // the exact same parental junction without duplicating either parent card.
  const rootApp = roots[0];
  if (rootApp?.parentKeys.length) {
    const rootParents = [...new Set(orderedParents(d, rootApp.personId))].sort();
    const siblingIds = new Set<string>();
    for (const parentId of rootParents) for (const childId of d.children.get(parentId) ?? []) {
      if (childId === rootApp.personId) continue;
      const candidateParents = [...new Set(orderedParents(d, childId))].sort();
      if (candidateParents.length === rootParents.length && candidateParents.every((id, i) => id === rootParents[i])) siblingIds.add(childId);
    }
    const birthYear = (id: string) => { const match = d.byId.get(id)?.birth?.match(/(1[0-9]{3}|20[0-2][0-9])/); return match ? Number(match[1]) : Infinity; };
    const siblings = [...siblingIds].concat(rootApp.personId).map((id) => d.byId.get(id)!)
      .sort((a, b) => birthYear(a.id) - birthYear(b.id) || a.name.localeCompare(b.name));
    const rootIndex = siblings.findIndex((person) => person.id === rootApp.personId);
    siblings.forEach((person, index) => {
      if (person.id === rootApp.personId) return;
      const sibling = mk(person.id, 0, null, "main");
      sibling.x = rootApp.x;
      const above = index < rootIndex ? siblings.slice(index + 1, rootIndex + 1).reduce((sum, item) => sum + personCardSize(item.name).height + GAP, 0) : 0;
      const below = index > rootIndex ? siblings.slice(rootIndex, index).reduce((sum, item) => sum + personCardSize(item.name).height + GAP, 0) : 0;
      sibling.y = rootApp.y + below - above;
      sibling.parentKeys = [...rootApp.parentKeys];
    });
  }

  // Place the single shared couple between their children and Henry's own parents.
  // This balances the long but direct paths that converge on the same family.
  const consolidatedCouple = ["FS:9SS7-5BT", "FS:9HD3-MC1"]
    .map((id) => byPerson.get(id)?.[0])
    .filter(Boolean) as Appearance[];
  if (consolidatedCouple.length === 2) {
    const coupleKeys = new Set(consolidatedCouple.map((person) => person.key));
    const childCenters = [...apps.values()].filter((person) => person.parentKeys.some((key) => coupleKeys.has(key)));
    const elderCenters = consolidatedCouple.flatMap((person) => person.parentKeys.map((key) => apps.get(key)).filter(Boolean) as Appearance[]);
    const sons = childCenters.filter((person) => ["FS:LYWX-CBR", "FS:L7TR-TVZ"].includes(person.personId));
    const neighbors = sons.length ? sons : [...childCenters, ...elderCenters];
    if (neighbors.length) {
      const centerY = neighbors.reduce((sum, person) => sum + person.y, 0) / neighbors.length;
      const separation = (consolidatedCouple[0].height + consolidatedCouple[1].height) / 2 + G26_GAP;
      consolidatedCouple[0].y = centerY - separation / 2;
      consolidatedCouple[1].y = centerY + separation / 2;
    }
  }

  // Align King John and Isabelle with Henry III and Eleanor while keeping them
  // in the next generation column as Henry's parents.
  const henry = byPerson.get("FS:9SS7-5BT")?.[0];
  const eleanor = byPerson.get("FS:9HD3-MC1")?.[0];
  const kingJohnAppearances = byPerson.get("FS:LBYQ-Z26") ?? [];
  const isabelleAppearances = byPerson.get("FS:MF7F-HQF") ?? [];
  const kingJohn = kingJohnAppearances[kingJohnAppearances.length - 1];
  const isabelle = isabelleAppearances[isabelleAppearances.length - 1];
  if (henry && eleanor && kingJohn && isabelle) {
    kingJohn.y = henry.y;
    isabelle.y = eleanor.y;
    const kingJohnParents = kingJohn.parentKeys.map((key) => apps.get(key)).filter(Boolean) as Appearance[];
    const eleanorOfAquitaine = kingJohnParents.find((parent) => parent.personId === "FS:9C8T-V1R");
    const henryII = kingJohnParents.find((parent) => parent.personId === "FS:LYD7-TB9");
    if (henryII) {
      henryII.y = kingJohn.y;
      if (eleanorOfAquitaine) {
        const separation = (henryII.height + eleanorOfAquitaine.height) / 2 + G26_GAP;
        eleanorOfAquitaine.y = henryII.y + separation;
      }
      const henryIIParents = henryII.parentKeys.map((key) => apps.get(key)).filter(Boolean) as Appearance[];
      const matilda = henryIIParents.find((parent) => parent.personId === "FS:9CW3-3SK");
      const geoffrey = henryIIParents.find((parent) => parent.personId === "FS:9HBT-X6S");
      if (matilda && geoffrey) {
        geoffrey.y = kingJohn.y;
        const separation = (geoffrey.height + matilda.height) / 2 + G26_GAP;
        matilda.y = geoffrey.y + separation;
      }
    }
  }

  // Preserve the G27 limit except for the two parents connected to a visible Luis IX.
  const visibleCapetParentKeys = new Set([...apps.values()]
    .filter((a) => a.gen <= MAX_VISIBLE_GENERATION && d.byId.get(a.personId)?.fsId === "LHWP-6YX")
    .flatMap((a) => a.parentKeys.filter((key) => capetParents.has(apps.get(key)?.personId))));
  const list = [...apps.values()].filter((appearance) =>
    appearance.gen <= MAX_VISIBLE_GENERATION || visibleCapetParentKeys.has(appearance.key));
  const visibleKeys = new Set(list.map((appearance) => appearance.key));
  const visibleByPerson = new Map<string, Appearance[]>();
  for (const appearance of list) {
    appearance.parentKeys = appearance.parentKeys.filter((key) => visibleKeys.has(key));
    (visibleByPerson.get(appearance.personId) ?? visibleByPerson.set(appearance.personId, []).get(appearance.personId)!).push(appearance);
  }
  const unions: LayoutResult["unions"] = [];
  const familyGroups = new Map<string, Appearance[]>();
  for (const a of list) if (a.parentKeys.length) {
    const parentKeys = [...a.parentKeys].sort();
    const signature = `${parentKeys.join("|")}@G${a.gen}`;
    (familyGroups.get(signature) ?? familyGroups.set(signature, []).get(signature)!).push(a);
  }
  for (const children of familyGroups.values()) {
    const parentKeys = children[0].parentKeys;
    const ps = parentKeys.map((k) => apps.get(k)!);
    const members = [...ps, ...children];
    const ys = members.map((member) => member.y);
    const childRight = Math.max(...children.map((child) => child.x + child.width));
    const parentLeft = Math.min(...ps.map((parent) => parent.x));
    const nominalX = columnX(children[0].depth + 1) - 34;
    const x = childRight < parentLeft ? Math.max(childRight + 18, Math.min(nominalX, parentLeft - 18)) : nominalX;
    unions.push({ key: `j${parentKeys.slice().sort().join("+")}@G${children[0].gen}`, x,
      y: (Math.min(...ys) + Math.max(...ys)) / 2, childKeys: children.map((a) => a.key), parentKeys });
  }
  const latePaths = routeLateFamilies(list, unions);
  const cols = new Map<number, LayoutResult["columns"][number]>();
  for (const a of list) {
    if (a.group !== "main") continue;
    const c = cols.get(a.gen) ?? cols.set(a.gen, { gen: a.gen, x: a.x, minY: Infinity, maxY: -Infinity, count: 0 }).get(a.gen)!;
    c.minY = Math.min(c.minY, a.y); c.maxY = Math.max(c.maxY, a.y); if (!a.isRef) c.count++;
  }
  const xs = list.length ? list.map((a) => a.x) : [0], ys = list.length ? list.map((a) => a.y) : [0];
  return {
    apps: list, byPerson: visibleByPerson, unions, latePaths, columns: [...cols.values()].sort((a, b) => a.gen - b.gen), pendingTop,
    bounds: { minX: Math.min(...xs), minY: Math.min(...ys) - CARD_H, maxX: Math.max(...list.map((a) => a.x + a.width)), maxY: Math.max(...ys) + CARD_H },
  };
}


