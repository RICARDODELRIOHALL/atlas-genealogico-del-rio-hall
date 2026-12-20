import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PortraitPreview } from "@/components/atlas/PortraitPreview";
it("opens the original portrait without firing card selection and supports Escape", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const select = vi.fn();
  try {
    await act(async () => root.render(<div onClick={select}><PortraitPreview src="/portrait.jpg" alt="Ejemplo" width={56} height={76} /></div>));
    const trigger = host.querySelector("button")!;
    await act(async () => trigger.click());
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.querySelector("img")?.getAttribute("src")).toBe("/portrait.jpg");
    expect(dialog.querySelector("button")?.textContent).toContain("Cerrar retrato");
    expect(select).not.toHaveBeenCalled();
    await act(async () => dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
