import { FamousRelatives } from "./FamousRelatives";
import famousCatalog from "@/data/famous-relatives.json";
import { ChildrenDropdown } from "./ChildrenDropdown";
import { motherChildren } from "@/lib/genealogy/mother-children";
import { PortraitPreview } from "./PortraitPreview";
import { historicalPortrait } from "@/lib/historical-portrait";
import { useMemo } from "react";
import { ReferenceAncestors } from "./ReferenceAncestors";
import { referenceAncestors } from "@/lib/genealogy/reference-ancestors";
import { FAMILY_TREE_HEADING } from "@/lib/app-config";
import type { Derived } from "@/lib/genealogy/types";
import { ancestorSides, directAncestorRows, principalSiblingIds } from "@/lib/genealogy/direct-ancestors";
import { life } from "@/lib/genealogy/exporters";

const sides = {
  padre: { label: "Por parte de papá", tone: "border-sky-400/50 bg-sky-400/5" },
  madre: { label: "Por parte de mamá", tone: "border-amber-400/50 bg-amber-400/5" },
  "sin-rama": { label: "Rama sin identificar", tone: "border-border bg-card" },
};

export function DirectAncestors({ d, root, designated, equalPrincipals, openPerson }: { d: Derived; root: string; designated?: string[]; equalPrincipals?: boolean; openPerson: (id: string) => void }) {
  const rows = useMemo(() => directAncestorRows(d, root), [d, root]);
  const references = useMemo(() => referenceAncestors(d, [root, ...principalSiblingIds(d, root, designated)]), [d, root, designated]);
  const person = d.byId.get(root);
  if (!person) return null;
  const peers = principalSiblingIds(d, root, designated).map(id => d.byId.get(id)!);
  return (
    <main aria-labelledby="atlas-ancestor-title" className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 sm:px-6">
      <div className="mx-auto max-w-5xl py-3 sm:py-6">
        <h1 id="atlas-ancestor-title" className="break-words font-serif text-2xl font-semibold text-gold sm:text-4xl">{FAMILY_TREE_HEADING}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Antepasados directos, de padres a tatarabuelos. Toca un nombre para abrir su ficha.</p>
        {equalPrincipals && peers.length > 0 ? (
          <section aria-label="Grupo principal" className="mt-4 rounded-xl border border-gold/60 bg-card p-3 sm:p-5">
            <h2 className="mb-3 font-serif text-xl font-semibold text-gold">Hermanos del grupo principal</h2>
            <ul className="grid gap-2 sm:grid-cols-3">
              {[person, ...peers].map(p => <li key={p.id} className="min-w-0">
                <button type="button" onClick={() => openPerson(p.id)} className="block h-full w-full break-words rounded-md border border-gold/50 bg-gold/10 p-3 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold sm:p-4">
                  <span className="block font-serif text-xl font-semibold">{p.name}</span>
                  {life(p) && <span className="block text-sm text-muted-foreground">{life(p)}</span>}
                </button>
              </li>)}
            </ul>
          </section>
        ) : (
        <section aria-label={peers.length ? "Grupo principal" : "Persona principal"} className="mt-4 rounded-xl border border-gold/60 bg-card p-3 sm:p-5">
          <button type="button" onClick={() => openPerson(root)} className="block w-full rounded-md border border-gold/50 bg-gold/10 p-3 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold sm:p-4">
            <span className="block text-xs font-semibold uppercase tracking-wide text-gold">Persona principal</span>
            <span className="block break-words font-serif text-xl font-semibold sm:text-2xl">{person.name}</span>
            {life(person) && <span className="block text-sm text-muted-foreground">{life(person)}</span>}
          </button>
          {!!peers.length && <>
            <h2 className="mb-2 mt-4 text-sm font-semibold text-gold">Hermanos del grupo principal</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {peers.map(p => <li key={p.id} className="min-w-0">
                <button type="button" onClick={() => openPerson(p.id)} className="block h-full w-full break-words rounded-md border border-gold/40 bg-gold/5 p-3 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold">
                  <span className="block font-serif text-lg font-semibold">{p.name}</span>
                  {life(p) && <span className="block text-sm text-muted-foreground">{life(p)}</span>}
                </button>
              </li>)}
            </ul>
          </>}
        </section>
        )}
        {rows.map(({ label, groups }, index) => (
          <section key={label} aria-labelledby={`atlas-anc-${index}`} className="mt-6 border-t border-border pt-3">
            <h2 id={`atlas-anc-${index}`} className="mb-2 font-serif text-xl font-semibold text-gold">{label}</h2>
            <div className="grid items-start gap-2 md:grid-cols-2">
              {ancestorSides.map(side => {
                const group = groups[side];
                if (side === "sin-rama" && !group.size) return null;
                return (
                  <div key={side} className={`min-w-0 rounded-md border p-2 sm:p-3 ${sides[side].tone} ${side === "sin-rama" ? "md:col-span-2" : ""}`}>
                    <h3 className="mb-1.5 text-sm font-semibold">{sides[side].label}</h3>
                    {group.size ? <ul className="grid gap-1.5 sm:grid-cols-2">
                      {[...group.values()].map(({ id, via }) => {
                        const p = d.byId.get(id)!;
                        const portrait = historicalPortrait(p.fsId || p.id);
                        return <li key={id} className="flex min-w-0 items-start gap-2">{portrait && <PortraitPreview src={portrait.url} alt={portrait.alt} width={44} height={56} className="w-11" />}<div className="min-w-0 flex-1"><button type="button" onClick={() => openPerson(id)} className="block w-full break-words rounded border border-border bg-card p-2 text-left text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold">
                          <span className="block min-w-0 font-semibold">{p.name}</span>
                          {life(p) && <span className="block text-xs text-muted-foreground">{life(p)}</span>}
                          {index > 0 && via.map(({ child, role }) => <span key={`${child}-${role}`} className="block text-xs text-muted-foreground">{role === "padre" ? "Padre de" : role === "madre" ? "Madre de" : "Progenitor de"} {d.byId.get(child)?.name}</span>)}
                        </button><ChildrenDropdown children={motherChildren(d,id)} openPerson={openPerson} /></div></li>;
                      })}
                    </ul> : <p className="text-xs text-muted-foreground">Sin registro en esta rama</p>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <ReferenceAncestors entries={references} openPerson={openPerson} />
        <FamousRelatives rootId={root} catalog={famousCatalog} />
      </div>
    </main>
  );
}
