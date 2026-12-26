import { Images } from "lucide-react";
import type { ReferenceAncestor } from "@/lib/genealogy/reference-ancestors";

export function ReferenceAncestors({ entries, openPerson }: { entries: ReferenceAncestor[]; openPerson: (id: string) => void }) {
  return (
    <section aria-labelledby="reference-ancestors-title" className="mt-4 rounded-xl border border-gold/40 bg-card p-3 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Images aria-hidden="true" className="size-5 shrink-0 text-gold" />
        <h2 id="reference-ancestors-title" className="font-serif text-xl font-semibold text-gold">Ancestros con imágenes de referencia</h2>
        <span className="rounded-full border border-gold/40 px-2 py-0.5 text-xs text-gold">{entries.length}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Desde la sexta generación. Toca una tarjeta para consultar la ficha y su referencia.</p>
      {entries.length ? (
        <ul aria-label="Galería de ancestros desde la sexta generación" className="mt-3 grid max-h-[42vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(({ person, generations, image }) => (
            <li key={person.fsId || person.id} className="min-w-0">
              <button type="button" onClick={() => openPerson(person.id)} className="flex h-full w-full min-w-0 items-center gap-3 rounded-md border border-border bg-background p-2 text-left hover:border-gold/60 hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold">
                <img src={image.url} alt={image.alt} width={64} height={64} loading="lazy" decoding="async" className="size-16 shrink-0 rounded object-contain" />
                <span className="min-w-0 break-words">
                  <span className="block text-sm font-semibold">{person.name}</span>
                  <span className="mt-1 block text-xs text-gold">{generations.map(g => "G" + g).join(" · ")}</span>
                  {image.kind && <span className="block text-xs text-muted-foreground">{image.kind}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-muted-foreground">Aún no hay ancestros con imágenes de referencia desde G6.</p>}
    </section>
  );
}
