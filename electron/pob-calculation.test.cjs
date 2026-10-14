const assert = require("node:assert/strict");
const { deflateSync } = require("node:zlib");
const { test } = require("node:test");
const {
  calculatePobBuild,
  decodePobXmlInput,
  parseHeadlessOutput,
  resolveEnginePaths,
  PINNED_ENGINE_VERSION,
} = require("./pob-calculation.cjs");

const xml = "<PathOfBuilding><Build name=\"Test\"/></PathOfBuilding>";

test("decodes XML and fenced XML without retaining a PoB code", () => {
  assert.equal(decodePobXmlInput(xml), xml);
  assert.equal(decodePobXmlInput(`\`\`\`xml\n${xml}\n\`\`\``), xml);
  assert.equal(decodePobXmlInput("not a build"), undefined);
});

test("decodes compressed PoB code with an output-size limit", () => {
  const pobCode = deflateSync(Buffer.from(xml, "utf8")).toString("base64");
  assert.equal(decodePobXmlInput(pobCode), xml);
  assert.equal(decodePobXmlInput(`${pobCode.slice(0, 8)}!${pobCode.slice(9)}`), undefined);
});

test("keeps only finite, supported metrics from the versioned engine output", () => {
  const parsed = parseHeadlessOutput(`PoB startup log\nSSF_JSON:{"treeDataVersion":"3_29","metrics":{"life":4210,"hitDps":1500000,"fireResistance":75,"fireResistanceTotal":120,"mainSkillAreaOfEffectIncRed":37,"mainSkillHitChance":95.5,"mainSkillCritChance":50,"mainSkillActionRate":4.25,"lifeRegen":1250,"netLifeRegen":-120,"netEnergyShieldRegen":30,"netManaRegen":40,"lifeLeechRate":500,"energyShieldLeechRate":350,"manaLeechRate":80,"energyShieldRecharge":250,"blockChance":75,"blockChanceMax":75,"spellBlockChance":72,"spellBlockChanceMax":75,"futureInternalStat":900,"mana":"unknown"}}\n`);
  assert.deepEqual(parsed, {
    treeDataVersion: "3_29",
    metrics: {
      life: 4210,
      hitDps: 1500000,
      fireResistance: 75,
      fireResistanceTotal: 120,
      mainSkillAreaOfEffectIncRed: 37,
      mainSkillHitChance: 95.5,
      mainSkillCritChance: 50,
      mainSkillActionRate: 4.25,
      lifeRegen: 1250,
      netLifeRegen: -120,
      netEnergyShieldRegen: 30,
      netManaRegen: 40,
      lifeLeechRate: 500,
      energyShieldLeechRate: 350,
      manaLeechRate: 80,
      energyShieldRecharge: 250,
      blockChance: 75,
      blockChanceMax: 75,
      spellBlockChance: 72,
      spellBlockChanceMax: 75,
    },
  });
  const invalidAreaOfEffect = parseHeadlessOutput(`SSF_JSON:{"metrics":{"mainSkillAreaOfEffectIncRed":"unknown"}}\n`);
  assert.deepEqual(invalidAreaOfEffect.metrics, {});
  assert.equal(parseHeadlessOutput("no result"), undefined);
});

test("keeps a bounded, sanitized PoB damage breakdown without calculating a combined total", () => {
  const longLabel = "x".repeat(200);
  const damageBreakdown = [
    { name: "Summon Raging Spirit", dps: 12500, count: 20, skillPart: "Normal", trigger: "Manual", source: "Main link" },
    { name: longLabel, dps: 1500, count: 1, source: "y".repeat(200), internal: "discard" },
    { name: "Invalid DPS", dps: "unknown", count: 1 },
    { name: "Invalid count", dps: 100, count: 0 },
  ];
  const parsed = parseHeadlessOutput(`SSF_JSON:${JSON.stringify({ metrics: { hitDps: 500000 }, damageBreakdown, damageBreakdownTruncated: true })}\n`);

  assert.deepEqual(parsed.damageBreakdown, {
    entries: [
      { name: "Summon Raging Spirit", dps: 12500, count: 20, trigger: "Manual", skillPart: "Normal", source: "Main link" },
      { name: longLabel.slice(0, 160), dps: 1500, count: 1, source: "y".repeat(160) },
    ],
    truncated: true,
  });
  assert.equal("internal" in parsed.damageBreakdown.entries[1], false);
});

test("caps the PoB damage breakdown to 32 entries", () => {
  const damageBreakdown = Array.from({ length: 40 }, (_, index) => ({ name: `Skill ${index}`, dps: 100 + index, count: 1 }));
  const parsed = parseHeadlessOutput(`SSF_JSON:${JSON.stringify({ metrics: { hitDps: 1 }, damageBreakdown })}\n`);

  assert.equal(parsed.damageBreakdown.entries.length, 32);
  assert.equal(parsed.damageBreakdown.entries[31].name, "Skill 31");
  assert.equal(parsed.damageBreakdown.truncated, true);
});

test("resolves only an explicit local engine root or packaged resource path", () => {
  const fromEnvironment = resolveEnginePaths({ env: { SSF_POB_ENGINE_ROOT: "C:\\pob-engine", SSF_POB_LUAJIT_EXE: "C:\\luajit.exe" }, resourcesPath: "C:\\resources" });
  assert.equal(fromEnvironment.root, "C:\\pob-engine");
  assert.equal(fromEnvironment.executable, "C:\\luajit.exe");
  assert.equal(resolveEnginePaths({ env: {}, resourcesPath: "C:\\resources" }).root, "C:\\resources\\pob-engine");
  assert.equal(resolveEnginePaths({ env: {}, resourcesPath: undefined }), undefined);
});

test("reports an unconfigured calculation engine without blocking build imports", async () => {
  assert.deepEqual(await calculatePobBuild(xml, { env: {}, resourcesPath: undefined }), {
    status: "unavailable",
    reason: "engine_not_configured",
  });
});

test("accepts only the pinned PoB calculation engine version", async () => {
  const fs = require("node:fs/promises");
  const os = require("node:os");
  const path = require("node:path");
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "ssf-pob-version-test-"));
  try {
    await fs.mkdir(path.join(root, "src"), { recursive: true });
    await fs.mkdir(path.join(root, "runtime", "lua"), { recursive: true });
    await fs.writeFile(path.join(root, "src", "HeadlessWrapper.lua"), "", "utf8");
    await fs.writeFile(path.join(root, "manifest.xml"), `<PoBVersion><Version number="${PINNED_ENGINE_VERSION}" /></PoBVersion>`, "utf8");
    const result = await calculatePobBuild(xml, {
      env: { SSF_POB_ENGINE_ROOT: root, SSF_POB_LUAJIT_EXE: process.execPath },
      resourcesPath: undefined,
    });
    assert.deepEqual(result, { status: "unavailable", reason: "engine_failed" });

    await fs.writeFile(path.join(root, "manifest.xml"), "<PoBVersion><Version number=\"0.0.0\" /></PoBVersion>", "utf8");
    const unsupported = await calculatePobBuild(xml, {
      env: { SSF_POB_ENGINE_ROOT: root, SSF_POB_LUAJIT_EXE: process.execPath },
      resourcesPath: undefined,
    });
    assert.deepEqual(unsupported, { status: "unavailable", reason: "engine_version_unsupported" });
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
