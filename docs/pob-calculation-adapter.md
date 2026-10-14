# Local Path of Building calculation adapter

SSF Companion can use Path of Building Community's supported headless wrapper to calculate a compact summary from an imported PoB setup. The current adapter is pinned to **Path of Building Community v2.67.2** (commit `b32759ab0f31a1c8499a0d420cb0f0633d4fe478`), whose release includes PoE 3.29 support. The official project documents comprehensive offence/defence calculations and exposes `loadBuildFromXML` in its [`HeadlessWrapper.lua`](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/v2.67.2/src/HeadlessWrapper.lua).

## Runtime layout

The adapter runs only in the Electron main process. It expects an engine root containing the pinned PoB source/runtime layout and a compatible LuaJIT executable:

```text
<engine-root>/
  manifest.xml
  src/HeadlessWrapper.lua
  src/...
  runtime/lua/...
  runtime/*.dll
  bin/luajit.exe
```

For local development, set `SSF_POB_ENGINE_ROOT` to that root and optionally set `SSF_POB_LUAJIT_EXE` to the LuaJIT executable if it is outside `bin/`:

```powershell
$env:SSF_POB_ENGINE_ROOT = 'C:\path\to\pob-engine'
$env:SSF_POB_LUAJIT_EXE = 'C:\path\to\luajit.exe'
pnpm dev
```

The current Windows preview does not ship this engine, and the regular build does not download it. If the runtime is absent or its version is not exactly 2.67.2, build import continues and the review dialog explains that calculations are unavailable.

## Data and process boundaries

- XML or compressed PoB code is decoded in memory and sent to the local process through stdin. No network request is made for calculation.
- The adapter enforces input/output bounds and a 45-second process timeout. It exposes an allowlist of numeric summary metrics and at most 32 sanitized rows from PoB's Full DPS output; other calculator output is discarded. In addition to damage, defense, and resistance, the allowlist captures the selected main skill's hit/critical chance and action rate, gross and net life/ES/mana regeneration, life/ES/mana leech rates, ES recharge, and current plus maximum attack/spell block chance from PoB's version-pinned output when present. When the selected main skill has an area radius, `mainSkillAreaOfEffectIncRed` records `skillModList:Sum("INC", skillCfg, "AreaOfEffect")`. PoB's [`CalcOffence.lua`](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/v2.67.2/src/Modules/CalcOffence.lua) calculates `AreaOfEffectMod` from increased/reduced and more/less components separately, so the adapter exports only the modifier-pool sum for guide checks that specify increased/reduced AoE. The fire-resistance metrics distinguish capped `FireResist` from uncapped `FireResistTotal`, which PoB calculates before applying the resistance cap.
- Version 2 snapshots contain those metrics, the bounded damage-entry list (label, DPS, PoB count, and optional part/trigger/source labels), truncation state, engine version, latest available passive-tree version, and calculation time. Version 1 snapshots remain readable. Raw PoB code and XML are not part of profile storage, snapshot output, or logs.
- The route comparison labels each column with the imported active skill set/main skill and that snapshot's PoB version, tree version, and calculation date. When both snapshots report a metric, it shows their arithmetic difference without calling it an upgrade; recovery values and action rate are formatted per second, and chance differences are shown in percentage points. Narrow comparisons keep metric labels visible and expose a scroll cue. It does not yet expose every PoB configuration flag or report unsupported-mod details.
- An exact-build activity profile may compare one allowlisted metric or one exact named damage entry with its own source-backed threshold. Damage-entry checks must declare either per-instance DPS or DPS multiplied by PoB's count; the assessment shows that basis, PoB version, observed value, and threshold. Ambiguous, absent, legacy, or truncated-away entries remain unassessed. A profile must select the exact entry and interpretation; rows are never summed because PoB can report overlapping components. This narrow comparison does not make the rest of the profile ready or comfortable.
- A profile may compare gross `LifeRegen` with a source-given threshold separately from `NetLifeRegen`, which subtracts build degen. The `pob_metric_at_capacity` check supports only `blockChance`/`blockChanceMax` and `spellBlockChance`/`spellBlockChanceMax`; it requires both saved values and a positive maximum to pass. These pairs do not assess life gained on block or other recovery behavior. PoB reports current capped elemental resistance in `FireResist` etc.; the maximum-resistance cap is local to its calculation and is not part of this adapter's output, so it remains a player check.
- A profile may compare one allowlisted metric with a bounded inclusive range using `pob_metric_in_range`. Only checks that explicitly set `missingDataBehavior: "player_check"` fall back to manual review when the optional engine or metric is absent; other missing ranges remain unassessed. The Toxic Rain profile uses the selected main skill's increased/reduced AoE metric for its source-specific 37–43% mapping target. This compares the imported saved PoB setup and does not verify live character state, every skill-area component, or T16 comfort.
- The Pohx RF Chieftain 3.29 T16 guide-reference profile now compares 7,000+ Life, 1,000+ Life Regeneration, and attack/spell block chance against each PoB-reported maximum when data is available. Block recovery, maximum elemental resistance, and the other listed defense layers remain player-reviewed. The profile does not claim T16 comfort.
- The Pohx RF Chieftain pack uses `fireResistanceTotal` for its optional level-17 Righteous Fire switch condition. A below check opens a route checkpoint with the guide's two-Ruby-Ring suggestion and the PoE Wiki's starting Fire Resistance bench craft. The pack has no sourced method or odds for finding Ruby Rings. It also shows the guide's Fire Mastery and in-game sustain conditions as player checks. Older saved calculation snapshots without this metric remain unassessed until recalculated; the usual guide route starts RF around level 30.
- When an engine failure prevents a snapshot, the build stores only a typed reason such as `engine_not_configured` or `engine_timeout`. The route can then explain why metrics are absent while preserving the imported build facts.
- `ACTIVE` and target values describe saved PoB setups. They do not confirm live character state, item value, upgrade quality, or comfort for any activity.
- The breakdown exposes PoB output rows, not a complete semantic model of a build. The adapter does not yet report PoB's unsupported-mod status, and readiness rules must not treat these values as complete build understanding.
- Adding these general facts improves what can be compared for imported builds, but does not itself infer build archetype, encounter-specific uptime, item dependencies, or an SSF correction route. A profile must still source its own thresholds and link below checks to reviewed route data; missing or unsupported mechanics stay explicit.

## Distribution gate

PoB's main project is MIT-licensed, and its [`LICENSE.md`](https://github.com/PathOfBuildingCommunity/PathOfBuilding/blob/v2.67.2/LICENSE.md) also contains third-party license terms. Before a public SSF Companion download bundles the engine, review every shipped runtime component, include the applicable notices and corresponding source obligations, and validate the packaged runtime against representative PoB GUI calculations. Do not describe the engine as bundled until the portable executable actually contains it and that path has been tested.
