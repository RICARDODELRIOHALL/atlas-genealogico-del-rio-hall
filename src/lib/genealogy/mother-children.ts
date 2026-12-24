import extraChildren from "@/data/maternal-children.json";
import type { Derived } from "./types";

export type ChildEntry = { key: string; name: string; personId?: string };
const recorded = extraChildren as Record<string, {depth: number; children: ChildEntry[]}>;

// The collateral names are display-only, not new nodes or inferred relationships.
export function motherChildren(d: Derived, id: string): ChildEntry[] {
  const p = d.byId.get(id);
  if (!p || !p.fsId || !recorded[p.fsId]) return [];
  const direct = [...new Set(d.children.get(id) ?? [])].filter(child =>
    (d.parents.get(child) ?? []).some(l => l.parent === id && l.role === "madre")
  ).flatMap(child => {
    const record = d.byId.get(child);
    return record ? [{ key: child, name: record.name, personId: child }] : [];
  });
  const extra = recorded[p.fsId]!.children;
  const seen = new Set<string>();
  return [...direct, ...extra].filter(c => {
    const person = c.personId ? d.byId.get(c.personId) : undefined;
    const key = person?.fsId || c.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
    if (seen.has(key)) return false; seen.add(key); return true;
  });
}
