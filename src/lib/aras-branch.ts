import emblemUrl from "@/assets/aras-medallon.svg";

export const arasEmblem = emblemUrl;
export const arasTitle = "Rama Del Río de San Miguel de Aras";
const roles = new Map<string, "origin" | "migration" | "mexico" | "aras">([
  ["L2SJ-QSH", "origin"], ["L2SJ-QQ3", "aras"],
  ["LCMH-365", "aras"], ["LCM7-8MJ", "aras"], ["GGRZ-82K", "aras"],
  ["L2SJ-9JV", "aras"], ["LTVM-H9H", "aras"], ["M925-92T", "aras"],
  ["L2SN-5TR", "aras"], ["L2SN-XY4", "aras"],
  ["L5YB-NWK", "migration"],
  ["L2SN-7XW", "mexico"], ["L2SF-1CK", "mexico"], ["L2MQ-CNF", "mexico"], ["GQKG-X6R", "mexico"],
]);
export function arasBranch(fsId?: string) {
  return fsId ? roles.get(fsId) : undefined;
}
