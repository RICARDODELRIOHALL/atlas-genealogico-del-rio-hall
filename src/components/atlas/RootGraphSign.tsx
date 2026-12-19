import { useStore, useViewport } from "@xyflow/react";

export function RootGraphSign({ label, groupCount, anchorX, anchorY, branchBands, onLocate }: {
  label: string; groupCount: number; anchorX: number; anchorY: number; branchBands: [number, number][]; onLocate: () => void;
}) {
  const { x, y, zoom } = useViewport();
  const width = useStore(s => s.width);
  const height = useStore(s => s.height);
  const px = anchorX * zoom + x;
  const py = anchorY * zoom + y;
  // A screen-space label: it follows the tree without shrinking with it.
  // When the left column is outside the view, the toolbar remains available.
  if (width < 240 || px < -20 || px > width + 20 || py < -20 || py > height + 70) return null;
  const signWidth = Math.min(width - 24, width < 640 ? 180 : 225);
  const left = Math.min(width - signWidth - 12, Math.max(12, px - signWidth));
  const signHeight = 74;
  let bottom = Math.min(height - 12, py + 10);
  if (zoom < 0.22) {
    const bands = branchBands.map(([start, end]) => [start * zoom + y, end * zoom + y]).sort((a, b) => b[0]! - a[0]!);
    for (const [start, end] of bands) {
      if (start! - 4 < bottom && end! + 4 > bottom - signHeight) bottom = start! - 4;
    }
  }
  const top = Math.min(height - signHeight - 12, Math.max(width < 640 ? 172 : 94, bottom - signHeight));
  return (
    <button type="button" aria-label={groupCount > 1 ? "Encuadrar hermanos del grupo principal" : `Centrar ficha principal: ${label}`}
      className="nodrag nopan absolute z-[5] rounded-md border-2 border-gold bg-card px-2.5 py-1.5 text-left shadow-lg hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold"
      style={{ left, top, width: signWidth }}
      onClick={onLocate}>
      <span className="block text-[10px] font-bold uppercase tracking-wide text-gold">{groupCount > 1 ? "Grupo principal" : "Persona principal"}</span>
      <span className="block break-words font-serif text-sm font-bold leading-tight text-gold sm:text-base">{groupCount > 1 ? "Hermanos del grupo principal" : label}</span>
    </button>
  );
}
