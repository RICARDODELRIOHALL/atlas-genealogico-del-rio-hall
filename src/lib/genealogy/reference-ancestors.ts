import type { Derived, Person } from "./types";
import { historicalPortrait } from "@/lib/historical-portrait";
import { arasBranch, arasEmblem, arasTitle } from "@/lib/aras-branch";

export const REFERENCE_ANCESTOR_START = 6;
type ReferenceImage = { url: string; alt: string; kind?: string | undefined };
export type ReferenceAncestor = { person: Person; generations: number[]; image: ReferenceImage };

function referenceImage(person: Person): ReferenceImage | undefined {
  const portrait = historicalPortrait(person.fsId || person.id);
  if (portrait) return { ...portrait, kind: /escudo/i.test(portrait.alt) ? "Escudo familiar" : undefined };
  return arasBranch(person.fsId) ? { url: arasEmblem, alt: arasTitle, kind: "Emblema familiar" } : undefined;
}

/** Traverse only recorded parent links, starting the principal generation at G1.
 * Keep each identity once and retain all eligible recorded route depths. */
export function referenceAncestors(d: Pick<Derived, "byId" | "parents">, rootIds: readonly string[]): ReferenceAncestor[] {
  const roots = new Set(rootIds.filter(id => d.byId.has(id)));
  const visited = new Map<string, Set<number>>();
  const matches = new Map<string, ReferenceAncestor>();
  const stack = [...roots].map(id => ({ id, generation: 1, path: [id] }));
  while (stack.length) {
    const { id, generation, path } = stack.pop()!;
    const person = d.byId.get(id);
    if (!person) continue;
    const seen = visited.get(id) ?? new Set<number>();
    if (seen.has(generation)) continue;
    seen.add(generation);
    visited.set(id, seen);
    if (generation >= REFERENCE_ANCESTOR_START && !roots.has(id)) {
      const image = referenceImage(person);
      if (image) {
        const key = person.fsId || person.id;
        const item = matches.get(key);
        if (!item) matches.set(key, { person, generations: [generation], image });
        else if (!item.generations.includes(generation)) item.generations.push(generation);
      }
    }
    for (const link of d.parents.get(id) ?? []) {
      if (!roots.has(link.parent) && !path.includes(link.parent) && d.byId.has(link.parent)) {
        stack.push({ id: link.parent, generation: generation + 1, path: [...path, link.parent] });
      }
    }
  }
  return [...matches.values()].map(item => ({ ...item, generations: item.generations.sort((a, b) => a - b) }))
    .sort((a, b) => a.generations[0]! - b.generations[0]! || a.person.name.localeCompare(b.person.name, "es"));
}
