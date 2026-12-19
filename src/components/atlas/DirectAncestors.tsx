import { useMemo } from "react";
import type { Derived } from "@/lib/genealogy/types";
import { ancestorSides, directAncestorRows } from "@/lib/genealogy/direct-ancestors";
import { life } from "@/lib/genealogy/exporters";

const sides = {
  padre: { label: "Por parte de papá", tone: "border-sky-400/50 bg-sky-400/5" },
  madre: { label: "Por parte de mamá", tone: "border-amber-400/50 bg-amber-400/5" },
  "sin-rama": { label: "Rama sin identificar", tone: "border-border bg-card" },
};

export function DirectAncestors({ d, root, openPerson }: { d: Derived; root: string; openPerson: (id: string) => void }) {
  const rows = useMemo(() => directAncestorRows(d, root), [d, root]);
  const person = d.byId.get(root);
  if (!person) return null;
  return (
    <main aria-labelledby="atlas-ancestor-title" className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 sm:px-6">
      <div className="mx-auto max-w-5xl py-3 sm:py-6">
        <h1 id="atlas-ancestor-title" className="break-words font-serif text-2xl font-semibold text-gold sm:text-4xl">Antepasados directos de {person.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">De padres a tatarabuelos. Toca un nombre para abrir su ficha.</p>
        <button type="button" onClick={() => openPerson(root)} className="mt-4 rounded-md border border-gold/50 bg-card px-3 py-2 text-left text-sm hover:bg-accent">
          <span className="block text-xs font-medium text-gold">Persona principal</span><span>{person.name}</span>
        </button>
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
                        return <li key={id} className="min-w-0"><button type="button" onClick={() => openPerson(id)} className="block w-full break-words rounded border border-border bg-card p-2 text-left text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold">
                          <span className="block font-semibold">{p.name}</span>
                          {life(p) && <span className="block text-xs text-muted-foreground">{life(p)}</span>}
                          {index > 0 && via.map(({ child, role }) => <span key={`${child}-${role}`} className="block text-xs text-muted-foreground">{role === "padre" ? "Padre de" : role === "madre" ? "Madre de" : "Progenitor de"} {d.byId.get(child)?.name}</span>)}
                        </button></li>;
                      })}
                    </ul> : <p className="text-xs text-muted-foreground">Sin registro en esta rama</p>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
