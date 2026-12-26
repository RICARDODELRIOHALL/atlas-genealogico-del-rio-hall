import { expect, it } from "vitest";
import { historicalPortrait } from "@/lib/historical-portrait";
it("uses the transparent family shield for exactly the selected descendants without replacing existing portraits", () => {
  for (const id of ["LKRN-S2X","L2SN-947","GD7J-QQ1","L2SN-97D","L2SN-MRG","L2SN-93L","L2SN-7XW","L2SN-WTT","L2SN-WXB","L2SN-W89","L2SN-WPT","L5YB-NWK","L2SV-Z1D","GHZS-G92","L2SV-DQR","GDCG-KKM","L2SV-D5S","I3963","I3964"]) expect(historicalPortrait(id)?.url).toContain("escudo-del-rio.webp");
  for (const id of ["L2MQ-CNF","L2SF-1CK","GQKG-X6R","L2SN-MP1"]) { expect(historicalPortrait(id)).toBeTruthy(); expect(historicalPortrait(id)?.url).not.toContain("escudo-del-rio.webp"); }
  expect(historicalPortrait("constructor")).toBeUndefined();
});

it("keeps the same transparent shield along the recorded Del Rio ancestral line from Jose to Francisco", () => {
  for (const id of ["L2SN-XY4","L2SN-5TR","M925-92T","LTVM-H9H","L2SJ-9JV","GGRZ-82K","LCM7-8MJ","LCMH-365","L2SJ-QSH"]) expect(historicalPortrait(id)?.url).toContain("escudo-del-rio.webp");
});
