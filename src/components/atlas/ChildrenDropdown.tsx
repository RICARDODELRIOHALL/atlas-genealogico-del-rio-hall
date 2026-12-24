import type { ChildEntry } from "@/lib/genealogy/mother-children";

export function ChildNames({ children, openPerson }: { children: ChildEntry[]; openPerson?: ((id: string) => void) | undefined }) {
  return <ul className="space-y-1 py-1 pl-4 text-left text-sm" style={{listStyle: "disc"}}>
    {children.map(c => <li key={c.key} className="break-words">
      {c.personId && openPerson
        ? <button type="button" className="text-left text-gold underline-offset-2 hover:underline" onClick={() => openPerson(c.personId!)}>{c.name}</button>
        : <span>{c.name}</span>}
    </li>)}
  </ul>;
}

export function ChildrenDropdown({ children, openPerson }: { children: ChildEntry[]; openPerson?: ((id: string) => void) | undefined }) {
  if (!children.length) return null;
  return <details className="mt-1 rounded border border-gold/30 bg-card px-2 py-1 text-sm">
    <summary className="cursor-pointer select-none py-1 font-medium text-gold">Ver hijos ({children.length})</summary>
    <ChildNames children={children} openPerson={openPerson} />
  </details>;
}
