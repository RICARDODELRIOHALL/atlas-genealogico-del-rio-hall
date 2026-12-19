import config from "@/data/app-config.json";

export interface AppConfig {
  id: string;
  familyName: string;
  familySurnames?: string;
  appName: string;
  basePath: string;
  iconLabel: string;
  accent: string;
}

export const APP_CONFIG = config as AppConfig;
const displayFamily = APP_CONFIG.familySurnames ?? APP_CONFIG.familyName;
export const FAMILY_TREE_HEADING = displayFamily === "Plantilla" ? "Árbol genealógico" : `Árbol genealógico de la familia ${displayFamily}`;
export const databaseNameFor = (appId: string) => `atlas-${appId}-v1`;
export const viewportKeyFor = (appId: string) => `atlas-${appId}-viewport-v1`;
export const cachePrefixFor = (appId: string) => `atlas-cache-${appId}-`;
