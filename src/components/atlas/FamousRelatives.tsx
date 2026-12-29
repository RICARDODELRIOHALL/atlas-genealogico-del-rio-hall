import { useState } from "react";
import { PortraitPreview } from "./PortraitPreview";

export type FamousRelative = {
  name: string; role: string; category: string; relation: string;
  portrait?: { src: string; credit: string; sourceUrl: string; license: string; licenseUrl?: string };
};
export type FamousRelativesCatalog = {
  referenceRootId: string; referenceName: string; asOf: string; matches: FamousRelative[];
};

export function FamousRelatives({ rootId, catalog }: { rootId: string; catalog: FamousRelativesCatalog }) {
  const [expanded, setExpanded] = useState(false);
  const names = new Set<string>();
  const entries = catalog.referenceRootId === rootId && catalog.referenceName && catalog.asOf
    ? catalog.matches.filter(match => {
      const name = match.name.trim().toLocaleLowerCase("es");
      if (!name || !match.relation.trim() || names.has(name)) return false;
      names.add(name); return true;
    }) : [];
  if (!entries.length) return null;
  const visible = expanded ? entries : entries.slice(0, 6);
  return (
    <section aria-labelledby="famous-relatives-title" className="mt-4 rounded-xl border border-gold/30 bg-card p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id="famous-relatives-title" className="font-serif text-xl font-semibold text-gold sm:text-2xl">Parientes famosos</h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Coincidencias de FamilySearch para {catalog.referenceName} · Consulta: {catalog.asOf}.</p>
        </div>
        <span className="rounded-full border border-gold/30 px-3 py-1 text-xs text-gold">{entries.length} {entries.length === 1 ? "coincidencia" : "coincidencias"}</span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Parentescos indicados por FamilySearch a partir de su árbol colaborativo. Pueden ser indirectos y cambiar; no constituyen prueba documental independiente ni se agregan al árbol como ancestros.</p>
      <ul aria-label="Coincidencias de parientes famosos" className="mt-3 grid gap-2 min-[420px]:grid-cols-2 lg:grid-cols-3">
        {visible.map(entry => (
          <li key={entry.name} className="min-w-0 rounded-lg border border-border bg-background p-3">
            <div className="flex items-start gap-3">
              {entry.portrait && /^portraits\/[a-z0-9_.-]+$/i.test(entry.portrait.src) && entry.portrait.credit.trim() ?
                <PortraitPreview src={import.meta.env.BASE_URL + entry.portrait.src} alt={entry.name} width={72} height={88} className="h-[88px] w-[72px] shrink-0 rounded-md bg-card" /> :
                <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-gold/30 bg-gold/10 font-serif text-xl font-semibold text-gold">{entry.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>}
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-gold">{entry.category}</span>
                <h3 className="break-words font-serif text-base font-semibold">{entry.name}</h3>
                <p className="text-xs text-muted-foreground">{entry.role}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-semibold text-gold">Ver parentesco</summary>
                  <p className="mt-1 text-sm">{entry.relation}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Parentesco referido a {catalog.referenceName}, según FamilySearch.</p>
                </details>
                {entry.portrait?.credit && <p className="mt-2 break-words text-[10px] text-muted-foreground">{entry.portrait.credit} · {entry.portrait.licenseUrl?.startsWith("https://creativecommons.org/licenses/") ? <a href={entry.portrait.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{entry.portrait.license}</a> : entry.portrait.license} · {entry.portrait.sourceUrl.startsWith("https://commons.wikimedia.org/wiki/File:") && <a href={entry.portrait.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Fuente de imagen</a>}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <a href="https://www.familysearch.org/es/discovery/famousrelatives/" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-gold underline">Consultar FamilySearch (requiere tu propia cuenta)</a>
        {entries.length > 6 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} className="rounded-md border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{expanded ? "Mostrar menos" : "Ver todos (" + entries.length + ")"}</button>}
      </div>
    </section>
  );
}
