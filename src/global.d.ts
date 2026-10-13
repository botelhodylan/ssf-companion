export {};

import type { PobCalculationResult } from "./core/pob-calculation";

declare global {
  interface Window {
    ssfDesktop?: {
      getAppVersion: () => Promise<string>;
      calculatePobBuild: (input: string) => Promise<PobCalculationResult>;
      openBuildFile: () => Promise<{ name: string; content: string } | null>;
      openPassiveTreeDataFile: () => Promise<{ name: string; content: string } | null>;
      openAtlasTreeFile: () => Promise<{ name: string; content: string } | null>;
      openFilterFile: () => Promise<{ name: string; content: string } | null>;
      openFilterBladeOptionsFile: () => Promise<{ name: string; content: string } | null>;
      fetchBuildUrl: (url: string, contact?: string) => Promise<{ kind: "pobb.in" | "maxroll"; raw: string }>;
      saveExport: (name: string, content: string, format: "json" | "csv" | "markdown" | "filter") => Promise<{ saved: boolean; path?: string }>;
      openTrustedLink: (url: string) => Promise<boolean>;
    };
  }
}
