/** Compact calculations produced by Path of Building Community for an imported setup. */
export const POB_CALCULATED_METRICS = [
  "hitDps", "combinedDps", "damageOverTimeDps", "life", "energyShield", "mana", "effectiveHitPool",
  "physicalMaximumHit", "fireMaximumHit", "coldMaximumHit", "lightningMaximumHit", "chaosMaximumHit",
  "mainSkillHitChance", "mainSkillCritChance", "mainSkillActionRate",
  "lifeRegen", "netLifeRegen", "netEnergyShieldRegen", "netManaRegen", "lifeLeechRate", "energyShieldLeechRate", "manaLeechRate", "energyShieldRecharge",
  "armour", "evasion", "blockChance", "blockChanceMax", "spellBlockChance", "spellBlockChanceMax", "spellSuppressionChance", "fireResistance", "fireResistanceTotal",
  "coldResistance", "lightningResistance", "chaosResistance",
  "mainSkillAreaOfEffectIncRed",
] as const;

export type PobCalculatedMetric = (typeof POB_CALCULATED_METRICS)[number];

export const POB_CAPACITY_METRIC_PAIRS = [
  { metric: "blockChance", maximumMetric: "blockChanceMax" },
  { metric: "spellBlockChance", maximumMetric: "spellBlockChanceMax" },
] as const;

export type PobCapacityMetricPair = (typeof POB_CAPACITY_METRIC_PAIRS)[number];

export interface PobDamageBreakdownEntry {
  /** Display name copied from the pinned PoB output. */
  readonly name: string;
  /** PoB's value for this entry, before its separate count multiplier. */
  readonly dps: number;
  readonly count: number;
  readonly trigger?: string;
  readonly skillPart?: string;
  readonly source?: string;
}

export interface PobDamageBreakdown {
  readonly entries: readonly PobDamageBreakdownEntry[];
  readonly truncated: boolean;
}

interface PobCalculationSnapshotBase {
  readonly engine: "Path of Building Community";
  readonly engineVersion: string;
  /** PoB's latest available passive-tree version; not a claim about every game-data patch. */
  readonly treeDataVersion?: string;
  readonly calculatedAt: string;
  readonly scope: "imported_pob_configuration";
  readonly metrics: Partial<Record<PobCalculatedMetric, number>>;
}

/** Version 1 snapshots remain readable; version 2 adds bounded PoB Full DPS entries. */
export type PobCalculationSnapshot = PobCalculationSnapshotBase & (
  | { readonly schemaVersion: 1; readonly damageBreakdown?: never }
  | { readonly schemaVersion: 2; readonly damageBreakdown: PobDamageBreakdown }
);

export type PobCalculationUnavailableReason =
  | "engine_not_configured"
  | "engine_version_unsupported"
  | "invalid_build_input"
  | "engine_timeout"
  | "engine_failed";

export type PobCalculationResult =
  | { readonly status: "ready"; readonly snapshot: PobCalculationSnapshot }
  | { readonly status: "unavailable"; readonly reason: PobCalculationUnavailableReason };

export interface PobMetricDefinition {
  readonly key: PobCalculatedMetric;
  readonly label: string;
  readonly group: "Damage" | "Defenses" | "Resistances" | "Recovery" | "Execution";
  readonly unit?: "dps" | "percent" | "per_second";
  /** Source-profile threshold bounds; omitted metrics keep their established defaults. */
  readonly thresholdRange?: { readonly minimum: number; readonly maximum: number };
}

export const POB_METRIC_DEFINITIONS: readonly PobMetricDefinition[] = [
  { key: "hitDps", label: "Hit DPS", group: "Damage", unit: "dps" },
  { key: "combinedDps", label: "Combined DPS", group: "Damage", unit: "dps" },
  { key: "damageOverTimeDps", label: "Damage over time DPS", group: "Damage", unit: "dps" },
  {
    key: "mainSkillAreaOfEffectIncRed",
    label: "Main-skill increased/reduced Area of Effect",
    group: "Damage",
    unit: "percent",
    thresholdRange: { minimum: -1000, maximum: 1000 },
  },
  { key: "mainSkillHitChance", label: "Main-skill hit chance", group: "Damage", unit: "percent" },
  { key: "mainSkillCritChance", label: "Main-skill critical chance", group: "Damage", unit: "percent" },
  { key: "life", label: "Life", group: "Defenses" },
  { key: "energyShield", label: "Energy shield", group: "Defenses" },
  { key: "mana", label: "Mana", group: "Defenses" },
  { key: "effectiveHitPool", label: "Effective hit pool", group: "Defenses" },
  { key: "physicalMaximumHit", label: "Physical maximum hit", group: "Defenses" },
  { key: "fireMaximumHit", label: "Fire maximum hit", group: "Defenses" },
  { key: "coldMaximumHit", label: "Cold maximum hit", group: "Defenses" },
  { key: "lightningMaximumHit", label: "Lightning maximum hit", group: "Defenses" },
  { key: "chaosMaximumHit", label: "Chaos maximum hit", group: "Defenses" },
  { key: "energyShieldRecharge", label: "Energy-shield recharge", group: "Recovery", unit: "per_second" },
  { key: "lifeRegen", label: "Life regeneration", group: "Recovery", unit: "per_second" },
  { key: "energyShieldLeechRate", label: "Energy-shield leech rate", group: "Recovery", unit: "per_second" },
  { key: "lifeLeechRate", label: "Life leech rate", group: "Recovery", unit: "per_second" },
  { key: "manaLeechRate", label: "Mana leech rate", group: "Recovery", unit: "per_second" },
  { key: "netEnergyShieldRegen", label: "Net energy-shield regeneration", group: "Recovery", unit: "per_second" },
  { key: "netLifeRegen", label: "Net life regeneration", group: "Recovery", unit: "per_second" },
  { key: "netManaRegen", label: "Net mana regeneration", group: "Recovery", unit: "per_second" },
  { key: "mainSkillActionRate", label: "Main-skill action rate", group: "Execution", unit: "per_second" },
  { key: "armour", label: "Armour", group: "Defenses" },
  { key: "evasion", label: "Evasion", group: "Defenses" },
  { key: "blockChance", label: "Block chance", group: "Defenses", unit: "percent" },
  { key: "blockChanceMax", label: "Maximum block chance", group: "Defenses", unit: "percent" },
  { key: "spellBlockChance", label: "Spell block chance", group: "Defenses", unit: "percent" },
  { key: "spellBlockChanceMax", label: "Maximum spell block chance", group: "Defenses", unit: "percent" },
  { key: "spellSuppressionChance", label: "Spell suppression chance", group: "Defenses", unit: "percent" },
  { key: "fireResistance", label: "Fire resistance", group: "Resistances", unit: "percent" },
  { key: "fireResistanceTotal", label: "Uncapped fire resistance", group: "Resistances", unit: "percent" },
  { key: "coldResistance", label: "Cold resistance", group: "Resistances", unit: "percent" },
  { key: "lightningResistance", label: "Lightning resistance", group: "Resistances", unit: "percent" },
  { key: "chaosResistance", label: "Chaos resistance", group: "Resistances", unit: "percent" },
];

export function formatPobMetric(value: number, definition: PobMetricDefinition): string {
  const formatted = new Intl.NumberFormat("en", {
    maximumFractionDigits: definition.unit === "dps" || definition.unit === "per_second" ? 1 : definition.unit === "percent" ? 2 : 0,
  }).format(value);
  if (definition.unit === "percent") return `${formatted}%`;
  if (definition.unit === "per_second") return `${formatted}/s`;
  return formatted;
}

export function describePobCalculationUnavailable(reason: PobCalculationUnavailableReason): string {
  switch (reason) {
    case "engine_not_configured":
      return "The current preview does not include the local Path of Building runtime, so calculations are unavailable. Imported build facts and route planning remain available.";
    case "engine_version_unsupported":
      return "The configured local Path of Building version is not supported. Imported build facts remain available.";
    case "invalid_build_input":
      return "This import could not be decoded for local Path of Building calculations. Imported build facts remain available.";
    case "engine_timeout":
      return "Local Path of Building calculations timed out. Imported build facts remain available.";
    case "engine_failed":
      return "Local Path of Building calculations did not return supported summary metrics. Imported build facts remain available.";
  }
}
