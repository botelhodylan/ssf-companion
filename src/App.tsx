import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  FileCode2,
  FolderOpen,
  ListFilter,
  Map,
  Plus,
  RotateCcw,
  Route as RouteIcon,
  Settings2,
  UserRound,
  X,
} from "lucide-react";
import type { BuildManifest, BuildRole, EquippedItemFact, EquipmentItemDetailFacts, ItemGoal, ProgressionStage } from "./core/types";
import { describePobCalculationUnavailable, type PobCalculationUnavailableReason } from "./core/pob-calculation";
import {
  buildWithGoalPreferences,
  reviewBuildGoals,
  updateBuildGoalPreference,
  type BuildGoalPreference,
  type BuildGoalPriority,
} from "./core/build-goal-preferences";
import { normalizeBuildInput } from "./core/build-import";
import { buildProgressionRoute, explicitLevelFromPassiveSpecTitle, POE1_ROUTE_RULES_VERSION } from "./core/progression-route";
import { parsePoe1ModifierReferenceDataset, type Poe1ModifierReferenceDataset } from "./core/poe1-modifier-reference";
import { diagnoseProgressionRoute } from "./core/route-diagnosis";
import {
  latestRouteProgressEvent,
  recordRouteProgressAction,
  routeProgressScopeMatches,
  type LocalRouteProgressEvent,
  type RouteProgressScope,
} from "./core/route-progress-history";
import { auditFilterBladeFile, type FilterBladeAudit } from "./core/filterblade-audit";
import { attachFilterBladeCustomizerNames, parseFilterBladeCustomizerOptions, type FilterBladeCustomizerOptions } from "./core/filterblade-options";
import { fetchPublicFilterBladeOptions } from "./core/filterblade-public-options";
import { createFilterBladePriorityCopy, type FilterBladePriorityCopy } from "./core/filterblade-priority-copy";
import { createPobCharacterDraft, isPobBuildSource, type PobCharacterDraft } from "./core/pob-character-draft";
import { PobCalculationPanel } from "./components/PobCalculationPanel";
import { parsePassiveTreeExport, type PassiveTreeDataset } from "./core/passive-tree-data";
import type { AtlasTreeDataset, AtlasTreeImport, SavedAtlasTree } from "./core/atlas-tree-import";
import { buildPriorityPlan, serializePriorityPlan, type PriorityPlanFormat } from "./core/priority-plan";
import { rankItemsByRelevance } from "./core/relevance";
import { shouldShowSampleBuilds } from "./core/sample-mode";
import { parseAtlasProgressReport, type ParsedAtlasProgressReport } from "./core/atlas-progress";
import { parsePoe1RouteKnowledgePack, progressionPlanCandidatesForBuildPair, progressionPlansForBuildPair, POE1_ROUTE_COVERAGE_DOMAINS, POE1_ROUTE_COVERAGE_DOMAIN_LABELS, type Poe1RouteCoverageScope } from "./core/poe1-route-pack";
import { routeCoverageRowsForDomain } from "./core/route-coverage";
import {
  countStashMatches,
  createStashSnapshotTemplate,
  MAX_LOCAL_STASH_SNAPSHOT_BYTES,
  parseLocalStashSnapshot,
  type ParsedLocalStashSnapshot,
} from "./core/stash-snapshot";
import { AccountSyncStrip } from "./components/AccountSyncStrip";
import { AtlasTreesPage } from "./components/AtlasTreesPage";
import { ExplanationPanel } from "./components/ExplanationPanel";
import { RouteExamplePreview } from "./components/RouteExamplePreview";
import { EVIDENCE_COMPLETENESS_LABEL, RouteDiagnosisSummary, ROUTE_DIAGNOSIS_STATUS_LABELS } from "./components/RouteDiagnosisSummary";
import { EquipmentModifierLineDiff } from "./components/EquipmentModifierLineDiff";
import { RouteQuantitativeEvidence } from "./components/RouteQuantitativeEvidence";
import { BuildGoalReview } from "./components/BuildGoalReview";
import { ProgressionPlanSelection } from "./components/ProgressionPlanSelection";
import { ReadinessProfilePanel } from "./components/ReadinessProfilePanel";
import { ReadinessActivityTargetSelector } from "./components/ReadinessActivityTargetSelector";
import { BuildMechanicsPanel } from "./components/BuildMechanicsPanel";
import { ROUTE_EVIDENCE_SOURCE_LABELS, ROUTE_STATUS_EXPLANATIONS, ROUTE_STATUS_LABELS, ROUTE_STEP_LABELS } from "./components/route-labels";
import { SAMPLE_PROGRESSION_ROUTE } from "./core/sample-route";
import pohxRfChiefRoutePackData from "../data/packs/pohx-rf-chief-3.29.json";
import thySrsGuardianRoutePackData from "../data/packs/thy-srs-guardian-3.29.json";
import pathOfChoresLuminaryRoutePackData from "../data/packs/path-of-chores-luminary-3.29.json";
import babyExileAssassinRoutePackData from "../data/packs/baby-exile-pconc-assassin-3.29.json";
import pathOfEveningToxicRainRoutePackData from "../data/packs/path-of-evening-toxic-rain-3.29.json";
import smokieBoneshatterBerserkerRoutePackData from "../data/packs/smokie-boneshatter-berserker-3.29.json";
import poe1GemRoutesData from "../data/packs/poe1-gem-routes-3.29.json";
import { Modal } from "./components/Modal";
import { PriorityTable, type PriorityRow } from "./components/PriorityTable";
import { goalsForBuilds, SAMPLE_BUILD_SET } from "./demo-data";

type Page = "Builds" | "Progression route" | "Atlas trees" | "Loot filter" | "Account";
type DialogKind = "connect" | "league" | "character" | "build-review" | null;
type StoredLeague = { id: string; name: string };
type StoredRoutePlanChoice = { buildId: string; packId: string; contentVersion: string; planId: string };
type StoredRouteActivityTarget = { buildId: string; packId: string; contentVersion: string; planId: string; profileId: string };
type StoredCharacter = {
  id: string;
  leagueId: string;
  name: string;
  className?: string;
  level?: number;
  progressionStage: ProgressionStage;
  /** ID of the copied PoB manifest that supplies this local character's build facts. */
  sourceBuildId?: string;
};
type StoredBuild = {
  manifest: BuildManifest;
  leagueId?: string;
  characterId?: string;
};
type StoredGoal = { buildId: string; goal: ItemGoal };
type StoredPassiveSpecLevel = { buildId: string; specId: number; level: number };
type StoredModifierReferenceSnapshot = {
  dataset: Poe1ModifierReferenceDataset;
  importedAt: string;
  appliedTo?: {
    activeBuildId: string;
    targetBuildId: string;
    datasetId: string;
    patchVersion: string;
    confirmedAt: string;
  };
};
type StoredLeagueStash = ParsedLocalStashSnapshot & {
  leagueId: string;
  source: "manual";
  version: string;
  importedAt: string;
  sourceFile: string;
};
type StoredLeagueAtlasProgress = ParsedAtlasProgressReport & {
  leagueId: string;
  source: "manual_command";
  version: string;
  importedAt: string;
};
type PendingBuildImport = {
  manifest: BuildManifest;
  rawSourceKind: BuildManifest["source"]["kind"];
  reference?: string;
  warnings: readonly string[];
  calculationNotice?: string;
};
const GITHUB_ISSUES_URL = "https://github.com/botelhodylan/ssf-companion/issues";
const BUILT_IN_POHX_RF_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(pohxRfChiefRoutePackData));
const BUILT_IN_THY_SRS_GUARDIAN_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(thySrsGuardianRoutePackData));
const BUILT_IN_PATH_OF_CHORES_LUMINARY_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(pathOfChoresLuminaryRoutePackData));
const BUILT_IN_BABY_EXILE_ASSASSIN_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(babyExileAssassinRoutePackData));
const BUILT_IN_PATH_OF_EVENING_TOXIC_RAIN_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(pathOfEveningToxicRainRoutePackData));
const BUILT_IN_SMOKIE_BONESHATTER_BERSERKER_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(smokieBoneshatterBerserkerRoutePackData));
const BUILT_IN_POE1_GEM_ROUTE_PACK = parsePoe1RouteKnowledgePack(JSON.stringify(poe1GemRoutesData));

const STORAGE = {
  leagues: "ssf-companion:leagues:v1",
  characters: "ssf-companion:characters:v1",
  builds: "ssf-companion:builds:v1",
  goals: "ssf-companion:goals:v1",
  buildGoalPreferences: "ssf-companion:build-goal-preferences:v1",
  passiveSpecLevels: "ssf-companion:passive-spec-levels:v1",
  leagueId: "ssf-companion:selected-league:v1",
  characterId: "ssf-companion:selected-character:v1",
  contact: "ssf-companion:pobb-contact:v2",
  legacyContact: "ssf-companion:pobb-contact:v1",
  passiveTreeData: "ssf-companion:passive-tree-data:v1",
  stashSnapshots: "ssf-companion:league-stash-snapshots:v1",
  atlasProgress: "ssf-companion:league-atlas-progress:v1",
  routeProgressHistory: "ssf-companion:route-progress-history:v1",
  atlasTrees: "ssf-companion:atlas-trees:v1",
  atlasTreeData: "ssf-companion:atlas-tree-data:v1",
  routeKnowledgePack: "ssf-companion:route-knowledge-pack:v1",
  modifierReference: "ssf-companion:modifier-reference:v1",
  routePlanChoices: "ssf-companion:route-plan-choices:v1",
  routeActivityTargets: "ssf-companion:route-activity-targets:v1",
};

const ROLE_LABELS: readonly BuildRole[] = ["ACTIVE", "NEXT", "INTERESTED"];
const LOW_CONFIDENCE_DESCRIPTION = "Supporting evidence is incomplete or limited. Confidence describes evidence coverage, not a chance of success.";
const STAGE_OPTIONS: readonly { value: ProgressionStage; label: string }[] = [
  { value: "campaign", label: "Campaign" },
  { value: "early_mapping", label: "Early mapping" },
  { value: "atlas", label: "Atlas progression" },
  { value: "endgame", label: "Endgame" },
];
const PAGE_ICONS = {
  Builds: BookOpen,
  "Progression route": RouteIcon,
  "Atlas trees": Map,
  "Loot filter": ListFilter,
  Account: UserRound,
} satisfies Record<Page, typeof RouteIcon>;

const NAV_GROUPS: readonly { label: string; accessibleName: string; pages: readonly Page[] }[] = [
  { label: "PLAN", accessibleName: "Plan your route", pages: ["Progression route", "Builds", "Atlas trees"] },
  { label: "TOOLS", accessibleName: "Planning tools", pages: ["Loot filter"] },
  { label: "PROFILE", accessibleName: "Local profile", pages: ["Account"] },
];
const NAV_SHORTCUT_PAGES: readonly Page[] = ["Progression route", "Builds", "Atlas trees", "Loot filter", "Account"];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function useStoredValue<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initial));
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Keep the current session usable if storage is full. */ }
  }, [key, value]);
  return [value, setValue];
}

function parseStoredModifierReference(value: unknown): StoredModifierReferenceSnapshot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  try {
    const dataset = parsePoe1ModifierReferenceDataset(raw.dataset);
    if (typeof raw.importedAt !== "string" || !Number.isFinite(Date.parse(raw.importedAt))) return null;
    const applied = raw.appliedTo;
    if (!applied || typeof applied !== "object" || Array.isArray(applied)) {
      return { dataset, importedAt: raw.importedAt };
    }
    const appliedTo = applied as Record<string, unknown>;
    if ([appliedTo.activeBuildId, appliedTo.targetBuildId].some((field) => typeof field !== "string" || !field.trim())
      || appliedTo.datasetId !== dataset.id
      || appliedTo.patchVersion !== dataset.patchVersion
      || typeof appliedTo.confirmedAt !== "string"
      || !Number.isFinite(Date.parse(appliedTo.confirmedAt))) {
      return { dataset, importedAt: raw.importedAt };
    }
    return {
      dataset,
      importedAt: raw.importedAt,
      appliedTo: {
        activeBuildId: appliedTo.activeBuildId as string,
        targetBuildId: appliedTo.targetBuildId as string,
        datasetId: dataset.id,
        patchVersion: dataset.patchVersion,
        confirmedAt: appliedTo.confirmedAt,
      },
    };
  } catch {
    return null;
  }
}

function parseStoredRoutePlanChoices(value: unknown): StoredRoutePlanChoice[] {
  if (!Array.isArray(value)) return [];
  const choices = new globalThis.Map<string, StoredRoutePlanChoice>();
  for (const candidate of value.slice(-100)) {
    if (!candidate || typeof candidate !== "object") continue;
    const choice = candidate as Record<string, unknown>;
    if ([choice.buildId, choice.packId, choice.contentVersion, choice.planId].some((field) =>
      typeof field !== "string" || field.trim().length === 0 || field.length > 160,
    )) continue;
    const normalized = {
      buildId: (choice.buildId as string).trim(),
      packId: (choice.packId as string).trim(),
      contentVersion: (choice.contentVersion as string).trim(),
      planId: (choice.planId as string).trim(),
    };
    choices.set(JSON.stringify([normalized.buildId, normalized.packId, normalized.contentVersion]), normalized);
  }
  return [...choices.values()];
}

function parseStoredRouteActivityTargets(value: unknown): StoredRouteActivityTarget[] {
  if (!Array.isArray(value)) return [];
  const targets = new globalThis.Map<string, StoredRouteActivityTarget>();
  for (const candidate of value.slice(-100)) {
    if (!candidate || typeof candidate !== "object") continue;
    const target = candidate as Record<string, unknown>;
    if ([target.buildId, target.packId, target.contentVersion, target.planId, target.profileId].some((field) =>
      typeof field !== "string" || field.trim().length === 0 || field.length > 160,
    )) continue;
    const normalized = {
      buildId: (target.buildId as string).trim(),
      packId: (target.packId as string).trim(),
      contentVersion: (target.contentVersion as string).trim(),
      planId: (target.planId as string).trim(),
      profileId: (target.profileId as string).trim(),
    };
    targets.set(JSON.stringify([normalized.buildId, normalized.packId, normalized.contentVersion, normalized.planId]), normalized);
  }
  return [...targets.values()];
}

function formatStage(stage?: ProgressionStage): string {
  return STAGE_OPTIONS.find((option) => option.value === stage)?.label ?? "Unknown stage";
}

function sourceLabel(kind: BuildManifest["source"]["kind"]): string {
  if (kind === "pobb_in") return "pobb.in";
  if (kind === "maxroll") return "Maxroll PoB";
  if (kind === "pob_code") return "Path of Building";
  if (kind === "sample") return "Example data";
  return "Local import";
}

function equipmentItemLabel(item: Pick<EquippedItemFact, "uniqueName" | "itemName" | "baseType">): string {
  const name = item.uniqueName ?? item.itemName;
  if (name && item.baseType && name.trim().toLocaleLowerCase("en-US") !== item.baseType.trim().toLocaleLowerCase("en-US")) {
    return `${name} (${item.baseType})`;
  }
  return name ?? item.baseType ?? "Item details unavailable";
}

function EquipmentItemFacts({ facts }: { readonly facts: EquipmentItemDetailFacts }) {
  const summaryFacts = [
    facts.itemLevel !== undefined ? `ilvl ${facts.itemLevel}` : undefined,
    facts.quality !== undefined ? `${facts.quality}% quality` : undefined,
    facts.socketLayout ? `Sockets ${facts.socketLayout}` : undefined,
    ...(facts.itemProperties ?? []).slice(0, 3).map((property) => `${property.name}: ${property.value}`),
    (facts.itemProperties?.length ?? 0) > 3 ? `+${(facts.itemProperties?.length ?? 0) - 3} properties` : undefined,
    (facts.modifierLines?.length ?? 0) > 0 ? `${facts.modifierLines?.length} imported modifier-like lines` : undefined,
    facts.itemFlags?.length ? facts.itemFlags.join(", ") : undefined,
  ].filter((value): value is string => Boolean(value));
  const hasImportedLines = Boolean(facts.itemProperties?.length || facts.modifierLines?.length || facts.itemFlags?.length);
  if (!summaryFacts.length && !hasImportedLines && facts.detailTextComplete !== false) return null;

  return (
    <div className="build-item-fact-data">
      {summaryFacts.length ? <p>{summaryFacts.join(" · ")}</p> : null}
      {hasImportedLines || facts.detailTextComplete === false ? (
        <details className="build-item-source-details">
          <summary>Imported PoB item text</summary>
          {facts.itemProperties?.length ? (
            <div>
              <strong>Item property lines</strong>
              <ul>{facts.itemProperties.map((property, index) => <li key={`${property.name}-${index}`}>{property.name}: {property.value}</li>)}</ul>
            </div>
          ) : null}
          {facts.modifierLines?.length ? (
            <div>
              <strong>Other item lines</strong>
              <ul>{facts.modifierLines.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul>
            </div>
          ) : null}
          {facts.itemFlags?.length ? <p>Item flags: {facts.itemFlags.join(", ")}</p> : null}
          {facts.detailTextComplete === false ? <p>Some item text exceeded import limits and was clipped. The displayed facts are incomplete.</p> : null}
          <small>Lines stay source facts; a patch-confirmed comparison may show sourced tiers and roll ranges. A one-orb estimate is available only when the exact item state and complete local pool are supplied; this view does not rate item value.</small>
        </details>
      ) : null}
    </div>
  );
}

function extractProviderPayload(raw: string): string[] {
  const candidates = [raw.trim()];
  try {
    const decoded = JSON.parse(raw) as unknown;
    if (typeof decoded === "string") candidates.unshift(decoded);
    else if (decoded && typeof decoded === "object") {
      const record = decoded as Record<string, unknown>;
      for (const key of ["pobCode", "code", "buildCode", "data", "content"]) {
        if (typeof record[key] === "string") candidates.unshift(record[key] as string);
      }
    }
  } catch { /* Most supported endpoints return a raw PoB code. */ }
  return candidates;
}

function stageFromManifest(manifest: BuildManifest): ProgressionStage {
  return manifest.progressionStage;
}

export default function App() {
  const [page, setPage] = useState<Page>("Progression route");
  const [pageAnnouncement, setPageAnnouncement] = useState("");
  const [routeSelectionAnnouncement, setRouteSelectionAnnouncement] = useState("");
  const [routePlanAnnouncement, setRoutePlanAnnouncement] = useState("");
  const previousPageRef = useRef(page);
  const [leagues, setLeagues] = useStoredValue<StoredLeague[]>(STORAGE.leagues, []);
  const [characters, setCharacters] = useStoredValue<StoredCharacter[]>(STORAGE.characters, []);
  const [savedBuilds, setSavedBuilds] = useStoredValue<StoredBuild[]>(STORAGE.builds, []);
  const [savedGoals, setSavedGoals] = useStoredValue<StoredGoal[]>(STORAGE.goals, []);
  const [buildGoalPreferences, setBuildGoalPreferences] = useStoredValue<BuildGoalPreference[]>(STORAGE.buildGoalPreferences, []);
  const [savedPassiveSpecLevels, setSavedPassiveSpecLevels] = useStoredValue<StoredPassiveSpecLevel[]>(STORAGE.passiveSpecLevels, []);
  const [selectedLeagueId, setSelectedLeagueId] = useStoredValue<string>(STORAGE.leagueId, "");
  const [selectedCharacterId, setSelectedCharacterId] = useStoredValue<string>(STORAGE.characterId, "");
  const [pobbContact, setPobbContact] = useStoredValue<string>(
    STORAGE.contact,
    readStorage<string>(STORAGE.legacyContact, "").trim() || GITHUB_ISSUES_URL,
  );
  const [passiveTreeData, setPassiveTreeData] = useStoredValue<PassiveTreeDataset | null>(STORAGE.passiveTreeData, null);
  const [savedAtlasTrees, setSavedAtlasTrees] = useStoredValue<SavedAtlasTree[]>(STORAGE.atlasTrees, []);
  const [stashSnapshots, setStashSnapshots] = useStoredValue<StoredLeagueStash[]>(STORAGE.stashSnapshots, []);
  const [atlasProgressSnapshots, setAtlasProgressSnapshots] = useStoredValue<StoredLeagueAtlasProgress[]>(STORAGE.atlasProgress, []);
  const [routeProgressHistory, setRouteProgressHistory] = useStoredValue<LocalRouteProgressEvent[]>(STORAGE.routeProgressHistory, []);
  const [atlasTreeDataset, setAtlasTreeDataset] = useStoredValue<AtlasTreeDataset | null>(STORAGE.atlasTreeData, null);
  const [storedRouteKnowledgePack, setRouteKnowledgePack] = useStoredValue<unknown>(STORAGE.routeKnowledgePack, null);
  const [storedModifierReferenceValue, setStoredModifierReferenceValue] = useStoredValue<unknown>(STORAGE.modifierReference, null);
  const storedModifierReference = useMemo(() => parseStoredModifierReference(storedModifierReferenceValue), [storedModifierReferenceValue]);
  const [storedRoutePlanChoicesValue, setStoredRoutePlanChoices] = useStoredValue<unknown>(STORAGE.routePlanChoices, []);
  const storedRoutePlanChoices = useMemo(() => parseStoredRoutePlanChoices(storedRoutePlanChoicesValue), [storedRoutePlanChoicesValue]);
  const [storedRouteActivityTargetsValue, setStoredRouteActivityTargets] = useStoredValue<unknown>(STORAGE.routeActivityTargets, []);
  const storedRouteActivityTargets = useMemo(() => parseStoredRouteActivityTargets(storedRouteActivityTargetsValue), [storedRouteActivityTargetsValue]);
  const routeKnowledgePack = useMemo(() => {
    if (!storedRouteKnowledgePack) return null;
    try {
      return parsePoe1RouteKnowledgePack(JSON.stringify(storedRouteKnowledgePack));
    } catch {
      return null;
    }
  }, [storedRouteKnowledgePack]);
  const [sessionBuilds, setSessionBuilds] = useState<BuildManifest[]>([]);
  const [roleTab, setRoleTab] = useState<BuildRole>("ACTIVE");
  const [selectedBuildId, setSelectedBuildId] = useState("");
  const [buildDetailsOpen, setBuildDetailsOpen] = useState(false);
  const [progressionOverride, setProgressionOverride] = useState<ProgressionStage>("atlas");
  const [progressionStageConfirmed, setProgressionStageConfirmed] = useState(false);
  const [sessionCurrentLevelInput, setSessionCurrentLevelInput] = useState("");
  const [selectedRouteStepId, setSelectedRouteStepId] = useState("");
  const [passiveTreeVersionSelection, setPassiveTreeVersionSelection] = useState("");
  const [filterAudit, setFilterAudit] = useState<{ audit: FilterBladeAudit; planKey: string; sourceContent: string } | null>(null);
  const [filterAuditModalOpen, setFilterAuditModalOpen] = useState(false);
  const [filterAuditImporting, setFilterAuditImporting] = useState(false);
  const [filterPriorityCopy, setFilterPriorityCopy] = useState<FilterBladePriorityCopy | null>(null);
  const [filterPriorityCopySaving, setFilterPriorityCopySaving] = useState(false);
  const [filterBladeOptions, setFilterBladeOptions] = useState<FilterBladeCustomizerOptions | null>(null);
  const [filterBladeOptionsImporting, setFilterBladeOptionsImporting] = useState(false);
  const [filterBladeOptionsFetching, setFilterBladeOptionsFetching] = useState(false);
  const [stashImportMessage, setStashImportMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [atlasProgressInput, setAtlasProgressInput] = useState("");
  const [atlasProgressDraft, setAtlasProgressDraft] = useState<{ leagueId: string; report: ParsedAtlasProgressReport } | null>(null);
  const [atlasProgressMessage, setAtlasProgressMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [importInput, setImportInput] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<{ kind: "success" | "error" | "info"; text: string } | null>(null);
  const [pendingBuildImport, setPendingBuildImport] = useState<PendingBuildImport | null>(null);
  const [pendingBuildRole, setPendingBuildRole] = useState<BuildRole | null>(null);
  const [pendingPohxGuideReference, setPendingPohxGuideReference] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [leagueNameInput, setLeagueNameInput] = useState("");
  const [characterNameInput, setCharacterNameInput] = useState("");
  const [characterClassInput, setCharacterClassInput] = useState("Ranger");
  const [characterLevelInput, setCharacterLevelInput] = useState("1");
  const [characterStageInput, setCharacterStageInput] = useState<ProgressionStage>("campaign");
  const [characterPobDraft, setCharacterPobDraft] = useState<PobCharacterDraft | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [appVersion, setAppVersion] = useState("Source preview");
  const buildReviewReturnFocusRef = useRef<HTMLElement | null>(null);
  const buildImportInputRef = useRef<HTMLTextAreaElement>(null);
  const routePageScrollRef = useRef<HTMLDivElement>(null);
  const routePageHeadingRef = useRef<HTMLHeadingElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passiveTreeFileInputRef = useRef<HTMLInputElement>(null);
  const routeKnowledgePackFileInputRef = useRef<HTMLInputElement>(null);
  const modifierReferenceFileInputRef = useRef<HTMLInputElement>(null);
  const filterFileInputRef = useRef<HTMLInputElement>(null);
  const filterBladeOptionsInputRef = useRef<HTMLInputElement>(null);
  const stashSnapshotFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void window.ssfDesktop?.getAppVersion().then(setAppVersion).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (previousPageRef.current === page) return;
    previousPageRef.current = page;
    setPageAnnouncement(page + " page opened");
  }, [page]);

  useEffect(() => {
    function navigateByShortcut(event: KeyboardEvent) {
      const shortcutNumber = event.code.match(/^(?:Digit|Numpad)([1-5])$/)?.[1];
      if (!event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey || !shortcutNumber) return;
      const activeElement = document.activeElement;
      if (activeElement instanceof HTMLElement && (activeElement.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(activeElement.tagName))) return;
      if (activeElement instanceof Element && activeElement.closest('[role="dialog"]')) return;
      const nextPage = NAV_SHORTCUT_PAGES[Number(shortcutNumber) - 1];
      if (!nextPage) return;
      event.preventDefault();
      setPage(nextPage);
    }

    window.addEventListener("keydown", navigateByShortcut);
    return () => window.removeEventListener("keydown", navigateByShortcut);
  }, []);

  const selectedLeague = leagues.find((league) => league.id === selectedLeagueId);
  const leagueCharacters = characters.filter((character) => character.leagueId === selectedLeagueId);
  const selectedCharacter = leagueCharacters.find((character) => character.id === selectedCharacterId);
  const selectedLeagueStash = stashSnapshots.find((snapshot) => snapshot.leagueId === selectedLeagueId);
  const selectedLeagueAtlasProgress = atlasProgressSnapshots.find((snapshot) => snapshot.leagueId === selectedLeagueId);
  const sessionCurrentLevelText = sessionCurrentLevelInput.trim();
  const parsedSessionCurrentLevel = sessionCurrentLevelText ? Number(sessionCurrentLevelText) : undefined;
  const sessionCurrentLevelIsInvalid = sessionCurrentLevelText !== ""
    && !(typeof parsedSessionCurrentLevel === "number" && Number.isInteger(parsedSessionCurrentLevel)
      && parsedSessionCurrentLevel >= 1 && parsedSessionCurrentLevel <= 100);
  const sessionCurrentLevel = sessionCurrentLevelIsInvalid ? undefined : parsedSessionCurrentLevel;

  useEffect(() => {
    if (selectedCharacterId && !characters.some((character) => character.id === selectedCharacterId && character.leagueId === selectedLeagueId)) {
      setSelectedCharacterId("");
    }
  }, [characters, selectedCharacterId, selectedLeagueId, setSelectedCharacterId]);

  useEffect(() => {
    setSessionCurrentLevelInput("");
    if (!selectedCharacterId) {
      setProgressionOverride("atlas");
      setProgressionStageConfirmed(false);
    }
  }, [selectedLeagueId, selectedCharacterId]);
  const savedForCharacter = selectedCharacter
    ? savedBuilds.filter((record) => record.characterId === selectedCharacter.id && record.leagueId === selectedLeagueId)
    : [];
  const sessionAndSavedBuilds = [
    ...savedForCharacter.map((record) => record.manifest),
    ...sessionBuilds.filter((build) => !savedForCharacter.some((record) => record.manifest.id === build.id)),
  ];
  const sampleMode = shouldShowSampleBuilds({
    hasLeagues: leagues.length > 0,
    hasCharacters: characters.length > 0,
    hasSavedBuilds: savedBuilds.length > 0,
    hasSessionBuilds: sessionBuilds.length > 0,
  });
  const visibleBuilds = sampleMode ? [...SAMPLE_BUILD_SET] : sessionAndSavedBuilds;
  const currentRouteBuild = visibleBuilds.find((build) => build.role === "ACTIVE");
  const activePobBuild = visibleBuilds.find((build) => build.role === "ACTIVE" && isPobBuildSource(build.source.kind));
  const passiveTreeVersionOptions = [...new Set(visibleBuilds.flatMap((build) =>
    (build.passiveSpecs ?? []).flatMap((spec) => spec.treeVersion?.trim() ? [spec.treeVersion.trim()] : []),
  ))].sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
  const passiveTreeImportVersion = passiveTreeVersionOptions.includes(passiveTreeVersionSelection)
    ? passiveTreeVersionSelection
    : passiveTreeVersionOptions[0] ?? "";
  const roleBuilds = visibleBuilds.filter((build) => build.role === roleTab);
  const selectedBuild = roleBuilds.find((build) => build.id === selectedBuildId) ?? roleBuilds[0];
  const selectedBuildGoalReview = useMemo(() => selectedBuild
    ? reviewBuildGoals(
        selectedBuild,
        savedGoals.filter((entry) => entry.buildId === selectedBuild.id).map((entry) => entry.goal),
        buildGoalPreferences,
      )
    : [], [selectedBuild, savedGoals, buildGoalPreferences]);
  const selectedBuildWithGoalPreferences = useMemo(() => selectedBuild
    ? buildWithGoalPreferences(selectedBuild, selectedBuildGoalReview)
    : undefined, [selectedBuild, selectedBuildGoalReview]);
  const modifierReferenceIsConfirmed = Boolean(
    storedModifierReference?.dataset
    && currentRouteBuild
    && selectedBuildWithGoalPreferences
    && storedModifierReference.appliedTo?.activeBuildId === currentRouteBuild.id
    && storedModifierReference.appliedTo.targetBuildId === selectedBuildWithGoalPreferences.id
    && storedModifierReference.appliedTo.datasetId === storedModifierReference.dataset.id
    && storedModifierReference.appliedTo.patchVersion === storedModifierReference.dataset.patchVersion,
  );
  const routePlanCandidates = selectedBuild && routeKnowledgePack
    ? progressionPlanCandidatesForBuildPair(selectedBuild, currentRouteBuild, routeKnowledgePack)
    : [];
  const savedRoutePlanChoice = selectedBuild && routeKnowledgePack
    ? storedRoutePlanChoices.find((choice) =>
      choice.buildId === selectedBuild.id
      && choice.packId === routeKnowledgePack.id
      && choice.contentVersion === routeKnowledgePack.contentVersion
      && routePlanCandidates.some((plan) => plan.id === choice.planId),
    )
    : undefined;
  const selectedRoutePlanId = routePlanCandidates.length === 1
    ? routePlanCandidates[0]?.id
    : savedRoutePlanChoice?.planId;
  const activeRoutePlans = selectedBuild
    ? progressionPlansForBuildPair(selectedBuild, currentRouteBuild, routeKnowledgePack, selectedRoutePlanId)
    : [];
  const canLoadPohxRfRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_POHX_RF_ROUTE_PACK).length);
  const canLoadThySrsGuardianRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_THY_SRS_GUARDIAN_ROUTE_PACK).length);
  const canLoadPathOfChoresLuminaryRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_PATH_OF_CHORES_LUMINARY_ROUTE_PACK).length);
  const canLoadBabyExileAssassinRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_BABY_EXILE_ASSASSIN_ROUTE_PACK).length);
  const canLoadPathOfEveningToxicRainRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_PATH_OF_EVENING_TOXIC_RAIN_ROUTE_PACK).length);
  const canLoadSmokieBoneshatterRoute = Boolean(selectedBuild && progressionPlansForBuildPair(selectedBuild, currentRouteBuild, BUILT_IN_SMOKIE_BONESHATTER_BERSERKER_ROUTE_PACK).length);
  const matchingBuiltInGuideLabel = canLoadSmokieBoneshatterRoute
    ? "Smokie's Boneshatter Hydrosphere Berserker"
    : canLoadPathOfEveningToxicRainRoute
      ? "Path of Evening Toxic Rain"
    : canLoadBabyExileAssassinRoute
      ? "Baby Exile PConC Assassin"
      : canLoadPathOfChoresLuminaryRoute
        ? "Path of Chores Luminary"
        : canLoadPohxRfRoute
          ? "Pohx Righteous Fire"
          : canLoadThySrsGuardianRoute
            ? "Thy's SRS Guardian"
            : undefined;
  const currentStage = selectedCharacter?.progressionStage ?? progressionOverride;
  const routeStage = selectedCharacter?.progressionStage
    ?? (sampleMode ? selectedBuild?.progressionStage : progressionStageConfirmed ? progressionOverride : undefined);

  const storedRouteActivityTarget = selectedBuild && routeKnowledgePack && selectedRoutePlanId
    ? storedRouteActivityTargets.find((target) =>
      target.buildId === selectedBuild.id
      && target.packId === routeKnowledgePack.id
      && target.contentVersion === routeKnowledgePack.contentVersion
      && target.planId === selectedRoutePlanId,
    )
    : undefined;

  const progressionRoute = useMemo(() => {
    if (!selectedBuildWithGoalPreferences) return undefined;
    const currentLevel = selectedCharacter?.level ?? sessionCurrentLevel;
    const source = selectedCharacter || progressionStageConfirmed || sessionCurrentLevel !== undefined
      ? "manual"
      : sampleMode
        ? "demo"
        : "unknown";
    const stage = routeStage ?? "unknown";
    const snapshotVersion = "local-" + (selectedCharacter?.id ?? (sampleMode ? "example" : "session")) + "-" + stage + "-level-" + (currentLevel ?? "unknown");
    return buildProgressionRoute({
      build: selectedBuildWithGoalPreferences,
      currentBuild: currentRouteBuild,
      stash: selectedLeagueStash,
      passiveTreeData,
      routeKnowledgePack,
      modifierReferenceDataset: storedModifierReference?.dataset,
      modifierReferencePatchVersion: modifierReferenceIsConfirmed ? storedModifierReference?.dataset.patchVersion : undefined,
      selectedProgressionPlanId: selectedRoutePlanId,
      passiveSpecLevels: savedPassiveSpecLevels
        .filter((assignment) => assignment.buildId === selectedBuild.id)
        .map(({ specId, level }) => ({ specId, level })),
      progression: {
        stage,
        source,
        version: snapshotVersion,
        ...(currentLevel !== undefined ? { characterLevel: currentLevel } : {}),
        ...(selectedLeagueAtlasProgress ? {
          atlasProgress: {
            version: selectedLeagueAtlasProgress.version,
            totalPoints: selectedLeagueAtlasProgress.totalPoints,
            allocatedPoints: selectedLeagueAtlasProgress.allocatedPoints,
          },
        } : {}),
      },
    });
  }, [selectedBuildWithGoalPreferences, visibleBuilds, currentRouteBuild, selectedCharacter, selectedLeagueStash, selectedLeagueAtlasProgress, progressionStageConfirmed, sampleMode, routeStage, sessionCurrentLevel, passiveTreeData, routeKnowledgePack, storedModifierReference, modifierReferenceIsConfirmed, selectedRoutePlanId, savedPassiveSpecLevels]);
  const selectedActivityProfileId = progressionRoute?.readinessProfiles.some((profile) => profile.id === storedRouteActivityTarget?.profileId)
    ? storedRouteActivityTarget?.profileId
    : undefined;
  const exampleProgressionRoute = SAMPLE_PROGRESSION_ROUTE;
  const visibleProgressionRoute = sampleMode ? undefined : progressionRoute;
  const routeDiagnosis = visibleProgressionRoute
    ? diagnoseProgressionRoute(visibleProgressionRoute, selectedBuildWithGoalPreferences?.itemGoals ?? [], selectedActivityProfileId)
    : undefined;
  const routeDiagnosisGuideEvidence = routeDiagnosis?.focusStep?.evidence.find((evidence) => evidence.source === "route_knowledge_pack");
  const routeDiagnosisPatchSeparator = routeDiagnosisGuideEvidence?.version.lastIndexOf("@");
  const routeDiagnosisDeclaredPatch = routeDiagnosisGuideEvidence && routeDiagnosisPatchSeparator !== undefined && routeDiagnosisPatchSeparator >= 0
    ? routeDiagnosisGuideEvidence.version.slice(routeDiagnosisPatchSeparator + 1)
    : undefined;
  const routeDiagnosisKey = routeDiagnosis
    ? [
      routeDiagnosis.status,
      routeDiagnosis.focusStep?.id ?? "no-focus-step",
      routeDiagnosis.focusStep?.confidence ?? "no-confidence",
      routeDiagnosisGuideEvidence?.title ?? "no-guide-title",
      routeDiagnosisGuideEvidence?.version ?? "no-guide-version",
      routeDiagnosis.reason,
      ...routeDiagnosis.missingRequirements.map((requirement) => `${requirement.key}:${requirement.description}`),
    ].join("|")
    : "";
  const routeDiagnosisEvidenceAnnouncement = routeDiagnosis?.focusStep
    ? ` Evidence completeness: ${EVIDENCE_COMPLETENESS_LABEL[routeDiagnosis.focusStep.confidence]}, based on source and supplied data.${routeDiagnosisGuideEvidence ? ` Guide source: ${routeDiagnosisGuideEvidence.title ?? "Loaded route pack"}.${routeDiagnosisDeclaredPatch ? ` Declared PoE patch ${routeDiagnosisDeclaredPatch}.` : ` Pack version ${routeDiagnosisGuideEvidence.version}.`}` : ""}`
    : "";
  const routeDiagnosisAnnouncementText = routeDiagnosis
    ? `Route diagnosis updated: ${ROUTE_DIAGNOSIS_STATUS_LABELS[routeDiagnosis.status]}. ${routeDiagnosis.focusStep ? `${routeDiagnosis.focusStep.title}. ` : ""}${routeDiagnosis.missingRequirements[0]?.description ?? routeDiagnosis.reason}${routeDiagnosisEvidenceAnnouncement}`
    : "";
  const [routeDiagnosisAnnouncement, setRouteDiagnosisAnnouncement] = useState("");
  const hasMountedRouteDiagnosisRef = useRef(false);
  const previousRouteDiagnosisKeyRef = useRef("");
  const selectedRouteStep = visibleProgressionRoute?.steps.find((step) => step.id === selectedRouteStepId)
    ?? visibleProgressionRoute?.steps[0];
  const selectedCraftMaterials = selectedRouteStep?.knowledgePlan?.materials;
  const craftOwnedAttemptBudget = selectedLeagueStash?.coverage === "complete"
    && selectedCraftMaterials?.length
    && selectedCraftMaterials.every((material) => material.ownedQuantity !== undefined)
    ? Math.min(...selectedCraftMaterials.map((material) => Math.floor((material.ownedQuantity ?? 0) / material.quantity)))
    : undefined;
  const quantitativeEvidenceSources = useMemo(() => {
    if (!selectedRouteStep?.knowledgePlan) return [];
    const referencedSourceIds = new Set([
      ...(selectedRouteStep.knowledgePlan.craftEstimate?.sourceIds ?? []),
      ...(selectedRouteStep.knowledgePlan.routeEstimate?.sourceIds ?? []),
      ...(selectedRouteStep.knowledgePlan.farmYieldSamples?.flatMap((sample) => sample.sourceIds) ?? []),
    ]);
    const sources = new globalThis.Map<string, { id: string; title: string; url: string }>();
    for (const evidence of selectedRouteStep.evidence) {
      const id = evidence.reference?.split("/").pop() ?? "";
      if (evidence.source === "route_knowledge_pack" && id && referencedSourceIds.has(id) && evidence.url) {
        sources.set(id, { id, title: evidence.title ?? "Route evidence source", url: evidence.url });
      }
    }
    return [...sources.values()];
  }, [selectedRouteStep]);
  const routeProgressBuildIsSaved = Boolean(selectedLeague && selectedCharacter && selectedBuild
    && savedBuilds.some((record) => record.manifest.id === selectedBuild.id
      && record.leagueId === selectedLeague.id
      && record.characterId === selectedCharacter.id));
  const routeProgressScope: RouteProgressScope | undefined = selectedLeague && selectedCharacter && selectedBuild && routeProgressBuildIsSaved && !sampleMode
    ? { leagueId: selectedLeague.id, characterId: selectedCharacter?.id ?? null, buildId: selectedBuild.id }
    : undefined;
  const scopedRouteProgressHistory = routeProgressScope
    ? routeProgressHistory.filter((event) => routeProgressScopeMatches(event, routeProgressScope))
    : [];
  const selectedStepProgressEvent = routeProgressScope && selectedRouteStep
    ? latestRouteProgressEvent(routeProgressHistory, routeProgressScope, selectedRouteStep.id)
    : undefined;
  const previousRouteSelectionRef = useRef<{ route: typeof visibleProgressionRoute; stepId: string }>({
    route: undefined,
    stepId: "",
  });

  useEffect(() => {
    if (hasMountedRouteDiagnosisRef.current && routeDiagnosisKey && routeDiagnosisKey !== previousRouteDiagnosisKeyRef.current) {
      setRouteDiagnosisAnnouncement(routeDiagnosisAnnouncementText);
    }
    hasMountedRouteDiagnosisRef.current = true;
    previousRouteDiagnosisKeyRef.current = routeDiagnosisKey;
  }, [routeDiagnosisAnnouncementText, routeDiagnosisKey]);

  useEffect(() => {
    const steps = visibleProgressionRoute?.steps ?? [];
    const currentSelection = steps.find((step) => step.id === selectedRouteStepId);
    const fallbackStep = steps[0];
    const previousSelection = previousRouteSelectionRef.current;
    const invalidatedSelection = previousSelection.route
      && visibleProgressionRoute
      && previousSelection.route !== visibleProgressionRoute
      && previousSelection.stepId
      && !steps.some((step) => step.id === previousSelection.stepId)
      ? fallbackStep
      : undefined;

    if (invalidatedSelection) {
      setSelectedRouteStepId(invalidatedSelection.id);
      setRouteSelectionAnnouncement(
        `The route changed. Step ${invalidatedSelection.order}, ${invalidatedSelection.title}, is now selected. ${ROUTE_STATUS_LABELS[invalidatedSelection.status]}.`,
      );
    }

    previousRouteSelectionRef.current = {
      route: visibleProgressionRoute,
      stepId: invalidatedSelection?.id ?? (currentSelection ? selectedRouteStepId : fallbackStep?.id ?? ""),
    };
  }, [visibleProgressionRoute, selectedRouteStepId]);

  const buildsForScoring = useMemo(() => visibleBuilds.map((build) => {
    const reviewedGoals = reviewBuildGoals(
      build,
      savedGoals.filter((entry) => entry.buildId === build.id).map((entry) => entry.goal),
      buildGoalPreferences,
    );
    return buildWithGoalPreferences(build, reviewedGoals);
  }), [visibleBuilds, savedGoals, buildGoalPreferences]);

  const candidates = useMemo(() => goalsForBuilds(buildsForScoring, sampleMode).map((candidate) => {
    if (!selectedLeagueStash) return candidate;
    const ownedCount = countStashMatches(selectedLeagueStash, {
      names: [candidate.name],
      ...(candidate.baseType ? { baseTypes: [candidate.baseType] } : {}),
      tags: candidate.tags,
    });
    return ownedCount === undefined || ownedCount === 0 ? candidate : { ...candidate, ownedCount };
  }), [buildsForScoring, sampleMode, selectedLeagueStash]);
  const ranked = useMemo(() => rankItemsByRelevance(candidates, buildsForScoring, { progressionStage: currentStage }), [candidates, buildsForScoring, currentStage]);
  const rows = useMemo<PriorityRow[]>(() => ranked.map((relevance) => {
    const candidate = candidates.find((item) => item.id === relevance.itemId) ?? {
      id: relevance.itemId,
      name: relevance.itemName,
    };
    const goal = buildsForScoring.flatMap((build) => build.itemGoals).find((itemGoal) =>
      itemGoal.match.itemNames?.some((name) => name.toLowerCase() === candidate.name.toLowerCase())
      || itemGoal.match.baseTypes?.some((base) => base.toLowerCase() === candidate.baseType?.toLowerCase())
      || itemGoal.match.anyTags?.some((tag) => candidate.tags?.includes(tag)),
    );
    const kindLabel = goal?.kind === "equip" ? "Build item" : goal?.kind === "upgrade" ? "Upgrade target" : goal?.kind === "progression" ? "Progression" : "Crafting target";
    return { candidate, relevance, kindLabel };
  }), [ranked, candidates, buildsForScoring]);
  const selectedRow = rows.find((row) => row.relevance.itemId === selectedItemId) ?? rows[0];
  const pinnedIds = new Set(savedGoals.filter((entry) => entry.buildId === selectedBuild?.id).map((entry) => entry.goal.id.replace(/^user-pin-/, "")));
  const filterAuditPlanKey = useMemo(() => JSON.stringify({
    stage: currentStage,
    builds: buildsForScoring.map((build) => ({ id: build.id, role: build.role, goals: build.itemGoals })),
    targets: rows.map((row) => ({ item: row.candidate.name, baseType: row.candidate.baseType ?? null })),
  }), [currentStage, buildsForScoring, rows]);
  const currentFilterAudit = filterAudit?.planKey === filterAuditPlanKey ? filterAudit.audit : undefined;
  const filterAuditWithCustomizer = useMemo(() => currentFilterAudit && filterBladeOptions
    ? attachFilterBladeCustomizerNames(currentFilterAudit, filterBladeOptions)
    : currentFilterAudit,
  [currentFilterAudit, filterBladeOptions]);

  useEffect(() => {
    setFilterAudit(null);
    setFilterAuditModalOpen(false);
    setFilterPriorityCopy(null);
  }, [filterAuditPlanKey]);

  useEffect(() => {
    if (rows.length && !rows.some((row) => row.relevance.itemId === selectedItemId)) setSelectedItemId(rows[0].relevance.itemId);
    if (!rows.length) setSelectedItemId("");
  }, [rows, selectedItemId]);

  function notify(message: string) {
    setToast(message);
  }

  function handleLeagueSelection(value: string) {
    setStashImportMessage(null);
    if (value === "__create") {
      setLeagueNameInput("");
      setDialog("league");
      return;
    }
    setSessionCurrentLevelInput("");
    setProgressionOverride("atlas");
    setProgressionStageConfirmed(false);
    setSelectedLeagueId(value);
    setSelectedCharacterId("");
  }

  function handleCharacterSelection(value: string) {
    if (value === "__create") {
      openLocalCharacterDialog();
      return;
    }
    setSessionCurrentLevelInput("");
    if (!value) {
      setProgressionOverride("atlas");
      setProgressionStageConfirmed(false);
    }
    setSelectedCharacterId(value);
    const character = characters.find((item) => item.id === value);
    if (character) setProgressionOverride(character.progressionStage);
  }

  function openLocalCharacterDialog() {
    setCharacterNameInput("");
    setCharacterClassInput("Ranger");
    setCharacterLevelInput("1");
    setCharacterStageInput("campaign");
    setCharacterPobDraft(null);
    setDialog("character");
  }

  function openCharacterDialogFromActivePob() {
    if (!selectedLeague) {
      notify("Choose a league before importing a PoB as your current-character snapshot.");
      return;
    }
    if (!activePobBuild) {
      notify("Import a Path of Building, pobb.in, or Maxroll build and mark it ACTIVE first.");
      return;
    }
    try {
      const draft = createPobCharacterDraft(activePobBuild, selectedLeague.id);
      setCharacterPobDraft(draft);
      setCharacterNameInput(draft.name);
      setCharacterClassInput(draft.className);
      setCharacterLevelInput(draft.level === undefined ? "" : String(draft.level));
      setCharacterStageInput(draft.progressionStage);
      setDialog("character");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The ACTIVE PoB could not seed a character snapshot.");
    }
  }

  function createLeague(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = leagueNameInput.trim();
    if (!name) return;
    const duplicate = leagues.find((league) => league.name.toLowerCase() === name.toLowerCase());
    const league = duplicate ?? { id: `league-${crypto.randomUUID()}`, name };
    if (!duplicate) setLeagues((previous) => [...previous, league]);
    setSelectedLeagueId(league.id);
    setSelectedCharacterId("");
    setSessionCurrentLevelInput("");
    setProgressionOverride("atlas");
    setProgressionStageConfirmed(false);
    setStashImportMessage(null);
    setDialog(null);
  }

  function createCharacter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedLeagueId) return;
    const name = characterNameInput.trim();
    if (!name) return;
    const level = Number(characterLevelInput);
    if (!Number.isInteger(level) || level < 1 || level > 100) {
      notify("Enter a character level from 1 to 100.");
      return;
    }
    const linkedSource = characterPobDraft
      ? visibleBuilds.find((build) => build.id === characterPobDraft.sourceBuildId)
      : undefined;
    if (characterPobDraft && characterPobDraft.leagueId !== selectedLeagueId) {
      notify("The selected league changed while this form was open. Reopen the PoB import from the current league.");
      return;
    }
    if (characterPobDraft && (!linkedSource || linkedSource.role !== "ACTIVE" || !isPobBuildSource(linkedSource.source.kind))) {
      notify("The source PoB changed while this form was open. Import it again and retry.");
      return;
    }
    const characterId = `character-${crypto.randomUUID()}`;
    const linkedBuild = linkedSource
      ? { ...linkedSource, id: `build-${crypto.randomUUID()}`, role: "ACTIVE" as const }
      : undefined;
    const character: StoredCharacter = {
      id: characterId,
      leagueId: selectedLeagueId,
      name,
      className: characterClassInput.trim(),
      level,
      progressionStage: characterStageInput,
      ...(linkedBuild ? { sourceBuildId: linkedBuild.id } : {}),
    };
    setCharacters((previous) => [...previous, character]);
    if (linkedBuild && linkedSource) {
      setSavedBuilds((previous) => [...previous, { manifest: linkedBuild, leagueId: selectedLeagueId, characterId }]);
      setSavedGoals((previous) => [
        ...previous,
        ...previous.filter((entry) => entry.buildId === linkedSource.id).map((entry) => ({ ...entry, buildId: linkedBuild.id })),
      ]);
      setSessionBuilds((previous) => previous.filter((build) => build.id !== linkedSource.id));
      setSelectedBuildId(linkedBuild.id);
      setRoleTab("ACTIVE");
      setPage("Progression route");
      notify(`Created ${name} from the ACTIVE PoB as a local snapshot. Review its progression stage and imported gear before planning.`);
    } else {
      setPage("Progression route");
    }
    setSelectedCharacterId(character.id);
    setProgressionOverride(characterStageInput);
    setProgressionStageConfirmed(true);
    setSessionCurrentLevelInput("");
    setCharacterPobDraft(null);
    setDialog(null);
  }

  function stageChanged(value: ProgressionStage) {
    setProgressionOverride(value);
    setProgressionStageConfirmed(true);
    if (selectedCharacter) {
      setCharacters((previous) => previous.map((character) => character.id === selectedCharacter.id
        ? { ...character, progressionStage: value }
        : character));
    }
  }

  function buildLocation(): { leagueId?: string; characterId?: string } {
    return selectedCharacter ? { leagueId: selectedLeagueId, characterId: selectedCharacter.id } : {};
  }

  function acceptManifest(
    manifest: BuildManifest,
    rawSourceKind: BuildManifest["source"]["kind"],
    reference?: string,
    warnings: readonly string[] = [],
    calculationNotice?: string,
  ) {
    setPendingBuildImport({ manifest, rawSourceKind, reference, warnings, calculationNotice });
    setPendingBuildRole(null);
    setImportMessage({
      kind: "info",
      text: calculationNotice
        ? `Build parsed. ${calculationNotice} Review the import and choose one role before saving.`
        : "Build parsed. Review the import and choose one role before saving.",
    });
    setDialog("build-review");
  }

  function cancelBuildReview() {
    setImportMessage({ kind: "info", text: "Import not saved. Your input remains available so you can review it again." });
    setPendingBuildImport(null);
    setPendingBuildRole(null);
    setDialog(null);
  }

  function confirmBuildReview() {
    if (!pendingBuildImport || !pendingBuildRole) return;
    const imported: BuildManifest = {
      ...pendingBuildImport.manifest,
      role: pendingBuildRole,
      source: {
        ...pendingBuildImport.manifest.source,
        kind: pendingBuildImport.rawSourceKind,
        ...(pendingBuildImport.reference ? { reference: pendingBuildImport.reference } : {}),
      },
    };
    const location = buildLocation();
    if (location.characterId) {
      setSavedBuilds((previous) => {
        const filtered = previous.filter((record) => record.manifest.id !== imported.id);
        return [...filtered, { manifest: imported, ...location }];
      });
      setSessionBuilds((previous) => previous.filter((build) => build.id !== imported.id));
      setImportMessage({ kind: pendingBuildImport.warnings.length ? "info" : "success", text: `Imported ${imported.name} and saved it under ${selectedLeague?.name} → ${selectedCharacter?.name}.${pendingBuildImport.warnings.length ? ` ${pendingBuildImport.warnings.join(" ")}` : ""}` });
    } else {
      setSessionBuilds((previous) => [...previous.filter((build) => build.id !== imported.id), imported]);
      setImportMessage({ kind: pendingBuildImport.warnings.length ? "info" : "success", text: `Imported ${imported.name} for this session. Choose a league, then a character, to save it in your local profile.${pendingBuildImport.warnings.length ? ` ${pendingBuildImport.warnings.join(" ")}` : ""}` });
    }
    setSelectedBuildId(imported.id);
    setBuildDetailsOpen(true);
    setRoleTab(pendingBuildRole);
    setProgressionOverride(stageFromManifest(imported));
    setSelectedItemId("");
    setImportInput("");
    setPendingBuildImport(null);
    setPendingBuildRole(null);
    buildReviewReturnFocusRef.current = routePageHeadingRef.current;
    setDialog(null);
    setPage("Progression route");
    requestAnimationFrame(() => {
      if (routePageScrollRef.current) routePageScrollRef.current.scrollTop = 0;
      window.scrollTo(0, 0);
    });
    notify(location.characterId
      ? `Saved ${imported.name} as ${pendingBuildRole} under ${selectedLeague?.name} → ${selectedCharacter?.name}.`
      : `Saved ${imported.name} as ${pendingBuildRole} for this session.`);
  }

  async function importBuild(rawInput: string) {
    const input = rawInput.trim();
    if (!input) {
      setImportMessage({ kind: "error", text: "Paste a PoB code, PoB XML, pobb.in link, Maxroll share, or Pohx Righteous Fire guide URL first." });
      return;
    }
    if (input.length > 1_500_000) {
      setImportMessage({ kind: "error", text: "That import is too large. Choose a local PoB file or paste a smaller export." });
      return;
    }
    buildReviewReturnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setImporting(true);
    setImportMessage({ kind: "info", text: "Reading the build locally…" });
    try {
      let result = await normalizeBuildInput(input);
      let calculationInput = input;
      let providerKind: BuildManifest["source"]["kind"] = "pob_code";
      let reference: string | undefined;
      let warnings: readonly string[] = [];
      if (result.fetchPlan) {
        if (!window.ssfDesktop) throw new Error("Public-link fetching is available in the installed desktop app. Paste a PoB code for this preview.");
        const remote = await window.ssfDesktop.fetchBuildUrl(input, pobbContact);
        reference = input;
        providerKind = remote.kind === "pobb.in" ? "pobb_in" : "maxroll";
        let nextResult;
        let lastMessage = "The provider response did not contain a readable PoB payload.";
        for (const candidate of extractProviderPayload(remote.raw)) {
          nextResult = await normalizeBuildInput(candidate);
          if (nextResult.manifest) {
            calculationInput = candidate;
            break;
          }
          lastMessage = nextResult.message;
        }
        if (!nextResult?.manifest) throw new Error(lastMessage);
        result = nextResult;
      }
      if (!result.manifest) {
        if (result.source === "pohx_guide_url" && result.reference) {
          setPendingPohxGuideReference(result.reference);
          setImportMessage({ kind: "info", text: "Pohx guide selected. Copy the PoB code or download a PoB file for the variant you want; the next successful import will keep this guide URL as its reference." });
          return;
        }
        setImportMessage({ kind: result.status === "partial" ? "info" : "error", text: `${result.message} ${result.limitations[0] ?? ""}`.trim() });
        return;
      }
      let manifest = result.manifest;
      let calculationNotice: string | undefined;
      let calculationUnavailableReason: PobCalculationUnavailableReason | undefined;
      if (window.ssfDesktop?.calculatePobBuild) {
        setImportMessage({ kind: "info", text: "Build facts are ready. Calculating the saved PoB setup locally…" });
        try {
          const calculation = await window.ssfDesktop.calculatePobBuild(calculationInput);
          if (calculation.status === "ready") {
            manifest = { ...manifest, calculationSnapshot: calculation.snapshot };
          } else {
            calculationUnavailableReason = calculation.reason;
            calculationNotice = describePobCalculationUnavailable(calculation.reason);
          }
        } catch {
          calculationUnavailableReason = "engine_failed";
          calculationNotice = describePobCalculationUnavailable(calculationUnavailableReason);
        }
      }
      if (calculationUnavailableReason) manifest = { ...manifest, calculationUnavailableReason };
      warnings = manifest.parseWarnings ?? [];
      if (!reference) reference = result.reference;
      if (!reference && pendingPohxGuideReference) reference = pendingPohxGuideReference;
      acceptManifest(manifest, providerKind, reference, warnings, calculationNotice);
      if (reference === pendingPohxGuideReference) setPendingPohxGuideReference(null);
    } catch (error) {
      setImportMessage({ kind: "error", text: error instanceof Error ? error.message : "The build could not be imported." });
    } finally {
      setImporting(false);
    }
  }

  async function openBuildFile() {
    if (window.ssfDesktop) {
      try {
        const file = await window.ssfDesktop.openBuildFile();
        if (file) await importBuild(file.content);
      } catch (error) {
        setImportMessage({ kind: "error", text: error instanceof Error ? error.message : "The file could not be opened." });
      }
      return;
    }
    fileInputRef.current?.click();
  }

  async function browserFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setImportMessage({ kind: "error", text: "That file is too large to import safely." });
      event.target.value = "";
      return;
    }
    await importBuild(await file.text());
    event.target.value = "";
  }

  function importPassiveTreeFile(file: { name: string; content: string }) {
    if (!passiveTreeImportVersion) {
      notify("Import a PoB build with a passive-tree version before loading tree data.");
      return;
    }
    const relevantNodeIds = [...new Set(visibleBuilds.flatMap((build) =>
      (build.passiveSpecs ?? [])
        .filter((spec) => spec.treeVersion?.trim() === passiveTreeImportVersion)
        .flatMap((spec) => spec.allocatedNodeIds),
    ))];
    if (!relevantNodeIds.length) {
      notify(`No saved build contains node IDs for tree ${passiveTreeImportVersion}.`);
      return;
    }
    try {
      const imported = parsePassiveTreeExport(file.content, passiveTreeImportVersion, file.name, relevantNodeIds);
      setPassiveTreeData(imported);
      notify(`Loaded ${Object.keys(imported.nodes).length} relevant tree nodes for ${imported.treeVersion}.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The passive-tree export could not be imported.");
    }
  }

  function saveAtlasTree(imported: AtlasTreeImport, name: string) {
    if (!selectedLeague) return;
    const importedAt = new Date().toISOString();
    const id = `atlas-${crypto.randomUUID()}`;
    setSavedAtlasTrees((previous) => {
      const existing = previous.find((tree) => tree.leagueId === selectedLeague.id && tree.sourceUrl === imported.sourceUrl);
      return [
        ...previous.filter((tree) => !(tree.leagueId === selectedLeague.id && tree.sourceUrl === imported.sourceUrl)),
        {
          ...imported,
          id: existing?.id ?? id,
          leagueId: selectedLeague.id,
          name,
          importedAt,
        },
      ];
    });
  }

  function removeAtlasTree(treeId: string) {
    setSavedAtlasTrees((previous) => previous.filter((tree) => tree.id !== treeId));
  }

  async function openPassiveTreeDataFile() {
    if (!passiveTreeImportVersion) {
      notify("Import a PoB build with a passive-tree version before loading tree data.");
      return;
    }
    if (window.ssfDesktop) {
      try {
        const file = await window.ssfDesktop.openPassiveTreeDataFile();
        if (file) importPassiveTreeFile(file);
      } catch (error) {
        notify(error instanceof Error ? error.message : "The passive-tree file could not be opened.");
      }
      return;
    }
    passiveTreeFileInputRef.current?.click();
  }

  async function browserPassiveTreeFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 12_000_000) {
      notify("That passive-tree export is too large to import safely.");
      event.target.value = "";
      return;
    }
    importPassiveTreeFile({ name: file.name, content: await file.text() });
    event.target.value = "";
  }

  async function browserRouteKnowledgePackChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      notify("That route knowledge pack exceeds the 1.5 MB import limit.");
      event.target.value = "";
      return;
    }
    try {
      const pack = parsePoe1RouteKnowledgePack(await file.text());
      setRouteKnowledgePack(pack);
      notify("Route pack loaded. Review its sources before following a route.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The route knowledge pack could not be imported.");
    }
    event.target.value = "";
  }

  function persistModifierReferenceSnapshot(snapshot: StoredModifierReferenceSnapshot | null): boolean {
    try {
      if (snapshot) localStorage.setItem(STORAGE.modifierReference, JSON.stringify(snapshot));
      else localStorage.removeItem(STORAGE.modifierReference);
      setStoredModifierReferenceValue(snapshot);
      return true;
    } catch {
      return false;
    }
  }

  async function browserModifierReferenceChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      notify("That modifier reference exceeds the 1 MB local import limit. Import a focused patch snapshot instead.");
      event.target.value = "";
      return;
    }
    try {
      const dataset = parsePoe1ModifierReferenceDataset(JSON.parse(await file.text()));
      const saved = persistModifierReferenceSnapshot({ dataset, importedAt: new Date().toISOString() });
      if (!saved) throw new Error("The snapshot could not be saved to local app storage. Clear other app data or import a smaller file and try again.");
      notify(`Loaded ${dataset.modifiers.length} modifier records for PoE ${dataset.patchVersion}. Confirm the patch for each compared build pair before using matches.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The modifier reference could not be imported.");
    }
    event.target.value = "";
  }

  function confirmModifierReferenceForBuildPair() {
    const dataset = storedModifierReference?.dataset;
    if (!dataset || !currentRouteBuild || !selectedBuildWithGoalPreferences || currentRouteBuild.id === selectedBuildWithGoalPreferences.id) {
      notify("Select a separate ACTIVE build and target build before confirming the modifier reference.");
      return;
    }
    const saved = persistModifierReferenceSnapshot({
      dataset,
      importedAt: storedModifierReference.importedAt,
      appliedTo: {
        activeBuildId: currentRouteBuild.id,
        targetBuildId: selectedBuildWithGoalPreferences.id,
        datasetId: dataset.id,
        patchVersion: dataset.patchVersion,
        confirmedAt: new Date().toISOString(),
      },
    });
    if (!saved) {
      notify("The patch confirmation could not be saved to local app storage. Clear other app data and try again.");
      return;
    }
    notify(`Confirmed PoE ${dataset.patchVersion} for ${currentRouteBuild.name} and ${selectedBuildWithGoalPreferences.name}.`);
  }

  function loadBuiltInPohxRfRoutePack() {
    if (!canLoadPohxRfRoute) {
      notify("Import a Marauder · Chieftain build with Righteous Fire as its main skill to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_POHX_RF_ROUTE_PACK);
    notify("Pohx 3.29 RF guide pack loaded (partial).");
  }

  function loadBuiltInThySrsGuardianRoutePack() {
    if (!canLoadThySrsGuardianRoute) {
      notify("Import a Templar · Guardian build with Summon Raging Spirit as its main skill to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_THY_SRS_GUARDIAN_ROUTE_PACK);
    notify("Thy's 3.29 SRS Guardian guide checkpoints and activity profiles loaded.");
  }

  function loadBuiltInPathOfChoresLuminaryRoutePack() {
    if (!canLoadPathOfChoresLuminaryRoute) {
      notify("Import a Scion · Luminary build with Flame Link in its active skill set to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_PATH_OF_CHORES_LUMINARY_ROUTE_PACK);
    notify("Path of Chores 3.29 Luminary guide data loaded (partial).");
  }

  function loadBuiltInBabyExileAssassinRoutePack() {
    if (!canLoadBabyExileAssassinRoute) {
      notify("Import a Shadow · Assassin build using Poisonous Concoction of Bouncing to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_BABY_EXILE_ASSASSIN_ROUTE_PACK);
    notify("Baby Exile's 3.29 Assassin transition and Atlas guide data loaded (partial).");
  }

  function loadBuiltInPathOfEveningToxicRainRoutePack() {
    if (!canLoadPathOfEveningToxicRainRoute) {
      notify("Import a Ranger · Pathfinder build with Toxic Rain as its main skill to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_PATH_OF_EVENING_TOXIC_RAIN_ROUTE_PACK);
    notify("Path of Evening's 3.29 Toxic Rain mapping references loaded (partial).");
  }

  function loadBuiltInSmokieBoneshatterRoutePack() {
    if (!canLoadSmokieBoneshatterRoute) {
      notify("Import a Marauder · Berserker build with Boneshatter of Complex Trauma and Hydrosphere to use this route.");
      return;
    }
    setRouteKnowledgePack(BUILT_IN_SMOKIE_BONESHATTER_BERSERKER_ROUTE_PACK);
    notify("Smokie's 3.29 Boneshatter transition, farm, and Trauma references loaded (partial).");
  }

  function loadBuiltInPoe1GemRoutePack() {
    setRouteKnowledgePack(BUILT_IN_POE1_GEM_ROUTE_PACK);
    notify("Loaded the partial PoE 1 gem acquisition reference.");
  }

  function loadMatchingBuiltInGuidePack() {
    if (canLoadSmokieBoneshatterRoute) loadBuiltInSmokieBoneshatterRoutePack();
    else if (canLoadPathOfEveningToxicRainRoute) loadBuiltInPathOfEveningToxicRainRoutePack();
    else if (canLoadBabyExileAssassinRoute) loadBuiltInBabyExileAssassinRoutePack();
    else if (canLoadPathOfChoresLuminaryRoute) loadBuiltInPathOfChoresLuminaryRoutePack();
    else if (canLoadPohxRfRoute) loadBuiltInPohxRfRoutePack();
    else if (canLoadThySrsGuardianRoute) loadBuiltInThySrsGuardianRoutePack();
    else routeKnowledgePackFileInputRef.current?.click();
  }

  async function browserStashSnapshotChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const league = selectedLeague;
    try {
      if (!league) throw new Error("Select a league before importing its stash snapshot.");
      if (file.size > MAX_LOCAL_STASH_SNAPSHOT_BYTES) {
        throw new Error("That stash snapshot exceeds the 1.5 MB import limit.");
      }
      const parsed = parseLocalStashSnapshot(await file.text(), league.name);
      const snapshot: StoredLeagueStash = {
        ...parsed,
        leagueId: league.id,
        source: "manual",
        version: "local-stash-" + crypto.randomUUID(),
        importedAt: new Date().toISOString(),
        sourceFile: file.name,
      };
      setStashSnapshots((previous) => [
        ...previous.filter((existing) => existing.leagueId !== league.id),
        snapshot,
      ]);
      setStashImportMessage({
        kind: "success",
        text: "Imported " + snapshot.items.length + " item " + (snapshot.items.length === 1 ? "type" : "types") +
          " into " + league.name + " as a player-provided " + snapshot.coverage + " snapshot.",
      });
    } catch (error) {
      setStashImportMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "The stash snapshot could not be imported.",
      });
    } finally {
      event.target.value = "";
    }
  }

  async function downloadStashSnapshotTemplate() {
    if (!selectedLeague) {
      notify("Select a league before creating its stash snapshot template.");
      return;
    }
    const content = createStashSnapshotTemplate(selectedLeague.name);
    if (window.ssfDesktop) {
      try {
        const result = await window.ssfDesktop.saveExport("ssf-stash-snapshot-template", content, "json");
        if (result.saved) notify("League stash JSON template saved.");
      } catch (error) {
        notify(error instanceof Error ? error.message : "The stash template could not be saved.");
      }
      return;
    }
    const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ssf-stash-snapshot-template.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function clearLeagueStashSnapshot() {
    if (!selectedLeague) return;
    setStashSnapshots((previous) => previous.filter((snapshot) => snapshot.leagueId !== selectedLeague.id));
    setStashImportMessage({ kind: "success", text: "Removed the local stash snapshot for " + selectedLeague.name + "." });
  }

  function previewAtlasProgressReport() {
    setAtlasProgressMessage(null);
    try {
      if (!selectedLeague) throw new Error("Select a league before importing its Atlas progress report.");
      const report = parseAtlasProgressReport(atlasProgressInput);
      setAtlasProgressDraft({ leagueId: selectedLeague.id, report });
      setAtlasProgressMessage({
        kind: "success",
        text: `Preview ready: ${report.totalPoints} Atlas points earned, ${report.allocatedPoints} allocated, and ${report.sources.length} source counts recognized.`,
      });
    } catch (error) {
      setAtlasProgressDraft(null);
      setAtlasProgressMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "The Atlas progress report could not be read.",
      });
    }
  }

  function saveAtlasProgressReport() {
    if (!selectedLeague || !atlasProgressDraft || atlasProgressDraft.leagueId !== selectedLeague.id) {
      setAtlasProgressMessage({ kind: "error", text: "Preview a report again for the currently selected league." });
      return;
    }
    const snapshot: StoredLeagueAtlasProgress = {
      ...atlasProgressDraft.report,
      leagueId: selectedLeague.id,
      source: "manual_command",
      version: `manual-atlas-progress-${crypto.randomUUID()}`,
      importedAt: new Date().toISOString(),
    };
    setAtlasProgressSnapshots((previous) => [
      ...previous.filter((existing) => existing.leagueId !== selectedLeague.id),
      snapshot,
    ]);
    setAtlasProgressInput("");
    setAtlasProgressDraft(null);
    setAtlasProgressMessage({ kind: "success", text: `Saved the /atlaspassives summary for ${selectedLeague.name}. The pasted report text was discarded.` });
  }

  function clearLeagueAtlasProgress() {
    if (!selectedLeague) return;
    setAtlasProgressSnapshots((previous) => previous.filter((snapshot) => snapshot.leagueId !== selectedLeague.id));
    setAtlasProgressMessage({ kind: "success", text: `Removed the Atlas progress report for ${selectedLeague.name}.` });
  }

  function acceptFilterFile(file: { name: string; content: string }) {
    try {
      const audit = auditFilterBladeFile(file.content, file.name, rows.map((row) => ({
        item: row.candidate.name,
        baseType: row.candidate.baseType,
      })));
      setFilterAudit({ audit, planKey: filterAuditPlanKey, sourceContent: file.content });
      setFilterAuditModalOpen(true);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The filter file could not be audited.");
    }
  }

  function closeFilterAudit() {
    setFilterAuditModalOpen(false);
    setFilterAudit(null);
  }

  function acceptFilterBladeOptionsFile(file: { name: string; content: string }) {
    try {
      const options = parseFilterBladeCustomizerOptions(file.content, file.name);
      setFilterBladeOptions(options);
      setToast(`Indexed ${options.indexedRuleCount.toLocaleString()} FilterBlade Customizer rule labels.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The FilterBlade options file could not be read.");
    }
  }

  async function openFilterBladeOptions() {
    if (window.ssfDesktop) {
      setFilterBladeOptionsImporting(true);
      try {
        const file = await window.ssfDesktop.openFilterBladeOptionsFile();
        if (file) acceptFilterBladeOptionsFile(file);
      } catch (error) {
        notify(error instanceof Error ? error.message : "The FilterBlade options file could not be opened.");
      } finally {
        setFilterBladeOptionsImporting(false);
      }
      return;
    }
    filterBladeOptionsInputRef.current?.click();
  }

  async function loadPublicFilterBladeOptions() {
    setFilterBladeOptionsFetching(true);
    try {
      const file = await fetchPublicFilterBladeOptions();
      acceptFilterBladeOptionsFile(file);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The current public FilterBlade options file could not be loaded.");
    } finally {
      setFilterBladeOptionsFetching(false);
    }
  }

  async function browserFilterBladeOptionsFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      notify("That FilterBlade options file is too large to index safely.");
      event.target.value = "";
      return;
    }
    acceptFilterBladeOptionsFile({ name: file.name, content: await file.text() });
    event.target.value = "";
  }

  async function openFilterAudit() {
    if (!rows.length) {
      notify("Import or select a build before auditing a FilterBlade export.");
      return;
    }
    if (window.ssfDesktop) {
      setFilterAuditImporting(true);
      try {
        const file = await window.ssfDesktop.openFilterFile();
        if (file) acceptFilterFile(file);
      } catch (error) {
        notify(error instanceof Error ? error.message : "The filter file could not be opened.");
      } finally {
        setFilterAuditImporting(false);
      }
      return;
    }
    filterFileInputRef.current?.click();
  }

  async function browserFilterFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 8_000_000) {
      notify("That filter file is too large to audit safely.");
      event.target.value = "";
      return;
    }
    acceptFilterFile({ name: file.name, content: await file.text() });
    event.target.value = "";
  }

  function previewFilterPriorityCopy() {
    if (!filterAudit || filterAudit.planKey !== filterAuditPlanKey || !filterAuditWithCustomizer) {
      notify("Audit the current FilterBlade export again before making a prioritized copy.");
      return;
    }
    try {
      const copy = createFilterBladePriorityCopy(
        filterAudit.sourceContent,
        filterAuditWithCustomizer,
        rows.map((row) => ({
          item: row.candidate.name,
          baseType: row.candidate.baseType,
          score: row.relevance.score,
          recommendation: row.relevance.recommendation,
        })),
      );
      setFilterPriorityCopy(copy);
      setFilterAudit(null);
      setFilterAuditModalOpen(false);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The prioritized filter copy could not be prepared.");
    }
  }

  async function saveFilterPriorityCopy() {
    if (!filterPriorityCopy?.content) return;
    setFilterPriorityCopySaving(true);
    try {
      if (window.ssfDesktop) {
        const result = await window.ssfDesktop.saveExport("ssf-companion-prioritized", filterPriorityCopy.content, "filter");
        if (result.saved) {
          notify("Saved a new prioritized filter copy. The selected source filter is unchanged.");
          setFilterPriorityCopy(null);
        }
        return;
      }
      const blob = new Blob([filterPriorityCopy.content], { type: "text/plain" });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = "ssf-companion-prioritized.filter";
      anchor.click();
      URL.revokeObjectURL(downloadUrl);
      notify("Downloaded a new prioritized filter copy. The selected source filter is unchanged.");
      setFilterPriorityCopy(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The prioritized filter copy could not be saved.");
    } finally {
      setFilterPriorityCopySaving(false);
    }
  }

  function pinAsGoal(row: PriorityRow) {
    if (!selectedBuild) {
      notify("Import a build before adding a goal.");
      return;
    }
    if (pinnedIds.has(row.relevance.itemId)) return;
    const candidate = row.candidate;
    const match = candidate.baseType
      ? { baseTypes: [candidate.baseType] }
      : candidate.tags?.length
        ? { anyTags: [...candidate.tags] }
        : { itemNames: [candidate.name] };
    const goal: ItemGoal = {
      id: `user-pin-${row.relevance.itemId}`,
      kind: "upgrade",
      priority: 4,
      match,
      why: "Pinned from the loot-priority review as a personal SSF goal.",
      progressionStage: currentStage,
    };
    setSavedGoals((previous) => [...previous.filter((entry) => entry.goal.id !== goal.id), { buildId: selectedBuild.id, goal }]);
    notify(`${candidate.name} added as a goal for ${selectedBuild.name}.`);
  }

  function updateSelectedBuildGoalPreference(
    goalId: string,
    patch: { readonly includeInRoute?: boolean; readonly priority?: BuildGoalPriority | null },
  ) {
    if (!selectedBuild) return;
    setBuildGoalPreferences((previous) => updateBuildGoalPreference(previous, selectedBuild.id, goalId, patch));
  }

  function saveCurrentBuildToCharacter() {
    if (!selectedCharacter || !selectedLeague) {
      notify("Choose a league first, then create or select a character to save this build.");
      return;
    }
    if (!selectedBuild || selectedBuild.source.kind === "sample") {
      notify("Import a build before saving it to a character.");
      return;
    }
    setSavedBuilds((previous) => {
      const filtered = previous.filter((record) => record.manifest.id !== selectedBuild.id);
      return [...filtered, { manifest: selectedBuild, leagueId: selectedLeague.id, characterId: selectedCharacter.id }];
    });
    setSessionBuilds((previous) => previous.filter((build) => build.id !== selectedBuild.id));
    notify(`Saved ${selectedBuild.name} under ${selectedLeague.name} → ${selectedCharacter.name}.`);
  }

  async function openTrustedLink(url: string) {
    if (window.ssfDesktop) {
      await window.ssfDesktop.openTrustedLink(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function exportContent(format: PriorityPlanFormat) {
    if (!selectedBuild && !buildsForScoring.length) {
      notify("Import a build before exporting a priority plan.");
      setExportMenuOpen(false);
      return;
    }
    const plan = buildPriorityPlan({
      league: selectedLeague?.name,
      character: selectedCharacter?.name,
      progressionStage: currentStage,
      builds: buildsForScoring,
      priorities: rows.map((row) => ({
        item: row.candidate.name,
        baseType: row.candidate.baseType,
        relevance: row.relevance,
      })),
    });
    const content = serializePriorityPlan(plan, format, filterAuditWithCustomizer);
    const isHandoff = format === "markdown";
    const name = isHandoff ? "ssf-filterblade-handoff" : "ssf-priority-plan";
    if (window.ssfDesktop) {
      void window.ssfDesktop.saveExport(name, content, format).then((result) => {
        if (result.saved) notify(isHandoff ? "FilterBlade handoff exported as Markdown." : `Priority plan exported as ${format.toUpperCase()}.`);
      }).catch((error: unknown) => notify(error instanceof Error ? error.message : "Export failed."));
    } else {
      const mimeType = format === "json" ? "application/json" : format === "csv" ? "text/csv" : "text/markdown";
      const blob = new Blob([content], { type: mimeType });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = `${name}.${format === "markdown" ? "md" : format}`;
      anchor.click();
      URL.revokeObjectURL(downloadUrl);
      notify(isHandoff ? "FilterBlade handoff exported as Markdown." : `Priority plan exported as ${format.toUpperCase()}.`);
    }
    setExportMenuOpen(false);
  }

  function exportProgressionRoute() {
    if (!progressionRoute) {
      notify("Import or choose a build before exporting a progression route.");
      return;
    }
    const content = JSON.stringify({
      product: "SSF Companion",
      league: selectedLeague?.name ?? null,
      character: selectedCharacter?.name ?? null,
      route: progressionRoute,
    }, null, 2);
    if (window.ssfDesktop) {
      void window.ssfDesktop.saveExport("ssf-progression-route", content, "json").then((result) => {
        if (result.saved) notify("Progression route exported as JSON.");
      }).catch((error: unknown) => notify(error instanceof Error ? error.message : "Route export failed."));
      return;
    }
    const blob = new Blob([content], { type: "application/json" });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = "ssf-progression-route.json";
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
    notify("Progression route exported as JSON.");
  }

  function toggleRouteStepProgress(step: NonNullable<typeof selectedRouteStep>) {
    if (!routeProgressScope || !selectedLeague || !selectedCharacter || !selectedBuild || sampleMode) {
      notify(!selectedLeague
        ? "Choose a league before saving route progress."
        : !selectedCharacter
          ? "Choose or create a local character to keep route progress across app launches."
          : "Save this build to the selected character before tracking its route progress.");
      return;
    }
    const result = recordRouteProgressAction(routeProgressHistory, {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      occurredAt: new Date().toISOString(),
      scope: routeProgressScope,
      leagueName: selectedLeague.name,
      ...(selectedCharacter ? { characterName: selectedCharacter.name } : {}),
      buildName: selectedBuild.name,
      game: "poe1",
      routeRulesVersion: progressionRoute?.rulesVersion ?? POE1_ROUTE_RULES_VERSION,
      step,
    });
    try {
      localStorage.setItem(STORAGE.routeProgressHistory, JSON.stringify(result.events));
    } catch {
      notify("Could not save this check-in to local storage. Free device storage and try again.");
      return;
    }
    setRouteProgressHistory(result.events);
    notify(result.action === "completed"
      ? `Recorded “${step.title}” as done on this device.`
      : `Reopened “${step.title}”; its earlier completion stays in history.`);
  }

  function formatProgressHistoryDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function renderContextControls() {
    return (
      <div className="context-controls">
        <div className="context-field">
          <label htmlFor="current-game-value">Current game</label>
          <output id="current-game-value" className="select-shell game-static">
            <span className="poe-mark" aria-hidden="true">1</span>
            <span>Path of Exile 1</span>
          </output>
        </div>
        <div className="context-field">
          <label htmlFor="league-select">League</label>
          <div className="select-shell">
            <select id="league-select" value={selectedLeagueId} onChange={(event) => handleLeagueSelection(event.target.value)}>
              <option value="">Choose a league</option>
              {leagues.map((league) => <option key={league.id} value={league.id}>{league.name}</option>)}
              <option value="__create">+ Add local league…</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
        <div className="context-field">
          <label htmlFor="character-select">Character</label>
          <div className={`select-shell ${!selectedLeagueId ? "is-disabled" : ""}`}>
            <select
              id="character-select"
              value={selectedCharacterId}
              onChange={(event) => handleCharacterSelection(event.target.value)}
              disabled={!selectedLeagueId}
              aria-describedby="character-hint"
            >
              <option value="">{selectedLeagueId ? "Choose a character" : "Select league"}</option>
              {leagueCharacters.map((character) => <option key={character.id} value={character.id}>{character.name}{character.level ? ` · Lv. ${character.level}` : ""}</option>)}
              {selectedLeagueId && <option value="__create">+ Add local character…</option>}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
          <span className="sr-only" id="character-hint">Select a league before choosing a character.</span>
        </div>
      </div>
    );
  }

  function renderBuildRoles() {
    return (
      <div className="build-role-row">
        <span className="role-label">Build</span>
        <div className="role-tabs" role="group" aria-label="Filter builds by role">
          {ROLE_LABELS.map((role) => {
            const count = visibleBuilds.filter((build) => build.role === role).length;
            return (
              <button
                type="button"
                key={role}
                aria-pressed={roleTab === role}
                className={roleTab === role ? "role-tab is-selected" : "role-tab"}
                onClick={() => {
                  setRoleTab(role);
                  const firstBuild = visibleBuilds.find((build) => build.role === role);
                  setSelectedBuildId(firstBuild?.id ?? "");
                }}
              >
                {role}<span className="role-count">{count || "—"}</span>
              </button>
            );
          })}
        </div>
        {selectedBuild && <span className="build-source-tag">{sourceLabel(selectedBuild.source.kind)}</span>}
      </div>
    );
  }

  function renderImportBar() {
    return (
      <section className="import-section" aria-label="Build and guide import">
        <div className="import-form-row">
          <label className="import-label" htmlFor="build-import">Build or guide link</label>
          <div className="import-control-group">
            <textarea
              ref={buildImportInputRef}
              id="build-import"
              value={importInput}
              onChange={(event) => setImportInput(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && importInput.trim()) void importBuild(importInput);
              }}
              placeholder="Paste a pobb.in link, PoB code, Maxroll share, or Pohx Righteous Fire guide URL"
              rows={1}
              aria-describedby="import-help"
              disabled={importing}
            />
            <button className="button button-primary import-button" type="button" onClick={() => void importBuild(importInput)} disabled={importing || !importInput.trim()}>
              {importing ? <span className="spinner" aria-hidden="true" /> : null}
              {importing ? "Importing…" : "Review import"}
            </button>
          </div>
        </div>
        <div className="import-secondary-row">
          <button className="text-link file-import-link" type="button" onClick={() => void openBuildFile()}>
            <FolderOpen size={14} /> Import Path of Building file
          </button>
          <span className="keyboard-hint" id="import-help">Ctrl + Enter to import pasted code</span>
          <input ref={fileInputRef} className="sr-only" type="file" accept=".pob,.xml,.txt,text/plain,application/xml" onChange={(event) => void browserFileChosen(event)} />
        </div>
        {pendingPohxGuideReference && <div className="import-message message-info" role="status">
          <span>Pohx source: <a href={pendingPohxGuideReference} target="_blank" rel="noreferrer">{pendingPohxGuideReference}</a></span>
          <button className="text-link" type="button" onClick={() => setPendingPohxGuideReference(null)}>Clear</button>
        </div>}
        {importMessage && <div className={`import-message message-${importMessage.kind}`} role={importMessage.kind === "error" ? "alert" : "status"}>{importMessage.text}</div>}
      </section>
    );
  }

  function renderPriorityWorkspace() {
    const skillSummary = selectedBuild?.skills;
    const equippedItems = selectedBuild?.equippedItems ?? [];
    const hasManifestDetails = Boolean(selectedBuild && (
      selectedBuild.skills || selectedBuild.equippedItems?.length ||
      selectedBuild.skillSets?.length || selectedBuild.equipmentSets?.length ||
      selectedBuild.passiveAllocationCount !== undefined || selectedBuild.parseWarnings?.length
    ));

    return (
      <div className="page-body priority-workspace">
        <div className="center-column">
          <header className="page-intro">
            <h1>Loot filter workspace</h1>
            <p>Your build, progression, and SSF goals shape what matters.</p>
          </header>

          {renderContextControls()}
          {renderBuildRoles()}

          {selectedBuild ? (
            <div className="build-summary-line">
              <div className="build-summary-title">
                <strong>{selectedBuild.name}</strong>
                {sampleMode && <span className="example-label">Example build</span>}
              </div>
              <span className="build-summary-meta">
                {[selectedBuild.ascendancy, selectedBuild.className, selectedBuild.level ? `Level ${selectedBuild.level}` : undefined].filter(Boolean).join(" · ") || "PoE 1 build"}
              </span>
              {!sampleMode && <button className="save-build-link" type="button" onClick={saveCurrentBuildToCharacter}><Check size={13} /> Save to character</button>}
            </div>
          ) : (
            <div className="build-empty-line">
              <span>{roleTab === "NEXT" ? "No NEXT build saved for this character yet." : roleTab === "INTERESTED" ? "No INTERESTED builds saved for this character yet." : "Import a build to begin this character's priority plan."}</span>
              <button className="text-link" type="button" onClick={() => document.getElementById("build-import")?.focus()}>Go to build import <ArrowRight size={13} /></button>
            </div>
          )}

          {hasManifestDetails && selectedBuild && (
            <section className="build-manifest-details" aria-label="Imported build details">
              <button className="build-details-toggle" type="button" aria-expanded={buildDetailsOpen} onClick={() => setBuildDetailsOpen((open) => !open)}>
                <span><FileCode2 size={14} /> Build manifest · {selectedBuild.confidence ?? "unrated"} confidence</span>
                <ChevronDown size={14} className={buildDetailsOpen ? "details-chevron is-open" : "details-chevron"} />
              </button>
              {buildDetailsOpen && (
                <div className="build-details-grid">
                  <div><span>Main skill</span><strong>{skillSummary?.mainSkillName ?? "Not detected"}</strong></div>
                  <div><span>Support gems</span><strong>{skillSummary?.supportGemNames.length ? skillSummary.supportGemNames.join(", ") : "Not detected"}</strong></div>
                  <div><span>Equipped items</span><strong>{equippedItems.length ? equippedItems.map((item) => `${item.slotName}: ${item.uniqueName ?? item.itemName ?? item.baseType ?? "Item"}`).join(" · ") : "Not detected"}</strong></div>
                  <div><span>Passive allocation</span><strong>{selectedBuild.passiveAllocationCount === undefined ? "Not detected" : `${selectedBuild.passiveAllocationCount} unique nodes`}</strong></div>
                  {selectedBuild.source.reference && <div className="build-details-full">
                    <span>Guide source</span>
                    <a href={selectedBuild.source.reference} target="_blank" rel="noreferrer">{selectedBuild.source.reference}</a>
                  </div>}
                  {selectedBuild.equipmentSets?.length ? (
                    <div className="build-details-full">
                      <span>Gear setups ({selectedBuild.equipmentSets.length})</span>
                      <ul className="build-loadout-list">
                        {selectedBuild.equipmentSets.map((set) => (
                          <li key={`gear-set-${set.id}`}>
                            <div className="build-set-heading">
                              <strong>{set.name ?? `Gear set ${set.id}`}</strong>
                              <span className={set.isActive ? "build-set-state is-active" : "build-set-state"}>{set.isActive ? "ACTIVE" : "ALTERNATIVE"}</span>
                              {set.useSecondWeaponSet && <small>Second weapon set</small>}
                            </div>
                            {set.equippedItems.length ? (
                              <ul className="build-equipment-items">
                                {set.equippedItems.map((item, index) => (
                                  <li key={`${set.id}-${item.slotName}-${item.itemId}-${index}`}>
                                    <strong>{item.slotName}: {equipmentItemLabel(item)}</strong>
                                    <EquipmentItemFacts facts={item} />
                                  </li>
                                ))}
                              </ul>
                            ) : <p>No equipped item slots found.</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {selectedBuild.skillSets?.length ? (
                    <div className="build-details-full">
                      <span>Skill setups ({selectedBuild.skillSets.length})</span>
                      <p className="build-set-caveat">The active PoB setup is marked below. Inactive setups are retained as imported; their main skill is not guessed.</p>
                      <ul className="build-loadout-list">
                        {selectedBuild.skillSets.map((set) => (
                          <li key={`skill-set-${set.id}`}>
                            <div className="build-set-heading">
                              <strong>{set.name ?? `Skill set ${set.id}`}</strong>
                              <span className={set.isActive ? "build-set-state is-active" : "build-set-state"}>{set.isActive ? "ACTIVE" : "ALTERNATIVE"}</span>
                            </div>
                            {set.groups.length ? (
                              <ul className="build-group-list">
                                {set.groups.map((group) => (
                                  <li key={`${set.id}-${group.index}`}>
                                    <span>
                                      {group.label ?? group.mainSkillName ?? `Group ${group.index}`}
                                      {group.isMainSkillGroup && <small className="build-main-group-tag">Main group</small>}
                                    </span>
                                    <p>{group.gems.map((gem) => gem.name).filter(Boolean).join(" · ") || "Gem names not recorded"}</p>
                                  </li>
                                ))}
                              </ul>
                            ) : <p>No skill groups found.</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {selectedBuild.parseWarnings?.map((warning) => <p className="build-parse-warning" key={warning}>{warning}</p>)}
                </div>
              )}
            </section>
          )}

          {renderImportBar()}

          <AccountSyncStrip
            connected={false}
            onConnect={() => setDialog("connect")}
            onUnavailableAction={() => setDialog("connect")}
          />

          <section className="priority-section" aria-label="Loot priorities">
            <div className="priority-heading">
              <div>
                <h2>Loot priorities</h2>
                <span>{rows.length} suggestions · based on {buildsForScoring.length} build{buildsForScoring.length === 1 ? "" : "s"}</span>
              </div>
              <div className="stage-field">
                <label htmlFor="stage-select">Progression</label>
                <div className="stage-select-shell">
                  <select id="stage-select" value={currentStage} onChange={(event) => stageChanged(event.target.value as ProgressionStage)}>
                    {STAGE_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                  </select>
                  <ChevronDown size={13} />
                </div>
              </div>
            </div>
            <PriorityTable
              rows={rows}
              selectedItemId={selectedRow?.relevance.itemId}
              onSelect={(row) => setSelectedItemId(row.relevance.itemId)}
              onPinGoal={pinAsGoal}
              pinnedIds={pinnedIds}
            />
          </section>
        </div>

        <ExplanationPanel relevance={selectedRow?.relevance} sampleMode={sampleMode} />

        <footer className="filter-handoff">
          <div className="handoff-copy">
            <h2>Bring priorities into FilterBlade</h2>
            <p>Review useful targets in FilterBlade, then export your filter with its existing style and strictness.</p>
          </div>
          <div className="handoff-actions">
            <button className="button button-outline filter-audit-trigger" type="button" onClick={() => void openFilterAudit()} disabled={filterAuditImporting}>
              <FolderOpen size={15} /> {filterAuditImporting ? "Opening filter…" : "Audit existing filter"}
            </button>
            <button className="text-link filterblade-link" type="button" onClick={() => void openTrustedLink("https://www.filterblade.xyz/?game=Poe1")}>
              Open FilterBlade <ExternalLink size={13} />
            </button>
            <input ref={filterFileInputRef} className="sr-only" type="file" accept=".filter,.txt,text/plain" onChange={(event) => void browserFilterFileChosen(event)} />
            <div className="export-group">
              <button className="button button-primary export-main" type="button" onClick={() => exportContent("markdown")}>
                <ArrowDownToLine size={16} /> Export FilterBlade guide
              </button>
              <button className="button button-primary export-menu-toggle" type="button" aria-label="Choose export format" aria-expanded={exportMenuOpen} onClick={() => setExportMenuOpen((open) => !open)}>
                <ChevronDown size={15} />
              </button>
              {exportMenuOpen && (
                <div className="export-menu" role="menu">
                  <button role="menuitem" type="button" onClick={() => exportContent("markdown")}>FilterBlade guide (Markdown)</button>
                  <button role="menuitem" type="button" onClick={() => exportContent("json")}>Priority data (JSON)</button>
                  <button role="menuitem" type="button" onClick={() => exportContent("csv")}>Priority table (CSV)</button>
                </div>
              )}
            </div>
          </div>
        </footer>
      </div>
    );
  }

  function selectRoutePlan(planId: string) {
    if (!selectedBuild || !routeKnowledgePack) return;
    const plan = routePlanCandidates.find((candidate) => candidate.id === planId);
    if (!plan) return;
    const choice: StoredRoutePlanChoice = {
      buildId: selectedBuild.id,
      packId: routeKnowledgePack.id,
      contentVersion: routeKnowledgePack.contentVersion,
      planId: plan.id,
    };
    setStoredRoutePlanChoices((current: unknown) => [
      ...parseStoredRoutePlanChoices(current).filter((saved) =>
        saved.buildId !== choice.buildId
        || saved.packId !== choice.packId
        || saved.contentVersion !== choice.contentVersion,
      ),
      choice,
    ].slice(-100));
    setRoutePlanAnnouncement(`${plan.name} selected. The route now uses only this path's checkpoints, coverage, and Atlas strategies.`);
  }

  function selectRouteActivityTarget(profileId: string) {
    if (!selectedBuild || !routeKnowledgePack || !selectedRoutePlanId) return;
    const profile = profileId ? progressionRoute?.readinessProfiles.find((candidate) => candidate.id === profileId) : undefined;
    if (profileId && !profile) return;
    const target: StoredRouteActivityTarget = {
      buildId: selectedBuild.id,
      packId: routeKnowledgePack.id,
      contentVersion: routeKnowledgePack.contentVersion,
      planId: selectedRoutePlanId,
      profileId,
    };
    setStoredRouteActivityTargets((current: unknown) => [
      ...parseStoredRouteActivityTargets(current).filter((saved) =>
        saved.buildId !== target.buildId
        || saved.packId !== target.packId
        || saved.contentVersion !== target.contentVersion
        || saved.planId !== target.planId,
      ),
      ...(profile ? [{ ...target, profileId: profile.id }] : []),
    ].slice(-100));
    setRouteSelectionAnnouncement(profile
      ? `${profile.title} selected as the activity target. The diagnosis now uses this profile's guide checks.`
      : "Activity target cleared. The diagnosis shows the general route focus.");
  }

  function renderProgressionRoutePage() {
    const route = sampleMode ? undefined : progressionRoute;
    const matchingRoutePlans = route ? activeRoutePlans : [];
    const routePackTotals = routeKnowledgePack?.progressionPlans.reduce((totals, plan) => ({
      checkpoints: totals.checkpoints + plan.checkpoints.length,
      coverage: totals.coverage + plan.coverage.length,
      atlasStrategies: totals.atlasStrategies + plan.atlasStrategies.length,
      readinessProfiles: totals.readinessProfiles + (plan.readinessProfiles?.length ?? 0),
    }), { checkpoints: 0, coverage: 0, atlasStrategies: 0, readinessProfiles: 0 });
    const coverageScopeLabel = (scope: Poe1RouteCoverageScope) =>
      typeof scope.fromLevel === "number"
        ? `Levels ${scope.fromLevel}–${scope.toLevel}`
        : (scope.stages ?? []).map((stage) => formatStage(stage)).join(" and ");
    const matchingCoverageRows = matchingRoutePlans.flatMap((plan) =>
      POE1_ROUTE_COVERAGE_DOMAINS.flatMap((domain) => routeCoverageRowsForDomain(plan.coverage, domain)),
    );
    const coveredScopeCount = matchingCoverageRows.filter((row) => row.covered).length;
    const uncoveredScopeCount = matchingCoverageRows.length - coveredScopeCount;
    const coverageSummary = !routeKnowledgePack
      ? "No guide pack loaded"
      : routePlanCandidates.length > 1 && matchingRoutePlans.length === 0
        ? "Choose a guide path"
        : matchingRoutePlans.length === 0
        ? "No exact build match"
        : uncoveredScopeCount > 0
          ? `Partial guide coverage · ${coveredScopeCount} supported scopes · ${uncoveredScopeCount} uncovered scopes`
          : `${coveredScopeCount} declared scopes covered`;
    const confirmedCount = route?.steps.filter((step) => step.status === "complete" || step.status === "already_aligned").length ?? 0;
    const dataGapCount = route?.steps.reduce((total, step) => total + step.requiredData.length, 0) ?? 0;
    const currentStageValue = routeStage ?? "";
    const sessionLevelLabel = sessionCurrentLevelIsInvalid
      ? "invalid level"
      : sessionCurrentLevel === undefined ? "level not set" : "level " + sessionCurrentLevel;
    const snapshotNoteBase = sampleMode
      ? "Example route. Import a PoB and set your current stage and level to plan your own build."
      : selectedCharacter
        ? "Start: " + formatStage(routeStage ?? selectedCharacter.progressionStage) + " · " +
          (selectedCharacter.level === undefined ? "level not set" : "level " + selectedCharacter.level) +
          ". Local profile saved on this device; live game state is not synced. " +
          (selectedLeagueStash
            ? "League stash: " + selectedLeagueStash.coverage + "."
            : "No league stash snapshot.")
        : "Start: " + (routeStage ? formatStage(routeStage) : "stage not set") + " · " + sessionLevelLabel +
          ". Imported build and start are session-only; entered stage/level are not game-verified. " +
          (sessionCurrentLevel === undefined
            ? sessionCurrentLevelIsInvalid
              ? "Enter a whole number from 1 to 100. "
              : "Enter level (1 = fresh). "
            : "") +
          (!routeStage ? "Choose stage. " : "") +
          (selectedLeagueStash
            ? " Stash snapshot: " + selectedLeagueStash.coverage + "."
            : "");
    const snapshotNote = snapshotNoteBase.trimEnd() + (selectedLeagueAtlasProgress
      ? ` Atlas progress: ${selectedLeagueAtlasProgress.totalPoints} points earned, ${selectedLeagueAtlasProgress.allocatedPoints} allocated.`
      : " Atlas: not loaded.");

    return (
      <div ref={routePageScrollRef} className={`secondary-page route-page${route ? "" : " is-first-run"}`}>
        <header className="page-intro">
          <div className="route-title-row">
            <div>
              <h1 ref={routePageHeadingRef} tabIndex={-1}>{route ? "Progression route" : "Plan a Path of Exile 1 SSF route"}</h1>
              <p>{route
                ? "A build-led route with cited next steps."
                : "Start with a Path of Building build or guide. Add local character and league data when you want a more specific route."}</p>
            </div>
            <div className="route-version-stack" aria-label="Route rules and guide data scope">
              <span className="route-version-badge"><RouteIcon size={14} /> Route rules · {POE1_ROUTE_RULES_VERSION.replace("poe1-route-", "")}</span>
              <span className={`route-patch-badge${routeKnowledgePack ? " is-loaded" : " is-unset"}`}>
                Guide data · {routeKnowledgePack ? `PoE ${routeKnowledgePack.contentVersion}` : "patch not supplied"}
              </span>
            </div>
          </div>
        </header>

        <details className="route-guidance">
          <summary><CircleHelp size={15} aria-hidden="true" /> How route steps and statuses work</summary>
          <div className="route-guidance-content">
            <p>Steps use the build and optional data you choose to import. SSF Companion does not read your live character or game state.</p>
            <dl>
              <div><dt>Ready to do</dt><dd>The app has enough supplied information to suggest a next action. Check its cited source before relying on it.</dd></div>
              <div><dt>Covered by stash</dt><dd>A local stash snapshot contains a matching item or material; this does not confirm it is equipped.</dd></div>
              <div><dt>Already aligned</dt><dd>The selected build data already matches this step.</dd></div>
              <div><dt>Needs your data</dt><dd>The step needs character or stash details that are not available yet.</dd></div>
              <div><dt>Needs reviewed guide</dt><dd>Import a reviewed Path of Exile 1 guide for this recommendation.</dd></div>
              <div><dt>Needs details + guide</dt><dd>Add character or stash details and import a reviewed Path of Exile 1 guide.</dd></div>
              <div><dt>Confidence</dt><dd>Summarizes how complete the supporting evidence is; it is not a chance-of-success score.</dd></div>
            </dl>
            <div className="route-guidance-details">
              <section>
                <h3>What a build can tell you</h3>
                <p>A build describes its intended setup and targets. It does not show your current level, equipped items, stash, Atlas progress, or the game patch you are running. Add a current stage and local data to make the plan more specific.</p>
              </section>
              <section>
                <h3>Game patch scope</h3>
                <p>The badge beside the route-rule version shows the imported guide pack’s declared PoE patch. It does not check the live game version. Confirm each cited source; steps without matching reviewed evidence stay marked “Needs reviewed guide.”</p>
              </section>
              <section>
                <h3>Route coverage</h3>
                <p>A route is a next-step plan from the data you supplied, not a complete leveling guide. Each imported pack covers only its cited stages and systems; guide-dependent steps need matching reviewed data.</p>
              </section>
            </div>
          </div>
        </details>

        {route && (
          <section className="route-environment" aria-label="Target league environment">
            <div className="route-environment-heading">
              <span className="section-kicker">Target league environment</span>
              <p>League data is shared across its characters. Choose the league before its character.</p>
            </div>
            {renderContextControls()}
          </section>
        )}
        {route && !sampleMode && renderBuildRoles()}

        {route ? (
          <>
            <section className="route-context-card" aria-label="Route planning context">
              <div className="route-context-build">
                <span className="section-kicker">TARGET BUILD</span>
                <strong>{route.build.name}</strong>
                <small>{route.build.role} · {selectedBuild?.ascendancy ?? selectedBuild?.className ?? "PoE 1 build"} · target stage {formatStage(route.targetStage)}</small>
              </div>
              <div className="route-context-stage">
                <div className="route-context-fields">
                  <div className="route-context-field">
                    <label htmlFor="route-stage-select">Current stage</label>
                    <div className="stage-select-shell">
                      <select id="route-stage-select" value={currentStageValue} onChange={(event) => {
                        if (event.target.value) stageChanged(event.target.value as ProgressionStage);
                      }}>
                        <option value="">Select stage</option>
                        {STAGE_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                      </select>
                      <ChevronDown size={13} />
                    </div>
                  </div>
                  {!selectedCharacter && !sampleMode && (
                    <div className="route-context-field">
                      <label htmlFor="route-current-level">Current level</label>
                      <input
                        id="route-current-level"
                        className="route-current-level-input"
                        type="number"
                        min="1"
                        max="100"
                        step="1"
                        inputMode="numeric"
                        value={sessionCurrentLevelInput}
                        aria-invalid={sessionCurrentLevelIsInvalid || undefined}
                        aria-describedby={sessionCurrentLevelIsInvalid ? "route-current-level-error" : "route-current-level-help"}
                        onChange={(event) => setSessionCurrentLevelInput(event.target.value)}
                      />
                    </div>
                  )}
                  {selectedCharacter && (
                    <div className="route-context-field">
                      <span className="route-context-field-label">Current level</span>
                      <div className="route-level-profile-value">
                        <strong>{selectedCharacter.level ?? "Unknown"}</strong>
                        <small>Local profile</small>
                      </div>
                    </div>
                  )}
                </div>
                {!selectedCharacter && !sampleMode && (
                  <small id={sessionCurrentLevelIsInvalid ? "route-current-level-error" : "route-current-level-help"} className={sessionCurrentLevelIsInvalid ? "route-current-level-help is-error" : "route-current-level-help"} aria-live="polite">
                    {sessionCurrentLevelIsInvalid
                      ? "Enter a whole-number level from 1 to 100."
                      : "Enter 1 for a fresh character. This value stays in this app session and is not game-verified."}
                  </small>
                )}
              </div>
              <div className="route-context-stat">
                <span>STEPS</span><strong>{route.steps.length}</strong><small>{confirmedCount} confirmed by supplied data</small>
              </div>
              <div className="route-context-stat">
                <span>DATA GAPS</span><strong>{dataGapCount}</strong><small>unresolved requirements across route steps</small>
              </div>
              <p className="route-context-note">{snapshotNote}</p>
            </section>

            {routePlanCandidates.length > 1 && routeKnowledgePack && (
              <ProgressionPlanSelection
                plans={routePlanCandidates}
                selectedPlanId={selectedRoutePlanId}
                packVersion={routeKnowledgePack.contentVersion}
                onSelectPlan={selectRoutePlan}
              />
            )}

            {route.readinessProfiles.length > 0 && (
              <ReadinessActivityTargetSelector
                assessments={route.readinessProfiles}
                selectedProfileId={selectedActivityProfileId}
                onSelectProfile={selectRouteActivityTarget}
              />
            )}

            {routeDiagnosis && (
              <RouteDiagnosisSummary
                diagnosis={routeDiagnosis}
                onOpenStep={(stepId) => {
                  const step = route.steps.find((candidate) => candidate.id === stepId);
                  if (!step) return;
                  setSelectedRouteStepId(step.id);
                  setRouteSelectionAnnouncement("Route step details opened.");
                  document.getElementById(`route-step-${step.id}`)?.focus();
                }}
              />
            )}

            {selectedBuild && (
              <PobCalculationPanel
                build={selectedBuild}
                activeBuild={visibleBuilds.find((candidate) => candidate.role === "ACTIVE")}
              />
            )}

            {route.mechanicsProfiles.length > 0 && routeKnowledgePack && (
              <BuildMechanicsPanel
                profiles={route.mechanicsProfiles}
                packVersion={routeKnowledgePack.contentVersion}
                sources={routeKnowledgePack.sources}
                onOpenSource={(url) => void openTrustedLink(url)}
              />
            )}

            {route.readinessProfiles.length > 0 && routeKnowledgePack && (
              <ReadinessProfilePanel
                assessments={route.readinessProfiles}
                selectedProfileId={selectedActivityProfileId}
                packVersion={routeKnowledgePack.contentVersion}
                sources={routeKnowledgePack.sources}
                routeSteps={route.steps}
                onOpenSource={(url) => void openTrustedLink(url)}
                onOpenRouteStep={(stepId) => {
                  const step = route.steps.find((candidate) => candidate.id === stepId);
                  if (!step) return;
                  setSelectedRouteStepId(step.id);
                  setRouteSelectionAnnouncement("Linked route step opened from an activity check.");
                  document.getElementById(`route-step-${step.id}`)?.focus();
                }}
              />
            )}

            {selectedBuild && (
              <BuildGoalReview
                goals={selectedBuildGoalReview}
                onIncludeChange={(goalId, included) => updateSelectedBuildGoalPreference(goalId, { includeInRoute: included })}
                onPriorityChange={(goalId, priority) => updateSelectedBuildGoalPreference(goalId, { priority: priority ?? null })}
              />
            )}

            <div className="route-layout">
              <section className="route-step-list" aria-label="Ordered progression steps">
              <div className="route-section-heading">
                  <div><h2>Route steps</h2><span id="route-step-keyboard-help">Select for evidence · arrows move · Home/End jump</span></div>
                  <div className="route-heading-actions">
                    <a
                      className="button button-outline route-export-button route-history-jump"
                      href="#route-progress-history"
                      aria-label={`View progress history (${scopedRouteProgressHistory.length} ${scopedRouteProgressHistory.length === 1 ? "entry" : "entries"})`}
                    >History <span>{scopedRouteProgressHistory.length}</span></a>
                    <button className="button button-outline route-export-button" type="button" onClick={exportProgressionRoute}><ArrowDownToLine size={14} /> Export route</button>
                  </div>
                </div>
                {route.steps.map((step, stepIndex) => {
                  const isSelected = selectedRouteStep?.id === step.id;
                  const localProgressEvent = routeProgressScope
                    ? latestRouteProgressEvent(routeProgressHistory, routeProgressScope, step.id)
                    : undefined;
                  const playerMarkedDone = localProgressEvent?.action === "completed";
                  const statusDescriptionId = `route-status-description-${step.order}`;
                  const confidenceDescriptionId = `route-confidence-description-${step.order}`;
                  const hasPersonalDataGap = step.requiredData.some((requirement) => requirement.category === "personal");
                  const hasCuratedDataGap = step.requiredData.some((requirement) => requirement.category === "curated");
                  const supportEvidence = step.evidence.find((item) => item.source === "route_knowledge_pack")
                    ?? step.evidence.find((item) => item.source !== "route_rules")
                    ?? step.evidence[0];
                  return (
                    <div className="route-step-entry" key={step.id}>
                      <button
                        id={`route-step-${step.id}`}
                        type="button"
                        className={`route-step-card ${isSelected ? "is-selected" : ""}`}
                        aria-pressed={isSelected}
                        aria-describedby={`${statusDescriptionId}${step.confidence === "low" ? ` ${confidenceDescriptionId}` : ""} route-step-keyboard-help`}
                        onKeyDown={(event) => {
                          let nextIndex: number | undefined;
                          if (event.key === "ArrowDown") nextIndex = stepIndex + 1;
                          if (event.key === "ArrowUp") nextIndex = stepIndex - 1;
                          if (event.key === "Home") nextIndex = 0;
                          if (event.key === "End") nextIndex = route.steps.length - 1;
                          if (nextIndex === undefined || nextIndex < 0 || nextIndex >= route.steps.length) return;
                          const nextStep = route.steps[nextIndex];
                          const nextButton = event.currentTarget.closest(".route-step-list")
                            ?.querySelectorAll<HTMLButtonElement>(".route-step-card").item(nextIndex);
                          if (!nextButton) return;
                          event.preventDefault();
                          setSelectedRouteStepId(nextStep.id);
                          setRouteSelectionAnnouncement(`Step ${nextStep.order} selected: ${nextStep.title}. ${ROUTE_STATUS_LABELS[nextStep.status]}.`);
                          nextButton.focus();
                        }}
                        onClick={() => {
                          if (isSelected) return;
                          setSelectedRouteStepId(step.id);
                          setRouteSelectionAnnouncement(`Step ${step.order} selected: ${step.title}. ${ROUTE_STATUS_LABELS[step.status]}.`);
                        }}
                      >
                        <span className="route-step-number">{String(step.order).padStart(2, "0")}</span>
                        <span className="route-step-copy">
                          <span className="route-step-meta">{ROUTE_STEP_LABELS[step.kind]} <i /> {step.confidence} confidence{step.progressionCheckpoint?.isNextCheckpoint ? <b className="route-next-checkpoint">UP NEXT</b> : null}</span>
                          <strong>{step.title}</strong>
                          <span className="route-step-action">{step.action}</span>
                          {supportEvidence?.title && <span className="route-step-source-meta">Source · {supportEvidence.title}</span>}
                        </span>
                        <span className="route-step-status-group">
                          <span className={`route-status route-status-${step.status}`}>{ROUTE_STATUS_LABELS[step.status]}</span>
                          {playerMarkedDone && <span className="route-player-progress"><Check size={12} aria-hidden="true" /> You marked this done</span>}
                          <span className="route-step-status-explanation" aria-hidden="true">{ROUTE_STATUS_EXPLANATIONS[step.status]}</span>
                        </span>
                        <ChevronDown size={15} className="route-step-chevron" />
                      </button>
                      <span className="sr-only" id={statusDescriptionId}>{ROUTE_STATUS_EXPLANATIONS[step.status]}</span>
                      {step.confidence === "low" && <span className="sr-only" id={confidenceDescriptionId}>Low confidence: {LOW_CONFIDENCE_DESCRIPTION}</span>}
                      {isSelected && (
                        <div className="route-step-support" role="group" aria-label={`Evidence and next actions for ${step.title}`}>
                          {step.confidence === "low" && (
                            <p className="route-step-confidence-note">{LOW_CONFIDENCE_DESCRIPTION}</p>
                          )}
                          {supportEvidence && (
                            <div className="route-step-evidence-summary">
                              <div className="route-step-support-heading">
                                <strong>Evidence</strong>
                                <span>{ROUTE_EVIDENCE_SOURCE_LABELS[supportEvidence.source]} · {supportEvidence.version}</span>
                              </div>
                              <p>{supportEvidence.detail}</p>
                              {supportEvidence.reference && (
                                <details className="route-evidence-reference">
                                  <summary>Technical reference</summary>
                                  <code>{supportEvidence.reference}</code>
                                </details>
                              )}
                              {supportEvidence.url && <button className="text-link route-step-source-link" type="button" onClick={() => void openTrustedLink(supportEvidence.url!)}>Open cited source <ExternalLink size={12} /></button>}
                            </div>
                          )}
                          {step.requiredData.length > 0 && (
                            <div className="route-step-data-gaps">
                              <strong>Still needed</strong>
                              {step.requiredData.map((requirement) => <p key={requirement.key}>{requirement.description}</p>)}
                            </div>
                          )}
                          {(hasPersonalDataGap || hasCuratedDataGap) && (
                            <div className="route-step-resolution-actions" aria-label="Resolve missing route inputs">
                              {hasPersonalDataGap && <button className="button button-outline" type="button" onClick={() => setPage("Account")}>Review character and stash</button>}
                              {hasCuratedDataGap && (
                                <button
                                  className="button button-outline"
                                  type="button"
                                  onClick={loadMatchingBuiltInGuidePack}
                                >
                                  {matchingBuiltInGuideLabel ? `Load matching ${matchingBuiltInGuideLabel} guide` : "Import reviewed guide"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              <aside className="route-inspector" aria-label="Selected route step details">
                {selectedRouteStep ? (
                  <>
                    <span className="section-kicker">WHY THIS STEP?</span>
                    <h2>{selectedRouteStep.title}</h2>
                    <span className={`route-status route-status-${selectedRouteStep.status}`}>{ROUTE_STATUS_LABELS[selectedRouteStep.status]}</span>
                    {selectedRouteStep.confidence === "low" && <p className="route-inspector-confidence-note">{LOW_CONFIDENCE_DESCRIPTION}</p>}
                    <div className="route-inspector-action"><strong>Next action</strong><p>{selectedRouteStep.action}</p></div>
                    <div className="route-progress-control">
                      <button
                        className="button button-outline"
                        type="button"
                        disabled={!routeProgressScope}
                        onClick={() => toggleRouteStepProgress(selectedRouteStep)}
                      >
                        {selectedStepProgressEvent?.action === "completed"
                          ? <><RotateCcw size={14} aria-hidden="true" /> Reopen step</>
                          : <><Check size={14} aria-hidden="true" /> Mark step done</>}
                      </button>
                      <p>{routeProgressScope
                        ? "A private check-in on this device. It does not change the route’s evidence-based status."
                        : !selectedLeague
                          ? "Choose a league to organize a persistent local history."
                          : !selectedCharacter
                            ? "Choose or create a local character to keep progress across app launches."
                            : "Save this build to the selected character to keep its history across app launches."}</p>
                    </div>
                    {selectedRouteStep.passiveTree && (
                      <div className="route-inspector-section passive-tree-detail">
                        <strong>Imported Path of Building tree</strong>
                        <div className="route-evidence">
                          <span>Spec {selectedRouteStep.passiveTree.specId} · {selectedRouteStep.passiveTree.specName} · tree {selectedRouteStep.passiveTree.treeVersion ?? "unknown"}</span>
                          <p>{selectedRouteStep.passiveTree.targetNodeCount} target node IDs · comparison: {selectedRouteStep.passiveTree.comparison.replaceAll("_", " ")}</p>
                          <div className="passive-spec-level-assignment">
                            <label htmlFor={`passive-spec-level-${selectedBuild?.id ?? "build"}-${selectedRouteStep.passiveTree.specId}`}>Use this tree at level</label>
                            <input
                              id={`passive-spec-level-${selectedBuild?.id ?? "build"}-${selectedRouteStep.passiveTree.specId}`}
                              type="number"
                              min={1}
                              max={100}
                              step={1}
                              value={savedPassiveSpecLevels.find((assignment) => assignment.buildId === selectedBuild?.id && assignment.specId === selectedRouteStep.passiveTree?.specId)?.level ?? explicitLevelFromPassiveSpecTitle(selectedRouteStep.passiveTree.specName) ?? ""}
                              onChange={(event) => {
                                if (!selectedBuild) return;
                                const rawLevel = event.currentTarget.value;
                                setSavedPassiveSpecLevels((previous) => {
                                  const remaining = previous.filter((assignment) => !(assignment.buildId === selectedBuild.id && assignment.specId === selectedRouteStep.passiveTree?.specId));
                                  if (rawLevel === "") return remaining;
                                  const level = Number(rawLevel);
                                  if (!Number.isInteger(level) || level < 1 || level > 100) return previous;
                                  return [...remaining, { buildId: selectedBuild.id, specId: selectedRouteStep.passiveTree!.specId, level }];
                                });
                              }}
                            />
                          </div>
                          <p className="passive-spec-level-note">A title starting with “Level N” or “Lvl N” becomes a review checkpoint automatically. Edit the level here if your guide confirms another value; other titles can still be assigned manually. This label never sets your current character level, and node IDs or PoB spec order are not used.</p>
                          <div className={`passive-allocation-order passive-allocation-${selectedRouteStep.passiveTree.allocationOrderStatus}`}>
                            <div>
                              <strong>Suggested allocation order</strong>
                              <span>{selectedRouteStep.passiveTree.allocationOrderStatus}</span>
                            </div>
                            <p>{selectedRouteStep.passiveTree.allocationOrderNote}</p>
                            {selectedRouteStep.passiveTree.allocationCheckpoints?.length ? (
                              <p className="passive-allocation-checkpoint-note">Checkpoint groups contain up to ten nodes from this traversal. They are for review; they do not assign character levels or respec timing.</p>
                            ) : null}
                            {selectedRouteStep.passiveTree.allocationOrder?.length ? (
                              <details>
                                <summary>View {selectedRouteStep.passiveTree.allocationCheckpoints?.length ?? 1} traversal checkpoint{selectedRouteStep.passiveTree.allocationCheckpoints?.length === 1 ? "" : "s"} · {selectedRouteStep.passiveTree.allocationOrder.length} nodes</summary>
                                {selectedRouteStep.passiveTree.allocationCheckpoints?.length ? (
                                  selectedRouteStep.passiveTree.allocationCheckpoints.map((checkpoint) => (
                                    <details className="passive-allocation-checkpoint" key={checkpoint.number}>
                                      <summary>Checkpoint {checkpoint.number} · nodes {checkpoint.firstNodeIndex}–{checkpoint.lastNodeIndex}</summary>
                                      <ol>{checkpoint.nodes.map((node, index) => (
                                        <li key={`${node.id}-${index}`}>
                                          <span>{node.name ?? node.stats[0] ?? `Node ${node.id}`}</span><small>#{node.id}{node.kind ? ` · ${node.kind}` : ""}</small>
                                        </li>
                                      ))}</ol>
                                    </details>
                                  ))
                                ) : (
                                  <ol>{selectedRouteStep.passiveTree.allocationOrder.map((node, index) => (
                                    <li key={`${node.id}-${index}`}>
                                      <span>{node.name ?? node.stats[0] ?? `Node ${node.id}`}</span><small>#{node.id}{node.kind ? ` · ${node.kind}` : ""}</small>
                                    </li>
                                  ))}</ol>
                                )}
                              </details>
                            ) : null}
                          </div>
                          {selectedRouteStep.passiveTree.comparison === "compared" && (
                            <details className="passive-node-id-list">
                              <summary>View exact allocation differences</summary>
                              <div className="passive-node-group">
                                <strong>Added in target</strong>
                                <p>{selectedRouteStep.passiveTree.addedNodeIds?.join(", ") || "None"}</p>
                                {selectedRouteStep.passiveTree.addedNodes?.length ? (
                                  <ul>{selectedRouteStep.passiveTree.addedNodes.map((node) => (
                                    <li key={node.id}>
                                      <span><b>{node.name ?? node.stats[0] ?? `Node ${node.id}`}</b><small>#{node.id}{node.kind ? ` · ${node.kind}` : ""}</small></span>
                                      {node.name && node.stats.length > 0 && <small>{node.stats.join(" · ")}</small>}
                                    </li>
                                  ))}</ul>
                                ) : null}
                              </div>
                              <div className="passive-node-group">
                                <strong>ACTIVE nodes absent from target</strong>
                                <p>{selectedRouteStep.passiveTree.removedNodeIds?.join(", ") || "None"}</p>
                                {selectedRouteStep.passiveTree.removedNodes?.length ? (
                                  <ul>{selectedRouteStep.passiveTree.removedNodes.map((node) => (
                                    <li key={node.id}>
                                      <span><b>{node.name ?? node.stats[0] ?? `Node ${node.id}`}</b><small>#{node.id}{node.kind ? ` · ${node.kind}` : ""}</small></span>
                                      {node.name && node.stats.length > 0 && <small>{node.stats.join(" · ")}</small>}
                                    </li>
                                  ))}</ul>
                                ) : null}
                              </div>
                              {selectedRouteStep.passiveTree.addedNodes?.length ? <p className="passive-node-caveat">Node names come from local tree {selectedRouteStep.passiveTree.treeVersion} data. This difference does not estimate refund cost.</p> : null}
                            </details>
                          )}
                        </div>
                      </div>
                    )}
                    {selectedRouteStep.equipmentComparison && (
                      <div className="route-inspector-section equipment-comparison-detail">
                        <strong>Saved PoB equipment records</strong>
                        <div className="equipment-comparison-grid">
                          <div>
                            <span>ACTIVE PoB</span>
                            <p>{selectedRouteStep.equipmentComparison.activeItem?.label ?? "No parsed item in this slot"}</p>
                            {selectedRouteStep.equipmentComparison.activeItem && <EquipmentItemFacts facts={selectedRouteStep.equipmentComparison.activeItem} />}
                          </div>
                          <div>
                            <span>Target PoB</span>
                            <p>{selectedRouteStep.equipmentComparison.targetItem?.label ?? "No parsed item in this slot"}</p>
                            {selectedRouteStep.equipmentComparison.targetItem && <EquipmentItemFacts facts={selectedRouteStep.equipmentComparison.targetItem} />}
                          </div>
                        </div>
                        <EquipmentModifierLineDiff
                          comparison={selectedRouteStep.equipmentComparison.modifierLineComparison}
                          modifierReference={selectedRouteStep.equipmentComparison.modifierReferenceResolution}
                          onOpenSource={(url) => void openTrustedLink(url)}
                        />
                        <p className="equipment-comparison-note">This comparison uses saved PoB item text only. It cannot confirm live gear or whether a target is an upgrade; check the actual item in game before acting.</p>
                      </div>
                    )}
                    {selectedRouteStep.skillTransition && (
                      <div className="route-inspector-section skill-transition-detail">
                        <strong>Saved PoB main skill groups</strong>
                        <div className="skill-transition-grid">
                          <div>
                            <span>ACTIVE PoB</span>
                            <p>{selectedRouteStep.skillTransition.activeMainSkill ?? "Main skill not parsed"}</p>
                            <b>Support gems</b>
                            {selectedRouteStep.skillTransition.activeSupportGems.length ? (
                              <ul>{selectedRouteStep.skillTransition.activeSupportGems.map((gem) => <li key={gem}>{gem}</li>)}</ul>
                            ) : <small>No support gems parsed</small>}
                          </div>
                          <div>
                            <span>Target PoB</span>
                            <p>{selectedRouteStep.skillTransition.targetMainSkill ?? "Main skill not parsed"}</p>
                            <b>Support gems</b>
                            {selectedRouteStep.skillTransition.targetSupportGems.length ? (
                              <ul>{selectedRouteStep.skillTransition.targetSupportGems.map((gem) => <li key={gem}>{gem}</li>)}</ul>
                            ) : <small>No support gems parsed</small>}
                          </div>
                        </div>
                        {selectedRouteStep.skillTransition.otherSkillGroupsChanged && (
                          <div className="skill-transition-other-groups">
                            <strong>Other groups in the selected saved skill sets</strong>
                            <div className="skill-transition-grid">
                              {([
                                ["ACTIVE PoB groups", selectedRouteStep.skillTransition.activeOtherSkillGroups],
                                ["Target PoB groups", selectedRouteStep.skillTransition.targetOtherSkillGroups],
                              ] as const).map(([heading, groups]) => (
                                <div key={heading}>
                                  <span>{heading}</span>
                                  {groups.length ? (
                                    <ul>
                                      {groups.map((group) => (
                                        <li key={`${group.index}-${group.label ?? ""}-${group.socketedIn ?? ""}`}>
                                          <strong>{group.label ?? `Group ${group.index}`}</strong>
                                          <p>{group.socketedIn ? `Socketed in ${group.socketedIn}` : "Socket slot not parsed"} · {group.enabled === undefined ? "Group enable state not parsed" : group.enabled ? "Group enabled" : "Group disabled"}</p>
                                          <p><b>Skill gems:</b> {group.skillGems.length
                                            ? group.skillGems.map((gem) => `${gem.name}${gem.enabled === false ? " (disabled)" : gem.enabled === undefined ? " (enable state not parsed)" : ""}`).join(", ")
                                            : "None parsed"}</p>
                                          <p><b>Support gems:</b> {group.supportGems.length
                                            ? group.supportGems.map((gem) => `${gem.name}${gem.enabled === false ? " (disabled)" : gem.enabled === undefined ? " (enable state not parsed)" : ""}`).join(", ")
                                            : "None parsed"}</p>
                                          {group.unclassifiedGems.length > 0 && (
                                            <p><b>Gems with unparsed type:</b> {group.unclassifiedGems.map((gem) => `${gem.name}${gem.enabled === false ? " (disabled)" : gem.enabled === undefined ? " (enable state not parsed)" : ""}`).join(", ")}</p>
                                          )}
                                        </li>
                                      ))}
                                    </ul>
                                  ) : <small>No other named skill groups parsed</small>}
                                </div>
                              ))}
                            </div>
                            {(selectedRouteStep.skillTransition.addedOtherGemNames.length > 0
                              || selectedRouteStep.skillTransition.removedOtherGemNames.length > 0) && (
                              <div className="skill-transition-diff">
                                <div>
                                  <b>Other gem names in target only</b>
                                  <p>{selectedRouteStep.skillTransition.addedOtherGemNames.join(", ") || "None"}</p>
                                </div>
                                <div>
                                  <b>Other gem names in ACTIVE only</b>
                                  <p>{selectedRouteStep.skillTransition.removedOtherGemNames.join(", ") || "None"}</p>
                                </div>
                              </div>
                            )}
                            <p className="equipment-comparison-note">These are named group facts from the selected saved PoB skill sets. SSF Companion does not infer what these skills do or whether a difference is better.</p>
                          </div>
                        )}
                        <div className="skill-transition-diff">
                          <div>
                            <b>Added in target</b>
                            <p>{selectedRouteStep.skillTransition.addedSupportGems.join(", ") || "None"}</p>
                          </div>
                          <div>
                            <b>Removed from ACTIVE</b>
                            <p>{selectedRouteStep.skillTransition.removedSupportGems.join(", ") || "None"}</p>
                          </div>
                        </div>
                        {selectedRouteStep.skillTransition.gemStatDifferences.length > 0 && (
                          <div className="skill-transition-gem-differences">
                            <b>Saved gem level and quality differences</b>
                            <ul>
                              {selectedRouteStep.skillTransition.gemStatDifferences.map((difference) => (
                                <li key={difference.name}>
                                  <strong>{difference.name}</strong>
                                  <span>
                                    {[
                                      difference.level && `Level: ACTIVE ${difference.level.active}, target ${difference.level.target}`,
                                      difference.quality && `Quality: ACTIVE ${difference.quality.active}%, target ${difference.quality.target}%`,
                                    ].filter(Boolean).join(" · ")}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <p className="equipment-comparison-note">Gem differences list only exact names with different values imported in both saved PoBs. Missing values are not treated as matches. This does not confirm live sockets, colors, gem levels, or gem availability, and it does not rate which setup is better.</p>
                      </div>
                    )}
                    {selectedRouteStep.skillGemAcquisition && (
                      <div className="route-inspector-section skill-gem-acquisition-detail">
                        <strong>Conditional SSF route for {selectedRouteStep.skillGemAcquisition.gemName}</strong>
                        <p>{selectedRouteStep.skillGemAcquisition.title}</p>
                        {selectedRouteStep.skillGemAcquisition.appliesWhen && <p><b>Applies when:</b> {selectedRouteStep.skillGemAcquisition.appliesWhen}</p>}
                        <p><b>Progression stage:</b> {selectedRouteStep.skillGemAcquisition.stage.replaceAll("_", " ")} · <b>Method:</b> {selectedRouteStep.skillGemAcquisition.method.replaceAll("_", " ")}</p>
                        <ol>
                          {selectedRouteStep.skillGemAcquisition.steps.map((step, index) => <li key={`${selectedRouteStep.skillGemAcquisition?.routeId}-${index}`}>{step}</li>)}
                        </ol>
                        <p className="equipment-comparison-note">This exact gem route is conditional: the target PoB does not show current gem ownership or quest completion. Check those in game before following it. Source links are listed in Evidence.</p>
                      </div>
                    )}
                    {selectedRouteStep.progressionCheckpoint && (
                      <div className="route-inspector-section progression-checkpoint-detail">
                        <strong>Level {selectedRouteStep.progressionCheckpoint.level} · {selectedRouteStep.progressionCheckpoint.planName}</strong>
                        <p>{selectedRouteStep.progressionCheckpoint.objective}</p>
                        {selectedRouteStep.progressionCheckpoint.passiveSpecName && <p><b>Passive tree spec:</b> {selectedRouteStep.progressionCheckpoint.passiveSpecName}</p>}
                        {selectedRouteStep.progressionCheckpoint.atlasTreeName && <p><b>Atlas setup:</b> {selectedRouteStep.progressionCheckpoint.atlasTreeName}</p>}
                        {selectedRouteStep.progressionCheckpoint.atlasNodeNames?.length ? <p><b>Atlas nodes:</b> {selectedRouteStep.progressionCheckpoint.atlasNodeNames.join(", ")}</p> : null}
                        {selectedRouteStep.progressionCheckpoint.atlasShareUrl && <button className="text-link route-evidence-link" type="button" onClick={() => void openTrustedLink(selectedRouteStep.progressionCheckpoint!.atlasShareUrl!)}>Open Atlas tree share <ExternalLink size={12} /></button>}
                        <strong>Checkpoint steps</strong>
                        <ol>{selectedRouteStep.progressionCheckpoint.steps.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol>
                        <p className="route-step-data-note">{selectedRouteStep.progressionCheckpoint.origin === "route_pack" ? "The level and actions come from the imported route pack; compare the objectives with your character before relying on them." : selectedRouteStep.progressionCheckpoint.origin === "pob_spec_title" ? "This checkpoint uses the level explicitly stated in the imported PoB spec title. Review the creator's source; it is not your current level or a verified in-game state." : "You assigned this level to an imported PoB tree. Verify it against your guide, then compare with your character before allocating or refunding nodes."}</p>
                      </div>
                    )}
                    {selectedRouteStep.knowledgePlan && (
                      <div className="route-inspector-section route-knowledge-plan">
                        <strong>{selectedRouteStep.knowledgePlan.heading}</strong>
                        <span>Guide stage: {formatStage(selectedRouteStep.knowledgePlan.stage)}</span>
                        {selectedRouteStep.knowledgePlan.appliesWhen && <p><b>Applies when:</b> {selectedRouteStep.knowledgePlan.appliesWhen}</p>}
                        {selectedRouteStep.knowledgePlan.farmFocus?.length ? <p><b>Farm focus:</b> {selectedRouteStep.knowledgePlan.farmFocus.join(", ")}</p> : null}
                        {selectedRouteStep.knowledgePlan.baseType && <p><b>Craft base:</b> {selectedRouteStep.knowledgePlan.baseType}{selectedRouteStep.knowledgePlan.requiredItemLevel ? ` · item level ${selectedRouteStep.knowledgePlan.requiredItemLevel}+` : ""}</p>}
                        <RouteQuantitativeEvidence
                          key={`${selectedRouteStep.id}-quantitative-evidence`}
                          farmYieldSamples={selectedRouteStep.knowledgePlan.farmYieldSamples}
                          craftEstimate={selectedRouteStep.knowledgePlan.craftEstimate}
                          routeEstimate={selectedRouteStep.knowledgePlan.routeEstimate}
                          targetQuantity={selectedRouteStep.targetQuantity}
                          ownedAttemptBudget={craftOwnedAttemptBudget}
                          packContentVersion={selectedRouteStep.knowledgePlan.packContentVersion}
                          sources={quantitativeEvidenceSources}
                          onOpenSource={(url) => { void openTrustedLink(url); }}
                        />
                        {selectedRouteStep.knowledgePlan.atlasTreeName && <p><b>Atlas setup:</b> {selectedRouteStep.knowledgePlan.atlasTreeName}</p>}
                        {selectedRouteStep.knowledgePlan.atlasNodeNames?.length ? <p><b>Atlas nodes:</b> {selectedRouteStep.knowledgePlan.atlasNodeNames.join(", ")}</p> : null}
                        {selectedRouteStep.knowledgePlan.atlasShareUrl && <button className="text-link route-evidence-link" type="button" onClick={() => void openTrustedLink(selectedRouteStep.knowledgePlan!.atlasShareUrl!)}>Open Atlas tree share <ExternalLink size={12} /></button>}
                        {selectedRouteStep.knowledgePlan.prerequisites?.length ? <div><b>Prerequisites</b><ul>{selectedRouteStep.knowledgePlan.prerequisites.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div> : null}
                        {selectedRouteStep.knowledgePlan.materials?.length ? <div><b>Materials</b><ul>{selectedRouteStep.knowledgePlan.materials.map((item) => {
                          const targetCopies = selectedRouteStep.targetQuantity ?? 1;
                          const totalRequired = item.quantity * targetCopies;
                          return <li key={item.name}>{item.name} × {item.quantity}{targetCopies > 1 ? ` per copy · ${totalRequired} total for ${targetCopies} copies` : ""}{item.ownedQuantity !== undefined ? ` · owned ${item.ownedQuantity} · need ${Math.max(0, totalRequired - item.ownedQuantity)} more` : " · stash quantity unknown"}</li>;
                        })}</ul></div> : null}
                        {selectedRouteStep.knowledgePlan.steps.length ? <div><b>Steps</b><ol>{selectedRouteStep.knowledgePlan.steps.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol></div> : null}
                        {selectedRouteStep.knowledgePlan.atlasMilestones?.length ? <div><b>Atlas point milestones</b><ol>{selectedRouteStep.knowledgePlan.atlasMilestones.map((milestone) => <li key={milestone.atlasPoints}>At {milestone.atlasPoints} allocated Atlas points<ul>{milestone.steps.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></li>)}</ol></div> : null}
                        {selectedRouteStep.knowledgePlan.cautions?.length ? <div><b>Check before committing</b><ul>{selectedRouteStep.knowledgePlan.cautions.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div> : null}
                        {selectedRouteStep.knowledgePlan.mechanicPlaybook && (
                          <div className="route-mechanic-playbook">
                            <b>{selectedRouteStep.knowledgePlan.mechanicPlaybook.name} playbook</b>
                            <p>{selectedRouteStep.knowledgePlan.mechanicPlaybook.objective}</p>
                            {selectedRouteStep.knowledgePlan.mechanicPlaybook.prerequisites.length > 0 && (
                              <div><b>Prerequisites</b><ul>{selectedRouteStep.knowledgePlan.mechanicPlaybook.prerequisites.map((item, index) => <li key={`prerequisite-${index}`}>{item}</li>)}</ul></div>
                            )}
                            {selectedRouteStep.knowledgePlan.mechanicPlaybook.setupSteps.length > 0 && (
                              <div><b>Setup</b><ol>{selectedRouteStep.knowledgePlan.mechanicPlaybook.setupSteps.map((item, index) => <li key={`setup-${index}`}>{item}</li>)}</ol></div>
                            )}
                            {selectedRouteStep.knowledgePlan.mechanicPlaybook.executionSteps.length > 0 && (
                              <div><b>Run loop</b><ol>{selectedRouteStep.knowledgePlan.mechanicPlaybook.executionSteps.map((item, index) => <li key={`execution-${index}`}>{item}</li>)}</ol></div>
                            )}
                            {selectedRouteStep.knowledgePlan.mechanicPlaybook.decisionRules.length > 0 && (
                              <div><b>Decision rules</b><ul>{selectedRouteStep.knowledgePlan.mechanicPlaybook.decisionRules.map((rule, index) => <li key={`decision-${index}`}><strong>When:</strong> {rule.when} <strong>Do:</strong> {rule.do}</li>)}</ul></div>
                            )}
                            <p><b>Stop condition:</b> {selectedRouteStep.knowledgePlan.mechanicPlaybook.stopCondition}</p>
                          </div>
                        )}
                        {selectedRouteStep.knowledgePlan.stopCondition && <p><b>Stop condition:</b> {selectedRouteStep.knowledgePlan.stopCondition}</p>}
                      </div>
                    )}
                    <div className="route-inspector-section">
                      <strong>Evidence</strong>
                      {selectedRouteStep.evidence.map((item, index) => (
                        <div className="route-evidence" key={`${item.source}-${item.reference ?? ""}-${index}`}>
                          <span>{ROUTE_EVIDENCE_SOURCE_LABELS[item.source]} · {item.version}</span>
                          <p>{item.detail}</p>
                          {item.url && <button className="text-link route-evidence-link" type="button" onClick={() => void openTrustedLink(item.url!)}>Open source <ExternalLink size={12} /></button>}
                          {item.reference && <code>{item.reference}</code>}
                        </div>
                      ))}
                    </div>
                    {selectedRouteStep.requiredData.length > 0 && (
                      <div className="route-inspector-section">
                        <strong>Needed to make this actionable</strong>
                        {selectedRouteStep.requiredData.map((item) => (
                          <div className="route-data-gap" key={item.key}>
                            <span>{item.category === "personal" ? "YOUR DATA" : "CURATED POE DATA"}</span>
                            <p>{item.description}</p>
                          </div>
                        ))}
                        <div className="route-inspector-resolution-actions" aria-label="Resolve missing route inputs">
                          {selectedRouteStep.requiredData.some((item) => item.category === "personal") && <button className="button button-outline" type="button" onClick={() => setPage("Account")}>Review character and stash</button>}
                          {selectedRouteStep.requiredData.some((item) => item.category === "curated") && (
                            <button
                              className="button button-outline"
                              type="button"
                              onClick={loadMatchingBuiltInGuidePack}
                            >
                              {matchingBuiltInGuideLabel ? `Load matching ${matchingBuiltInGuideLabel} guide` : "Import reviewed guide"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="route-version-detail"><span>RULE VERSION</span><code>{selectedRouteStep.dataVersion.routeRules}</code><span>GAME DATA</span><code>{selectedRouteStep.dataVersion.curatedData}</code></div>
                  </>
                ) : null}
              </aside>
            </div>

            <section className="route-coverage" aria-labelledby="route-coverage-heading">
              <details className="route-coverage-details">
                <summary>
                  <span className="route-coverage-summary-copy">
                    <h2 id="route-coverage-heading">Guide coverage</h2>
                    <span>{coverageSummary}</span>
                  </span>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="route-coverage-content">
                  {!routeKnowledgePack ? (
                    <p>No guide pack is loaded. Build facts and local snapshots can still shape this route, but source-backed leveling, farming, crafting, and Atlas guidance is not available yet.</p>
                  ) : routePlanCandidates.length > 1 && matchingRoutePlans.length === 0 ? (
                    <p>Choose one of the equally matched guide paths above to review its coverage. No candidate path is treated as selected yet.</p>
                  ) : matchingRoutePlans.length === 0 ? (
                    <p>No progression plan in “{routeKnowledgePack.name}” matches this build’s recorded selectors. Build facts remain available; no guide steps are inferred.</p>
                  ) : matchingRoutePlans.map((plan) => (
                    <div className="route-coverage-plan" key={plan.id}>
                      <p className="route-coverage-scope">{plan.name} · guide data scope PoE {routeKnowledgePack.contentVersion}. This is not a live game-version check.</p>
                      <dl className="route-coverage-list">
                        {POE1_ROUTE_COVERAGE_DOMAINS.map((domain) => {
                          const rows = routeCoverageRowsForDomain(plan.coverage, domain);
                          return (
                            <div className="route-coverage-row" key={domain}>
                              <dt>{POE1_ROUTE_COVERAGE_DOMAIN_LABELS[domain]}</dt>
                              <dd>{rows.map((row) => (
                                <span className={`route-coverage-claim${row.covered ? "" : " is-uncovered"}`} key={row.id}>
                                  <strong>{coverageScopeLabel(row.scope)} · {row.covered
                                    ? row.support === "in_app_steps" ? "In-app steps" : "Source reference"
                                    : "Not covered"}</strong>
                                  <span>{row.summary ?? "No reviewed guidance for this scope is included in the pack."}</span>
                                </span>
                              ))}</dd>
                            </div>
                          );
                        })}
                      </dl>
                    </div>
                  ))}
                </div>
              </details>
            </section>

            <section id="route-progress-history" className="route-progress-history" aria-labelledby="route-progress-history-heading" data-testid="route-progress-history">
              <div className="route-progress-history-heading">
                <div><h2 id="route-progress-history-heading">Progress history</h2><p>{routeProgressScope
                  ? "Local check-ins for this league, character, and saved build"
                  : "Save a build under a local character to start a persistent history"}</p></div>
                <span>{scopedRouteProgressHistory.length} {scopedRouteProgressHistory.length === 1 ? "entry" : "entries"}</span>
              </div>
              {!routeProgressScope ? (
                <p className="route-progress-history-empty">Choose a league and character, then save a build to keep its progress history across app launches.</p>
              ) : scopedRouteProgressHistory.length ? (
                <ol className="route-progress-history-list">
                  {scopedRouteProgressHistory.map((event) => (
                    <li key={event.id}>
                      <details className="route-progress-history-event">
                        <summary>
                          <span className={`route-progress-event-action is-${event.action}`}>
                            {event.action === "completed" ? <Check size={13} aria-hidden="true" /> : <RotateCcw size={13} aria-hidden="true" />}
                            {event.action === "completed" ? "Marked done" : "Reopened"}
                          </span>
                          <strong>{event.stepTitle}</strong>
                          <time dateTime={event.occurredAt}>{formatProgressHistoryDate(event.occurredAt)}</time>
                        </summary>
                        <div className="route-progress-history-detail">
                          <p>{event.stepAction}</p>
                          <dl>
                            <div><dt>Route status at the time</dt><dd>{ROUTE_STATUS_LABELS[event.stepStatusAtAction]}</dd></div>
                            <div><dt>Player profile</dt><dd>{event.leagueName} · {event.characterName ?? "No character selected"} · {event.buildName}</dd></div>
                            <div><dt>Route rules</dt><dd><code>{event.routeRulesVersion}</code></dd></div>
                            <div><dt>Game data</dt><dd><code>{event.dataVersion.curatedData}</code></dd></div>
                          </dl>
                        </div>
                      </details>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="route-progress-history-empty">Mark a route step done to save a dated snapshot here. These check-ins are player notes, not game-verified progress.</p>
              )}
              <p className="route-progress-history-privacy">These are player notes, not game-verified progress. Saved in this app on this device; nothing is uploaded or read from Path of Exile.</p>
            </section>

            <section className="route-next-actions">
              <div><span className="section-kicker">CONTINUE PLANNING</span><strong>Review target item priorities</strong><small>Use the current build goals to tune what your filter highlights.</small></div>
              <button className="button button-primary" type="button" onClick={() => setPage("Loot filter")}>Open loot priorities <ArrowRight size={15} /></button>
            </section>

            <section className="route-optional-inputs" aria-label="Optional route inputs">
              <div className="route-section-heading">
                <div><h2>Optional route inputs</h2><span>Add local data to make selected steps more specific</span></div>
              </div>
              <section className="route-tree-data" aria-label="Local passive tree data">
                <div className="route-tree-data-copy">
                  <span className="section-kicker">OPTIONAL LOCAL DATA</span>
                  <strong>Resolve passive nodes and route order</strong>
                  <p>Load a GGG passive-tree JSON export to label PoB node differences and suggest an allocation order from its graph links. Confirm the version shown in your PoB spec; this is not an optimized leveling guide.</p>
                  <button className="text-link" type="button" onClick={() => void openTrustedLink("https://github.com/grindinggear/skilltree-export")}>Open GGG tree exports <ExternalLink size={13} /></button>
                </div>
                <div className="route-tree-data-controls">
                  <label htmlFor="tree-data-version">PoB tree version</label>
                  <select id="tree-data-version" value={passiveTreeImportVersion} onChange={(event) => setPassiveTreeVersionSelection(event.target.value)} disabled={!passiveTreeVersionOptions.length}>
                    {passiveTreeVersionOptions.length
                      ? passiveTreeVersionOptions.map((version) => <option value={version} key={version}>{version}</option>)
                      : <option value="">Import a PoB tree first</option>}
                  </select>
                  <button className="button button-outline" type="button" onClick={() => void openPassiveTreeDataFile()} disabled={!passiveTreeImportVersion}>Import tree JSON</button>
                  {passiveTreeData && (
                    <div className="route-tree-data-status" role="status">
                      <span>{Object.keys(passiveTreeData.nodes).length} nodes indexed · {Object.values(passiveTreeData.nodes).filter((node) => node.neighbors?.length).length} with links · tree {passiveTreeData.treeVersion} · {passiveTreeData.sourceFile}</span>
                      <button className="text-link" type="button" onClick={() => setPassiveTreeData(null)}>Clear</button>
                    </div>
                  )}
                </div>
                <input data-testid="passive-tree-input" ref={passiveTreeFileInputRef} className="sr-only" type="file" accept=".json,application/json" onChange={(event) => void browserPassiveTreeFileChosen(event)} />
                <p className="route-tree-data-note">The app stores only relevant PoB node labels and links on this device. It does not include GGG tree data in the installer.</p>
              </section>

              <section className="route-tree-data route-pack-data" aria-label="Local modifier reference data">
                <div className="route-tree-data-copy">
                  <span className="section-kicker">OPTIONAL LOCAL DATA</span>
                  <strong>Resolve imported item modifiers</strong>
                  <p>Import a focused, patch-pinned JSON reference (up to 1 MB). It stays on this device and is never fetched from a service. Confirm that both selected PoB builds match its patch before resolving lines; source-provided tiers and normal base-pool weights are evidence, not build-value or craft-odds calculations.</p>
                </div>
                <div className="route-tree-data-controls">
                  <button className="button button-outline" type="button" onClick={() => modifierReferenceFileInputRef.current?.click()}>Import modifier reference</button>
                  {storedModifierReference?.dataset && (
                    <div className="route-tree-data-status" role="status">
                      <span>
                        {storedModifierReference.dataset.id} · PoE {storedModifierReference.dataset.patchVersion} · {storedModifierReference.dataset.modifiers.length} modifier records · local snapshot
                        {modifierReferenceIsConfirmed && currentRouteBuild && selectedBuildWithGoalPreferences
                          ? ` · patch confirmed for ${currentRouteBuild.name} → ${selectedBuildWithGoalPreferences.name}`
                          : " · not confirmed for this build pair"}
                      </span>
                      <button className="text-link" type="button" onClick={confirmModifierReferenceForBuildPair} disabled={sampleMode || !currentRouteBuild || !selectedBuildWithGoalPreferences || currentRouteBuild.id === selectedBuildWithGoalPreferences.id}>Confirm patch for these PoBs</button>
                      <button className="text-link" type="button" onClick={() => {
                        if (!persistModifierReferenceSnapshot(null)) notify("The local modifier snapshot could not be cleared from app storage.");
                      }}>Clear</button>
                    </div>
                  )}
                </div>
                <input data-testid="modifier-reference-input" ref={modifierReferenceFileInputRef} className="sr-only" type="file" accept=".json,application/json" onChange={(event) => void browserModifierReferenceChosen(event)} />
                <p className="route-tree-data-note">Source records marked proposed, ambiguous, or not cleared for local use remain visibly unverified. A one-orb estimate requires complete local pools and exact item state; other crafting methods are not modeled. Imported PoB text and this reference are stored locally; Path of Exile files are not read.</p>
              </section>

              <section className="route-tree-data route-pack-data" aria-label="Path of Exile 1 route guide data">
                <div className="route-tree-data-copy">
                  <span className="section-kicker">REVIEWED GUIDE DATA</span>
                  <strong>Build-matched PoE 1 guide profiles</strong>
                  <p>Load bundled, source-linked 3.29 route data for matching Pohx RF Chieftain, Thy SRS Guardian, Path of Chores Luminary, Baby Exile PConC Assassin, Path of Evening Toxic Rain Pathfinder, or Smokie's Boneshatter Hydrosphere Berserker build, or import another reviewed guide. The separate gem reference includes an exact Spark vendor route and a conditional Lilly Roth stock check; neither route implies the character lacks that gem, and the stock check applies only when the exact gem is listed.</p>
                </div>
                <div className="route-tree-data-controls">
                  <button className="button button-outline" type="button" onClick={loadBuiltInPohxRfRoutePack} disabled={!canLoadPohxRfRoute}>Load Pohx Righteous Fire 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInThySrsGuardianRoutePack} disabled={!canLoadThySrsGuardianRoute}>Load Thy SRS Guardian 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInPathOfChoresLuminaryRoutePack} disabled={!canLoadPathOfChoresLuminaryRoute}>Load Path of Chores Luminary 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInBabyExileAssassinRoutePack} disabled={!canLoadBabyExileAssassinRoute}>Load Baby Exile PConC Assassin 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInPathOfEveningToxicRainRoutePack} disabled={!canLoadPathOfEveningToxicRainRoute}>Load Path of Evening Toxic Rain 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInSmokieBoneshatterRoutePack} disabled={!canLoadSmokieBoneshatterRoute}>Load Smokie Boneshatter Berserker 3.29 guide data</button>
                  <button className="button button-outline" type="button" onClick={loadBuiltInPoe1GemRoutePack}>Load gem acquisition reference</button>
                  <button className="button button-outline" type="button" onClick={() => routeKnowledgePackFileInputRef.current?.click()}>Import route data</button>
                  {routeKnowledgePack && (
                    <div className="route-tree-data-status" role="status">
                      <span>{routeKnowledgePack.name} · PoE {routeKnowledgePack.contentVersion} · {routeKnowledgePack.progressionPlans.length} progression path{routeKnowledgePack.progressionPlans.length === 1 ? "" : "s"} · {routePackTotals?.checkpoints ?? 0} checkpoint{routePackTotals?.checkpoints === 1 ? "" : "s"} · {routePackTotals?.readinessProfiles ?? 0} activity profile{routePackTotals?.readinessProfiles === 1 ? "" : "s"} · {routePackTotals?.coverage ?? 0} coverage claim{routePackTotals?.coverage === 1 ? "" : "s"} · {routePackTotals?.atlasStrategies ?? 0} Atlas strateg{routePackTotals?.atlasStrategies === 1 ? "y" : "ies"} · {routeKnowledgePack.acquisitionRoutes.length} acquisition route{routeKnowledgePack.acquisitionRoutes.length === 1 ? "" : "s"} · {routeKnowledgePack.craftPlans.length} craft plan{routeKnowledgePack.craftPlans.length === 1 ? "" : "s"} · {routeKnowledgePack.mechanicPlans.length} mechanic playbook{routeKnowledgePack.mechanicPlans.length === 1 ? "" : "s"} · {routeKnowledgePack.sources.length} source{routeKnowledgePack.sources.length === 1 ? "" : "s"}</span>
                      <button className="text-link" type="button" onClick={() => setRouteKnowledgePack(null)}>Clear</button>
                    </div>
                  )}
                </div>
                <input data-testid="route-pack-input" ref={routeKnowledgePackFileInputRef} className="sr-only" type="file" accept=".json,application/json" onChange={(event) => void browserRouteKnowledgePackChosen(event)} />
                <p className="route-tree-data-note">Pohx RF provides partial campaign and early-Atlas guidance. Thy's SRS profile compares selected guide conditions with imported PoB fields and keeps Voidstone progress and the active spectre lineup as in-game checks; the spectre check opens a source-linked setup route for the guide's named choices. Path of Chores adds a Luminary level-41 Nycta's Lantern checkpoint and sourced routes for Nycta's Lantern and Enmity's Embrace. Baby Exile adds a partial Assassin PConC-to-Lightning Strike transition checklist and 3.29 Atlas options. Path of Evening adds Toxic Rain Area of Effect and map-modifier reviews with a linked craft-location route; its endgame stats are references, not T16 gates, and Uber requirements remain uncovered. Smokie's Boneshatter guide adds a second-Lab skill switch, T16 gear references, a Blood Magic-to-mana belt transition, and source-linked Breach, Heist, Sirus, and Atlas actions. Its Complex Trauma values are creator references with a manual in-game check; the later crit update is linked but not modeled. These partial packs do not cover every build or activity; build paths match their recorded selectors and link to their sources. The separate Spark reference is a single exact-gem acquisition example.</p>
              </section>
            </section>
          </>
        ) : (
          <div className="route-empty-state">
            <div className="route-first-run-grid">
              <section className="route-source-panel" aria-label="Source ingestion">
                <div className="route-panel-heading">
                  <div>
                    <h3>Add a build or guide</h3>
                  </div>
                  <span className="route-panel-tag">Primary path</span>
                </div>
                {renderImportBar()}
                <div className="route-source-formats" aria-label="Supported build sources">
                  <div><span>Build data</span><strong>Path of Building code or file</strong></div>
                  <div><span>Build links</span><strong>pobb.in · Maxroll PoB shares</strong></div>
                </div>
                <p className="route-privacy-note">Build links are fetched only when you choose to import. Pasted codes and files are parsed locally.</p>
              </section>
              <section className="route-preview-panel" aria-label="Example progression route">
                <div className="route-panel-heading">
                  <div>
                    <h3>A route with clear next steps</h3>
                  </div>
                  <span className="route-panel-tag">Example route</span>
                </div>
                <RouteExamplePreview route={exampleProgressionRoute} onImportBuild={() => buildImportInputRef.current?.focus()} />
              </section>
            </div>
            <div className="route-start-actions">
              <section className="route-option-card">
                <div className="route-option-heading">
                  <div><span className="section-kicker">Optional local profile</span><h3>{selectedCharacter ? "Use your saved character" : "Set up a local character"}</h3></div>
                  <span className="route-option-state">On this device</span>
                </div>
                <p>{selectedCharacter
                  ? "Use this character to personalize the route with its stage and league stash. Build import works without selecting it."
                  : "Add a league and character when you want to personalize the route with your stage and stash. Build import works without them."}</p>
                <button className="button button-outline" type="button" onClick={() => setPage("Account")}><UserRound size={15} /> {selectedCharacter ? "Review local profile" : "Set up local profile"}</button>
              </section>
              <details className="route-option-card route-account-option route-account-disclosure">
                <summary><strong>Optional account sync</strong><span className="route-option-state">Not configured</span></summary>
                <p>GGG account access is not configured yet. Build import and route planning work without it.</p>
                <button className="text-link" type="button" onClick={() => setDialog("connect")}>Learn about optional account sync <ArrowRight size={13} /></button>
              </details>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderBuildsPage() {
    const allBuilds = [...savedBuilds.map((record) => record.manifest), ...sessionBuilds];
    return (
      <div className="secondary-page">
        <header className="page-intro">
          <h1>Builds</h1>
          <p>Keep current plans and future characters in the same local SSF profile.</p>
        </header>
        {renderContextControls()}
        <div className="builds-page-toolbar">
          <div>
            <strong>{allBuilds.length} local build{allBuilds.length === 1 ? "" : "s"}</strong>
            <span>Builds are saved under the selected character and league.</span>
          </div>
          <button className="button button-primary" type="button" onClick={() => buildImportInputRef.current?.focus()}><Plus size={15} /> Import build</button>
        </div>
        {renderImportBar()}
        {allBuilds.length ? (
          <div className="build-list">
            {allBuilds.map((build) => (
              <article className="build-list-row" key={`${build.id}-${build.role}`}>
                <div className="build-list-icon"><FileCode2 size={17} /></div>
                <div className="build-list-name"><strong>{build.name}</strong><span>{build.ascendancy ?? build.className ?? "PoE 1 build"} · {sourceLabel(build.source.kind)}</span></div>
                <span className={`role-badge role-${build.role.toLowerCase()}`}>{build.role}</span>
                <button className="text-link" type="button" onClick={() => { setRoleTab(build.role); setSelectedBuildId(build.id); setPage("Progression route"); }}>Open route <ArrowRight size={13} /></button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-builds">
            <BookOpen size={22} />
            <h2>No saved builds for this character</h2>
            <p>Choose a league before a character. You can still import and analyze a build without connecting a PoE account.</p>
            <button className="button button-outline" type="button" onClick={() => setPage("Progression route")}>Go to route home</button>
          </div>
        )}
      </div>
    );
  }

  function renderAccountPage() {
    return (
      <div className="secondary-page account-page">
        <header className="page-intro">
          <h1>Account & local data</h1>
          <p>Create a league first, then add a character. Your profile stays on this device; account sync requires an approved public OAuth client.</p>
        </header>
        {renderContextControls()}
        <section className="account-status-card">
          <div className="account-status-icon"><UserRound size={20} /></div>
          <div className="account-status-copy">
            <span className="section-kicker">OPTIONAL ACCOUNT CONNECTION</span>
            <h2>Path of Exile account</h2>
            <p>GGG's official character and PoE 1 stash APIs require an approved OAuth client. This app does not have one yet, so sync is not configured.</p>
          </div>
          <button className="button button-outline" type="button" onClick={() => setDialog("connect")}>Connection details</button>
        </section>
        <section className="settings-section active-pob-import">
          <div>
            <span className="section-kicker">CURRENT CHARACTER IMPORT</span>
            <h2>Use your ACTIVE PoB as the current character</h2>
            <p>Choose the league first, then import a Path of Building code, pobb.in link, or Maxroll PoB share and mark it ACTIVE. Review the name, class, level, and stage; the new local character will link to a copy of the imported gear sets, skill sets, and passive specs.</p>
          </div>
          <button className="button button-primary" type="button" onClick={openCharacterDialogFromActivePob} disabled={!selectedLeague || !activePobBuild}>
            <UserRound size={15} /> Create character from ACTIVE PoB
          </button>
          <div className="settings-inline-note" role="status">
            {!selectedLeague
              ? "Select or create a league before adding a character."
              : activePobBuild
                ? `Source: ${activePobBuild.name} · ${activePobBuild.source.importState} PoB import. Review all copied fields before saving.`
                : "No supported ACTIVE PoB is available in this profile. Import one from the Builds workspace first."}
          </div>
          <p className="modal-small-note">This creates a local snapshot from build data the player imported. It does not fetch live character state from GGG or prove the game character still matches the PoB.</p>
        </section>
        <section className="settings-section stash-snapshot-import" aria-label="League stash snapshot">
          <div>
            <span className="section-kicker">SELECTED LEAGUE STASH</span>
            <h2>Import a local stash snapshot</h2>
            <p>Until this app has an approved OAuth client, use a player-authored JSON snapshot to give the route planner local item counts for gear goals and crafting materials. It stays on this device and is never uploaded.</p>
          </div>
          <div className="stash-snapshot-actions">
            <button
              className="button button-primary"
              type="button"
              disabled={!selectedLeague}
              onClick={() => { setStashImportMessage(null); stashSnapshotFileInputRef.current?.click(); }}
            >
              <FolderOpen size={14} /> Import stash JSON
            </button>
            <button className="button button-outline" type="button" disabled={!selectedLeague} onClick={() => void downloadStashSnapshotTemplate()}>
              <ArrowDownToLine size={14} /> Save JSON template
            </button>
            {selectedLeagueStash && (
              <button className="text-link" type="button" onClick={clearLeagueStashSnapshot}>Remove this snapshot</button>
            )}
            <input
              data-testid="stash-snapshot-input"
              ref={stashSnapshotFileInputRef}
              className="sr-only"
              type="file"
              accept=".json,application/json"
              onChange={(event) => void browserStashSnapshotChosen(event)}
            />
          </div>
          {selectedLeagueStash ? (
            <div className="stash-snapshot-status" role="status">
              <strong>{selectedLeagueStash.items.length} item {selectedLeagueStash.items.length === 1 ? "type" : "types"} · {selectedLeagueStash.coverage} coverage</strong>
              <span>{selectedLeagueStash.sourceFile} · imported {new Date(selectedLeagueStash.importedAt).toLocaleString()}</span>
              <details className="stash-snapshot-items">
                <summary>Review first {Math.min(20, selectedLeagueStash.items.length)} item counts</summary>
                <ul>
                  {selectedLeagueStash.items.slice(0, 20).map((item) => (
                    <li key={item.name + ":" + (item.baseType ?? "")}>
                      <span>{item.name}{item.baseType && item.baseType !== item.name ? " · " + item.baseType : ""}</span>
                      <strong>× {item.quantity}</strong>
                    </li>
                  ))}
                </ul>
                {selectedLeagueStash.items.length > 20 && <small>Showing 20 of {selectedLeagueStash.items.length}; all validated counts are used by the route planner.</small>}
              </details>
            </div>
          ) : (
            <div className="stash-snapshot-status is-empty" role="status">
              <strong>{selectedLeague ? "No stash snapshot for " + selectedLeague.name : "Select a league first"}</strong>
              <span>League stash snapshots are kept separate from each character.</span>
            </div>
          )}
          {stashImportMessage && (
            <div className={"stash-import-message stash-import-" + stashImportMessage.kind} role="status">
              {stashImportMessage.text}
            </div>
          )}
          <p className="modal-small-note">The template uses the SSF Companion schema, not a direct GGG API response. “Partial” means unlisted items are unknown; choose “complete” only when the file covers all stash tabs you want counted. Only exact supplied names, base types, and tags can match route items.</p>
        </section>
        <section className="settings-section atlas-progress-import" aria-label="League Atlas progress snapshot">
          <div>
            <span className="section-kicker">LEAGUE ATLAS PROGRESS</span>
            <h2>Import an in-game Atlas progress report</h2>
            <p>In PoE 1, run <code>/atlaspassives</code> and paste the English summary. Preview the point totals before saving them to the selected league. The app keeps normalized counts and source labels only; it does not read game files or turn labels into farming advice.</p>
            <button className="text-link" type="button" onClick={() => void openTrustedLink("https://www.pathofexile.com/forum/view-thread/3251063")}>GGG patch notes for /atlaspassives <ExternalLink size={13} /></button>
          </div>
          <label className="settings-input-label" htmlFor="atlas-progress-report">/atlaspassives report</label>
          <textarea
            id="atlas-progress-report"
            value={atlasProgressInput}
            onChange={(event) => {
              setAtlasProgressInput(event.target.value);
              setAtlasProgressDraft(null);
              setAtlasProgressMessage(null);
            }}
            rows={7}
            maxLength={64_000}
            placeholder={'132 total Atlas Passive Skill points (120 allocated)\n100/100 Bonus Objectives\n5/5 from Maven\'s Invitation: The Atlas'}
            disabled={!selectedLeague}
          />
          <div className="stash-snapshot-actions">
            <button className="button button-outline" type="button" onClick={previewAtlasProgressReport} disabled={!selectedLeague || !atlasProgressInput.trim()}>
              Preview report
            </button>
            {atlasProgressDraft?.leagueId === selectedLeagueId && (
              <button className="button button-primary" type="button" onClick={saveAtlasProgressReport}>
                Confirm and save to league
              </button>
            )}
            {selectedLeagueAtlasProgress && (
              <button className="text-link" type="button" onClick={clearLeagueAtlasProgress}>Remove report</button>
            )}
          </div>
          {atlasProgressDraft?.leagueId === selectedLeagueId && (
            <div className="stash-snapshot-status" role="region" aria-label="Atlas progress preview">
              <strong>{atlasProgressDraft.report.totalPoints} Atlas points earned · {atlasProgressDraft.report.allocatedPoints} allocated</strong>
              {atlasProgressDraft.report.sources.length > 0 ? (
                <ul className="atlas-progress-sources">
                  {atlasProgressDraft.report.sources.map((source) => (
                    <li key={source.label}><span>{source.label}</span><strong>{source.completed}/{source.total}</strong></li>
                  ))}
                </ul>
              ) : <span>No source rows were recognized; only the total and allocated counts will be saved.</span>}
              <span>These are league-scoped counts from pasted text. They do not identify allocated Atlas nodes or select an Atlas farming strategy.</span>
            </div>
          )}
          {selectedLeagueAtlasProgress && (
            <div className="stash-snapshot-status" role="status">
              <strong>{selectedLeagueAtlasProgress.totalPoints} Atlas points earned · {selectedLeagueAtlasProgress.allocatedPoints} allocated</strong>
              <span>League report imported {new Date(selectedLeagueAtlasProgress.importedAt).toLocaleString()} · {selectedLeagueAtlasProgress.sources.length} source counts retained</span>
            </div>
          )}
          {atlasProgressMessage && (
            <div className={"stash-import-message stash-import-" + atlasProgressMessage.kind} role="status">
              {atlasProgressMessage.text}
            </div>
          )}
          <p className="modal-small-note">The report's original text is not persisted. Source labels are shown for review only; changes to GGG's output format will be reported as unsupported instead of guessed.</p>
        </section>
        <section className="settings-section">
          <div>
            <span className="section-kicker">BUILD SOURCE REQUESTS</span>
            <h2>Pobb.in contact</h2>
            <p>Pobb.in asks integrations to identify the app and include maintainer contact information. This is sent only with a build-link request.</p>
          </div>
          <label className="settings-input-label" htmlFor="pobb-contact">Public contact URL or email</label>
          <input
            id="pobb-contact"
            type="text"
            value={pobbContact}
            onChange={(event) => setPobbContact(event.target.value)}
            placeholder={GITHUB_ISSUES_URL}
            autoComplete="off"
          />
          <button className="text-link" type="button" onClick={() => void openTrustedLink(GITHUB_ISSUES_URL)}>
            Contact or report an issue on GitHub <ExternalLink size={13} />
          </button>
          <div className="settings-inline-note"><Check size={14} />{pobbContact.trim() ? "Contact saved on this device." : "Pobb.in URL imports will ask for this before sending a request."}</div>
        </section>
        <section className="local-data-section">
          <div><Settings2 size={18} /><strong>Local profile data</strong></div>
          <p>{leagues.length} league{leagues.length === 1 ? "" : "s"} · {characters.length} character{characters.length === 1 ? "" : "s"} · {savedBuilds.length} build{savedBuilds.length === 1 ? "" : "s"} · {savedAtlasTrees.length} Atlas tree{savedAtlasTrees.length === 1 ? "" : "s"}</p>
          <span>Stored in this app's local data folder. No sign-in is required to use build import or priority analysis.</span>
        </section>
        <p className="notice-text">This product isn't affiliated with or endorsed by Grinding Gear Games in any way.</p>
      </div>
    );
  }

  function renderAtlasTreesPage() {
    const leagueTrees = selectedLeagueId
      ? savedAtlasTrees.filter((tree) => tree.leagueId === selectedLeagueId)
      : [];
    return (
      <div className="secondary-page atlas-page">
        <header className="page-intro">
          <h1>Atlas trees</h1>
          <p>Keep target-farm Atlas setups with their league. Import public GGG share links now; account snapshots can be connected after this app has an approved public OAuth client.</p>
        </header>
        {renderContextControls()}
        <AtlasTreesPage
          league={selectedLeague}
          trees={leagueTrees}
          dataset={atlasTreeDataset}
          onImport={saveAtlasTree}
          onLoadDataset={setAtlasTreeDataset}
          onRemove={removeAtlasTree}
          onOpenShare={(url) => void openTrustedLink(url)}
        />
      </div>
    );
  }

  function renderPage() {
    if (page === "Loot filter") return renderPriorityWorkspace();
    if (page === "Builds") return renderBuildsPage();
    if (page === "Progression route") return renderProgressionRoutePage();
    if (page === "Atlas trees") return renderAtlasTreesPage();
    return renderAccountPage();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="brand-glyph" aria-hidden="true"><span /></span>
          <span>SSF Companion</span>
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div className="nav-group" role="group" aria-label={group.accessibleName} key={group.label}>
              <span className="nav-group-label" aria-hidden="true">{group.label}</span>
              {group.pages.map((item) => {
                const Icon = PAGE_ICONS[item];
                const shortcut = String(NAV_SHORTCUT_PAGES.indexOf(item) + 1);
                return (
                  <button type="button" key={item} className={page === item ? "nav-item is-active" : "nav-item"} aria-current={page === item ? "page" : undefined} aria-keyshortcuts={`Control+Shift+${shortcut}`} title={`Ctrl+Shift+${shortcut}`} onClick={() => setPage(item)}>
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item}</span>
                    <kbd className="nav-shortcut" aria-hidden="true">{shortcut}</kbd>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="nav-shortcut-help"><span>Switch pages</span><span><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>1–5</kbd></span></div>
          <div className="local-indicator"><span /> Local profile</div>
          <span>{appVersion === "Source preview" ? appVersion : `v${appVersion}`}</span>
        </div>
      </aside>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{pageAnnouncement}</div>
      <div className="sr-only route-selection-announcement" role="status" aria-live="polite" aria-atomic="true">{routeSelectionAnnouncement}</div>
      <div className="sr-only route-plan-announcement" role="status" aria-live="polite" aria-atomic="true">{routePlanAnnouncement}</div>
      <div className="sr-only route-diagnosis-announcement" role="status" aria-live="polite" aria-atomic="true">{routeDiagnosisAnnouncement}</div>
      <main id="main-content" className={`app-content${toast ? " app-content-has-toast" : ""}`} tabIndex={-1}>
        {renderPage()}
        {toast && (
          <div className="toast-dock">
            <div className="toast-message" role="status">{toast}</div>
            <button className="toast-dismiss" type="button" aria-label="Dismiss notification" onClick={() => {
              (routePageHeadingRef.current ?? document.getElementById("main-content"))?.focus({ preventScroll: true });
              setToast("");
              requestAnimationFrame(() => {
                if (routePageScrollRef.current) routePageScrollRef.current.scrollTop = 0;
                const main = document.getElementById("main-content");
                if (main) main.scrollTop = 0;
                window.scrollTo(0, 0);
              });
            }}><X size={16} /></button>
          </div>
        )}
      </main>

      {dialog === "connect" && (
        <Modal title="PoE account sync" onClose={() => setDialog(null)}>
          <div className="modal-callout"><CircleHelp size={18} /><p>SSF Companion does not have an approved GGG OAuth client yet, so account sync is not configured. GGG accepts registration requests by email and says review can take time; its docs reject low-effort or AI-written requests.</p></div>
          <p>Until a public client is approved and added, use local build, character, stash, and Atlas imports. Build planning does not require an account connection.</p>
          <p className="modal-small-note">The app does not ask for your PoE password, session cookie, or game files.</p>
          <a className="text-link modal-external-link" href="https://www.pathofexile.com/developer/docs" onClick={(event) => { event.preventDefault(); void openTrustedLink("https://www.pathofexile.com/developer/docs"); }}>
            Read GGG developer docs <ExternalLink size={14} />
          </a>
        </Modal>
      )}

      {dialog === "build-review" && pendingBuildImport && (
        <Modal
          title="Review imported build"
          width="wide"
          onClose={cancelBuildReview}
          returnFocusToRef={buildReviewReturnFocusRef}
          footer={
            <>
              <button className="button button-quiet" type="button" onClick={cancelBuildReview}>Cancel</button>
              <button className="button button-primary" type="button" onClick={confirmBuildReview} disabled={!pendingBuildRole}>
                {pendingBuildRole
                  ? selectedCharacter && selectedLeague
                    ? `Save as ${pendingBuildRole}`
                    : `Use ${pendingBuildRole} this session`
                  : "Choose a role to continue"}
              </button>
            </>
          }
        >
          <p>{selectedCharacter && selectedLeague
            ? `Check what the source provided. This build will be saved to your local profile under ${selectedLeague.name} → ${selectedCharacter.name}.`
            : "Check what the source provided. No character is selected, so this build will stay in this session only. Choose a league and character to save it in your local profile."}</p>
          <dl className="manifest-review-facts">
            <div><dt>Build</dt><dd>{pendingBuildImport.manifest.name}</dd></div>
            <div><dt>Source</dt><dd>{sourceLabel(pendingBuildImport.rawSourceKind)}</dd></div>
            <div><dt>Class</dt><dd>{pendingBuildImport.manifest.ascendancy ?? pendingBuildImport.manifest.className ?? "Not included in this import"}</dd></div>
            <div><dt>Main skill</dt><dd>{pendingBuildImport.manifest.skills?.mainSkillName ?? "Not included in this import"}</dd></div>
            <div><dt>Equipment</dt><dd>{pendingBuildImport.manifest.equippedItems?.length ?? pendingBuildImport.manifest.equipmentSets?.[0]?.equippedItems.length ?? 0} imported item record(s)</dd></div>
            <div><dt>Passive specs</dt><dd>{pendingBuildImport.manifest.passiveSpecs?.length ?? 0} imported spec(s)</dd></div>
            <div><dt>PoB calculation</dt><dd>{pendingBuildImport.manifest.calculationSnapshot
              ? `Path of Building Community ${pendingBuildImport.manifest.calculationSnapshot.engineVersion}${pendingBuildImport.manifest.calculationSnapshot.treeDataVersion ? ` · tree ${pendingBuildImport.manifest.calculationSnapshot.treeDataVersion.replaceAll("_", ".")}` : ""}`
              : pendingBuildImport.calculationNotice ?? "Not included in this import"}</dd></div>
            <div className="manifest-review-source"><dt>Reference</dt><dd>{pendingBuildImport.reference ?? "No external reference"}</dd></div>
          </dl>
          {pendingBuildImport.warnings.length > 0 && (
            <section className="manifest-review-warnings" aria-label="Import warnings">
              <h3>Review these warnings</h3>
              <ul>{pendingBuildImport.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
            </section>
          )}
          <fieldset className="build-role-review">
            <legend>Choose one role</legend>
            {ROLE_LABELS.map((role) => (
              <label className="build-role-choice" key={role}>
                <input
                  type="radio"
                  name="pending-build-role"
                  value={role}
                  checked={pendingBuildRole === role}
                  onChange={() => setPendingBuildRole(role)}
                  data-dialog-initial-focus={role === "ACTIVE" ? "true" : undefined}
                />
                <span><strong>{role}</strong><small>{role === "ACTIVE" ? "The build you are playing now." : role === "NEXT" ? "A planned build; it supports transition planning." : "A saved idea for later; it does not drive the current route."}</small></span>
              </label>
            ))}
          </fieldset>
          <p className="modal-small-note">No role is preselected. Unknown or missing fields stay unknown; the app does not infer live character state from a PoB.</p>
        </Modal>
      )}

      {dialog === "league" && (
        <Modal
          title="Add a local league"
          onClose={() => setDialog(null)}
          footer={<><button className="button button-quiet" type="button" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit" form="league-form">Add league</button></>}
        >
          <form id="league-form" className="modal-form" onSubmit={createLeague}>
            <label htmlFor="league-name">League name</label>
            <input id="league-name" value={leagueNameInput} onChange={(event) => setLeagueNameInput(event.target.value)} placeholder="e.g., Solo Self-Found league" data-dialog-initial-focus="true" maxLength={80} required />
            <p>League selection comes before character selection because shared stash data belongs to the league.</p>
          </form>
        </Modal>
      )}

      {dialog === "character" && (
        <Modal
          title={characterPobDraft ? "Create character from ACTIVE PoB" : "Add a local character"}
          onClose={() => { setDialog(null); setCharacterPobDraft(null); }}
          footer={<><button className="button button-quiet" type="button" onClick={() => { setDialog(null); setCharacterPobDraft(null); }}>Cancel</button><button className="button button-primary" type="submit" form="character-form">{characterPobDraft ? "Create local snapshot" : "Add character"}</button></>}
        >
          <form id="character-form" className="modal-form" onSubmit={createCharacter}>
            {characterPobDraft && (
              <div className="modal-callout">
                <CircleHelp size={18} />
                <p>This is a local snapshot linked to the imported {sourceLabel(characterPobDraft.sourceKind)} build. Review the fields below; the selected stage came from PoB level and may need correction. {characterPobDraft.importState === "partial" ? "The source import was partial, so inspect its parse warnings and manifest before relying on it." : "Equipment, all named skill/equipment sets, and passive specs remain in the linked build manifest."}</p>
              </div>
            )}
            <label htmlFor="character-name">Character name</label>
            <input id="character-name" value={characterNameInput} onChange={(event) => setCharacterNameInput(event.target.value)} placeholder="e.g., WinterOrbDyl" data-dialog-initial-focus="true" maxLength={48} required />
            <div className="form-two-columns">
              <div><label htmlFor="character-class">Class</label><select id="character-class" value={characterClassInput} onChange={(event) => setCharacterClassInput(event.target.value)} required><option value="">Choose class</option>{["Ranger", "Marauder", "Witch", "Duelist", "Templar", "Shadow", "Scion"].map((className) => <option key={className}>{className}</option>)}</select></div>
              <div><label htmlFor="character-level">Level</label><input id="character-level" type="number" min="1" max="100" value={characterLevelInput} onChange={(event) => setCharacterLevelInput(event.target.value)} required /></div>
            </div>
            <label htmlFor="character-stage">Current progression stage · confirm</label>
            <select id="character-stage" value={characterStageInput} onChange={(event) => setCharacterStageInput(event.target.value as ProgressionStage)}>
              {STAGE_OPTIONS.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
            </select>
            <p>Saved under <strong>{selectedLeague?.name ?? "the selected league"}</strong>. PoB facts are retained as a build snapshot, not refreshed from GGG.</p>
          </form>
        </Modal>
      )}

      {filterAuditModalOpen && filterAuditWithCustomizer && (
        <Modal title="FilterBlade rule audit" width="wide" onClose={closeFilterAudit} footer={
          <>
            <button className="button button-outline" type="button" onClick={() => void loadPublicFilterBladeOptions()} disabled={filterBladeOptionsFetching || filterBladeOptionsImporting}>
              <ArrowDownToLine size={14} /> {filterBladeOptionsFetching ? "Loading public labels…" : filterBladeOptions ? "Refresh public labels" : "Load current public labels"}
            </button>
            <button className="button button-outline" type="button" onClick={() => void openFilterBladeOptions()} disabled={filterBladeOptionsFetching || filterBladeOptionsImporting}>
              <FolderOpen size={14} /> {filterBladeOptionsImporting ? "Reading local file…" : "Load local options file"}
            </button>
            <button className="button button-outline" type="button" onClick={previewFilterPriorityCopy} disabled={!filterAudit?.sourceContent}>
              <FileCode2 size={14} /> Preview prioritized copy
            </button>
            <button className="button button-quiet" type="button" onClick={closeFilterAudit}>Done</button>
            <button className="button button-primary" type="button" onClick={() => { exportContent("markdown"); closeFilterAudit(); }}>Export handoff with audit</button>
          </>
        }>
          <input ref={filterBladeOptionsInputRef} className="sr-only" type="file" accept=".options,.txt,text/plain" onChange={(event) => void browserFilterBladeOptionsFileChosen(event)} />
          <div className="modal-callout filter-audit-callout"><CircleHelp size={18} /><p>This is a read-only local audit. It does not modify or upload your filter. Matches are candidate BaseType mentions: the audit lists other rule lines but does not evaluate them, and it does not open files named by Import rules. Load current PoE 1 customizer labels from NeverSink&rsquo;s public assets, or choose a local <code>CustomizerDefault.options</code> file. Only labels for exact rule IDs found in this filter are added.</p></div>
          <div className="filter-audit-summary">
            <div><span>FILE</span><strong>{filterAuditWithCustomizer.sourceFile}</strong></div>
            <div><span>ACTIVE RULES</span><strong>{filterAuditWithCustomizer.activeRuleCount.toLocaleString()}</strong></div>
            <div><span>IMPORTS NOT FOLLOWED</span><strong>{filterAuditWithCustomizer.importCount.toLocaleString()}</strong></div>
          </div>
          {filterAuditWithCustomizer.customizerOptions && <div className="filterblade-options-status" role="status">
            <div><strong>Customizer labels loaded from {filterAuditWithCustomizer.customizerOptions.sourceFile}</strong><span>{filterAuditWithCustomizer.customizerOptions.indexedRuleCount.toLocaleString()} exact rule IDs indexed · {filterAuditWithCustomizer.targets.flatMap((target) => target.rules).filter((rule) => rule.customizerRule).length.toLocaleString()} candidate rule references labeled</span></div>
            <p>Only literal QuickUI entries were read. {filterAuditWithCustomizer.customizerOptions.unmappedQuickUiCalls.toLocaleString()} generated or unsupported entries were not named; {filterAuditWithCustomizer.customizerOptions.duplicateRuleIds.length.toLocaleString()} duplicate IDs were withheld. Public labels may differ from the version or saved settings for your filter.</p>
            <button className="text-link" type="button" onClick={() => void openTrustedLink("https://github.com/NeverSinkDev/FilterBlade-Public-Assets/blob/main/FbPoe1Configs/CustomizerDefault.options")}>Open the FilterBlade public options file <ExternalLink size={12} /></button>
          </div>}
          <div className="filter-audit-targets">
            {filterAuditWithCustomizer.targets.map((target, targetIndex) => (
              <section className="filter-audit-target" key={`${target.item}-${target.baseType ?? "unknown"}-${targetIndex}`}>
                <header>
                  <div><strong>{target.item}</strong><span>{target.baseType ?? "Base type not available in this build goal"}</span></div>
                  <span className={`filter-audit-status audit-${target.status}`}>
                    {target.status === "base_unknown" ? "NEEDS BASE TYPE" : target.status === "no_reference" ? "NO BASETYPE MENTION" : `${target.rules.length} CANDIDATE ${target.rules.length === 1 ? "RULE" : "RULES"}`}
                  </span>
                </header>
                {target.status === "no_reference" && <p className="filter-audit-empty">No literal BaseType mention was found in active rules in this file. Broader item-class rules and imported filters are outside this audit.</p>}
                {target.status === "base_unknown" && <p className="filter-audit-empty">This plan target has no known base type to compare. Review it by item name in your existing FilterBlade setup.</p>}
                {target.rules.map((rule) => (
                  <article className="filter-audit-rule" key={`${rule.order}-${rule.line}`}>
                    <div className="filter-audit-rule-head">
                      <div><strong>{rule.effect}</strong><span>Rule {rule.order} · line {rule.line}</span></div>
                      {rule.filterBladeRuleId && <code>{rule.filterBladeRuleId}</code>}
                    </div>
                    {rule.customizerRule && <div className="filter-audit-detail filterblade-customizer-name"><span>FilterBlade Customizer control</span><strong>{rule.customizerRule.name}{rule.customizerRule.title && rule.customizerRule.title !== rule.customizerRule.name ? ` · ${rule.customizerRule.title}` : ""}</strong></div>}
                    <div className="filter-audit-detail">
                      <span>BaseType clauses</span>
                      <div className="filter-audit-code-list">
                        {rule.baseTypeClauses.map((clause, clauseIndex) => (
                          <div className="filter-audit-code-row" key={`${clause.text}-${clauseIndex}`}>
                            <b className={clause.relation === "exclude" ? "audit-exclude" : clause.mentionsTarget ? "audit-match" : "audit-context"}>
                              {clause.relation === "exclude" ? "EXCLUDE" : clause.mentionsTarget ? "MENTION" : "OTHER"}
                              {clause.exact ? " · EXACT" : ""}
                            </b>
                            <code>{clause.text}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                    {rule.otherRuleLines.length > 0 && <div className="filter-audit-detail"><span>Other conditions / rule lines</span><div className="filter-audit-code-list">{rule.otherRuleLines.map((line, lineIndex) => <code key={`${line}-${lineIndex}`}>{line}</code>)}</div></div>}
                    {rule.presentation.length > 0 && <div className="filter-audit-detail"><span>Existing presentation</span><div className="filter-audit-code-list">{rule.presentation.map((line, lineIndex) => <code key={`${line}-${lineIndex}`}>{line}</code>)}</div></div>}
                    {rule.continues && <span className="filter-audit-continue">CONTINUE · later rules can also apply</span>}
                  </article>
                ))}
              </section>
            ))}
          </div>
          <ul className="filter-audit-limitations">{filterAuditWithCustomizer.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul>
        </Modal>
      )}

      {filterPriorityCopy && (
        <Modal title="Prioritized filter copy" width="wide" onClose={() => setFilterPriorityCopy(null)} footer={
          <>
            <button className="button button-quiet" type="button" onClick={() => setFilterPriorityCopy(null)} disabled={filterPriorityCopySaving}>Cancel</button>
            <button className="button button-primary" type="button" onClick={() => void saveFilterPriorityCopy()} disabled={!filterPriorityCopy.content || filterPriorityCopySaving}>
              <ArrowDownToLine size={15} /> {filterPriorityCopySaving ? "Saving…" : "Save new .filter copy"}
            </button>
          </>
        }>
          <div className="modal-callout filter-copy-callout"><CircleHelp size={18} /><p>Keep and Consider targets with complete, exact-base Show rules are prepended to a new copy. Each rule reuses the source rule&rsquo;s conditions, colors, sounds, icons, and other directives. The selected source text follows unchanged. Rules match base types and copied conditions, so the same rule can apply to other items with that base. This copy has not been validated by GGG; review it in FilterBlade&rsquo;s simulator and in game before relying on it.</p></div>
          <div className="filter-copy-summary">
            <div><span>SOURCE FILTER</span><strong>{filterPriorityCopy.sourceFile}</strong></div>
            <div><span>ACTIVE SOURCE RULES</span><strong>{filterPriorityCopy.sourceRuleCount.toLocaleString()}</strong></div>
            <div><span>NEW PRIORITY RULES</span><strong>{filterPriorityCopy.addedRuleCount.toLocaleString()}</strong></div>
          </div>
          {!filterPriorityCopy.addedRuleCount && <p className="filter-audit-empty">No safe priority rule could be created from this file. Targets need a complete exact-BaseType Show rule with presentation directives.</p>}
          <div className="filter-copy-results">
            {filterPriorityCopy.targets.map((target, index) => (
              <article className="filter-copy-target" key={`${target.item}-${target.baseType ?? "unknown"}-${index}`}>
                <header>
                  <div><strong>{target.item}</strong><span>{target.baseType ?? "Base type unavailable"} · {target.recommendation.replace("_", " ")} · score {target.score}</span></div>
                  <span className={`filter-copy-status copy-${target.status}`}>{target.status.toUpperCase()}</span>
                </header>
                <p>{target.reason}</p>
                {target.block && <details><summary>Copied rule from source rule {target.sourceRuleOrder}</summary><pre><code>{target.block}</code></pre></details>}
              </article>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
