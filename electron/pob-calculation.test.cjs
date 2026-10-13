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
  const parsed = parseHeadlessOutput(`PoB startup log\nSSF_JSON:{"treeDataVersion":"3_29","metrics":{"life":4210,"hitDps":1500000,"futureInternalStat":900,"mana":"unknown"}}\n`);
  assert.deepEqual(parsed, {
    treeDataVersion: "3_29",
    metrics: { life: 4210, hitDps: 1500000 },
  });
  assert.equal(parseHeadlessOutput("no result"), undefined);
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
