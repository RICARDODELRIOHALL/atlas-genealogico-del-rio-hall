import { act, useState, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { Toolbar } from "./components/atlas/Toolbar";
import { derive } from "./lib/genealogy/derive";
import type { Dataset, Person } from "./lib/genealogy/types";

it("opens and returns from the complete tree for a single principal", () => {
  const ds: Dataset = { meta: { root: "p", sources: [] }, persons: [
    { id: "p", name: "Persona de prueba", altNames: [], fsId: "", sex: "", birth: "", death: "", marriage: "", baptism: "", burial: "", notes: [], sources: [], originals: [] } as unknown as Person,
  ], links: [], pendingRefs: [], issues: [] };
  const d = derive(ds);
  type Props = ComponentProps<typeof Toolbar>;
  const layout = { columns: [] } as unknown as Props["layout"];
  const noop = () => {};
  function TreeControls() {
    const [expanded, setExpanded] = useState(false);
    return <Toolbar ds={ds} d={d} layout={layout} branchList={[]} hidden={new Set()} setHidden={noop}
      goTo={noop} goRoot={() => setExpanded(false)} locateRoot={noop} groupCount={expanded ? 1 : 0}
      fitAll={() => setExpanded(true)} goGen={noop} expanded={expanded} ancestorOverview={!expanded}
      getFullLayout={() => layout} mode={{ kind: "none" }} clearMode={noop} setDs={async () => {}} selected={null} />;
  }
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const find = (name: string) => [...container.querySelectorAll("button")].find(button => button.textContent?.trim() === name);
  try {
    act(() => root.render(<TreeControls />));
    expect(find("Ver árbol completo")).toBeDefined();
    act(() => find("Ver árbol completo")!.click());
    expect(container.querySelector('[aria-label="Localizar persona principal: Persona de prueba"]')).not.toBeNull();
    act(() => find("Antepasados directos")!.click());
    expect(find("Ver árbol completo")).toBeDefined();
  } finally {
    act(() => root.unmount()); container.remove();
  }
});
