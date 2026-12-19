import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { HistoricalBiography } from "./components/atlas/HistoricalBiography";

test("only the sixteenth-century Francisco del Río gets the sourced biography", () => {
  const html = renderToStaticMarkup(<HistoricalBiography fsId="L2SJ-QSH" />);
  expect(html).toContain("torre sur");
  expect(html).toContain("Sáiz");
  expect(html.match(/href=/g)).toHaveLength(4);
  expect(renderToStaticMarkup(<HistoricalBiography fsId="LCM7-8MJ" />)).toBe("");
  expect(renderToStaticMarkup(<HistoricalBiography fsId="LCMH-365" />)).toBe("");
});
