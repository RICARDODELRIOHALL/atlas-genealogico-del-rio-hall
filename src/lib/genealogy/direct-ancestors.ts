import type { Derived, ParentLink } from "./types";

export const ancestorLevels = ["Padres", "Abuelos", "Bisabuelos", "Tatarabuelos"] as const;
export const ancestorSides = ["padre", "madre", "sin-rama"] as const;
type Side = typeof ancestorSides[number];
type Via = { child: string; role: ParentLink["role"] };
type Ancestor = { id: string; via: Via[] };

// Only recorded parent links. Never infer the branch from a name or sex.
export function directAncestorRows(d: Pick<Derived, "byId" | "parents">, root: string) {
  const rows = ancestorLevels.map((label) => ({ label, groups: {
    padre: new Map<string, Ancestor>(), madre: new Map<string, Ancestor>(), "sin-rama": new Map<string, Ancestor>(),
  } }));
  function visit(child: string, depth: number, branch: Side, path: Set<string>) {
    const row = rows[depth];
    if (!row) return;
    for (const link of d.parents.get(child) ?? []) {
      if (path.has(link.parent) || !d.byId.has(link.parent)) continue;
      const side = depth === 0 ? link.role || "sin-rama" : branch;
      const group = row.groups[side];
      const card = group.get(link.parent) ?? { id: link.parent, via: [] };
      if (!card.via.some(v => v.child === child && v.role === link.role)) card.via.push({ child, role: link.role });
      group.set(link.parent, card);
      visit(link.parent, depth + 1, side, new Set([...path, link.parent]));
    }
  }
  if (d.byId.has(root)) visit(root, 0, "sin-rama", new Set([root]));
  return rows;
}

export function principalSiblingIds(d: Pick<Derived, "byId" | "parents">, root: string, designated: readonly string[] = []) {
  const parentIds = (id: string) => new Set(d.parents.get(id)?.map(link => link.parent));
  const parents = parentIds(root);
  if (!parents.size) return [];
  return [...new Set(designated)].filter(id => {
    if (id === root || !d.byId.has(id)) return false;
    const theirs = parentIds(id);
    return theirs.size === parents.size && [...parents].every(parent => theirs.has(parent));
  });
}
