const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { inflateSync } = require("node:zlib");

const MAX_INPUT_BYTES = 1_500_000;
const MAX_XML_BYTES = 5_000_000;
const MAX_OUTPUT_BYTES = 2_000_000;
const PROCESS_TIMEOUT_MS = 45_000;
const PINNED_ENGINE_VERSION = "2.67.2";
const JSON_MARKER = "SSF_JSON:";
const MAX_DAMAGE_ENTRIES = 32;
const MAX_DAMAGE_ENTRY_TEXT_LENGTH = 160;
const METRIC_KEYS = new Set([
  "hitDps", "combinedDps", "damageOverTimeDps", "mainSkillHitChance", "mainSkillCritChance", "mainSkillActionRate",
  "life", "energyShield", "mana", "effectiveHitPool",
  "physicalMaximumHit", "fireMaximumHit", "coldMaximumHit", "lightningMaximumHit", "chaosMaximumHit",
  "lifeRegen", "netLifeRegen", "netEnergyShieldRegen", "netManaRegen", "lifeLeechRate", "energyShieldLeechRate", "manaLeechRate", "energyShieldRecharge",
  "armour", "evasion", "blockChance", "blockChanceMax", "spellBlockChance", "spellBlockChanceMax", "spellSuppressionChance", "fireResistance", "fireResistanceTotal",
  "coldResistance", "lightningResistance", "chaosResistance",
  "mainSkillAreaOfEffectIncRed",
]);

function unavailable(reason) {
  return { status: "unavailable", reason };
}

function decodePobXmlInput(rawInput) {
  if (typeof rawInput !== "string" || Buffer.byteLength(rawInput, "utf8") > MAX_INPUT_BYTES) return undefined;
  const input = rawInput.trim()
    .replace(/^```(?:text|xml|plaintext)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  if (/<PathOfBuilding\b[^>]*>[\s\S]*?<\/PathOfBuilding\s*>/i.test(input)) {
    return Buffer.byteLength(input, "utf8") <= MAX_XML_BYTES ? input : undefined;
  }

  const compact = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (compact.length < 24 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) return undefined;
  const unpadded = compact.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return undefined;
  const base64 = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);
  try {
    const xmlBytes = inflateSync(Buffer.from(base64, "base64"), { maxOutputLength: MAX_XML_BYTES });
    const xml = new TextDecoder("utf-8", { fatal: true }).decode(xmlBytes);
    return /<PathOfBuilding\b[^>]*>[\s\S]*?<\/PathOfBuilding\s*>/i.test(xml) ? xml : undefined;
  } catch {
    return undefined;
  }
}

function resolveEnginePaths({ env = process.env, resourcesPath = process.resourcesPath } = {}) {
  const root = env.SSF_POB_ENGINE_ROOT || (resourcesPath ? path.join(resourcesPath, "pob-engine") : undefined);
  if (!root) return undefined;
  return {
    root,
    runtime: path.join(root, "runtime"),
    source: path.join(root, "src"),
    executable: env.SSF_POB_LUAJIT_EXE || path.join(root, "bin", process.platform === "win32" ? "luajit.exe" : "luajit"),
  };
}

async function readEngineVersion(root) {
  try {
    const manifest = await fs.readFile(path.join(root, "manifest.xml"), "utf8");
    return /<Version\s+number=["']([^"']+)["']\s*\/>/i.exec(manifest)?.[1];
  } catch {
    return undefined;
  }
}

function parseHeadlessOutput(stdout) {
  const markerIndex = stdout.lastIndexOf(JSON_MARKER);
  if (markerIndex < 0) return undefined;
  const line = stdout.slice(markerIndex + JSON_MARKER.length).split(/\r?\n/, 1)[0];
  try {
    const parsed = JSON.parse(line);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !parsed.metrics || typeof parsed.metrics !== "object") return undefined;
    const metrics = {};
    for (const [key, value] of Object.entries(parsed.metrics)) {
      if (METRIC_KEYS.has(key) && typeof value === "number" && Number.isFinite(value)) metrics[key] = value;
    }
    const damageBreakdown = Array.isArray(parsed.damageBreakdown)
      ? {
          entries: parsed.damageBreakdown.slice(0, MAX_DAMAGE_ENTRIES).flatMap((entry) => {
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
            const name = typeof entry.name === "string" ? entry.name.trim().slice(0, MAX_DAMAGE_ENTRY_TEXT_LENGTH) : "";
            if (!name || typeof entry.dps !== "number" || !Number.isFinite(entry.dps) || entry.dps < 0) return [];
            if (typeof entry.count !== "number" || !Number.isFinite(entry.count) || entry.count <= 0 || entry.count > 1_000_000) return [];
            const textField = (value) => typeof value === "string" && value.trim()
              ? value.trim().slice(0, MAX_DAMAGE_ENTRY_TEXT_LENGTH)
              : undefined;
            return [{
              name,
              dps: entry.dps,
              count: entry.count,
              ...(textField(entry.trigger) ? { trigger: textField(entry.trigger) } : {}),
              ...(textField(entry.skillPart) ? { skillPart: textField(entry.skillPart) } : {}),
              ...(textField(entry.source) ? { source: textField(entry.source) } : {}),
            }];
          }),
          truncated: parsed.damageBreakdownTruncated === true || parsed.damageBreakdown.length > MAX_DAMAGE_ENTRIES,
        }
      : undefined;
    return {
      ...(typeof parsed.treeDataVersion === "string" ? { treeDataVersion: parsed.treeDataVersion } : {}),
      metrics,
      ...(damageBreakdown ? { damageBreakdown } : {}),
    };
  } catch {
    return undefined;
  }
}

function runHeadless({ xml, paths, driverPath, env, spawnProcess = spawn }) {
  const systemRoot = env.SystemRoot || env.WINDIR;
  const systemPath = systemRoot ? path.join(systemRoot, "System32") : "";
  const safeEnv = {
    CI: "1",
    LUA_PATH: `${path.join(paths.runtime, "lua", "?.lua")};${path.join(paths.runtime, "lua", "?", "init.lua")};${path.join(paths.source, "?.lua")};;`,
    LUA_CPATH: `${path.join(paths.runtime, "?.dll")};;`,
    PATH: [paths.runtime, systemPath].filter(Boolean).join(path.delimiter),
    ...(systemRoot ? { SystemRoot: systemRoot, WINDIR: systemRoot } : {}),
    ...(env.TEMP ? { TEMP: env.TEMP } : {}),
    ...(env.TMP ? { TMP: env.TMP } : {}),
  };
  const child = spawnProcess(paths.executable, [driverPath], {
    cwd: paths.source,
    env: safeEnv,
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  const output = [];
  let totalBytes = 0;
  let timedOut = false;
  let outputTooLarge = false;

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, PROCESS_TIMEOUT_MS);
    const collect = (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_OUTPUT_BYTES) {
        outputTooLarge = true;
        child.kill();
        return;
      }
      output.push(chunk);
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    child.stdin.on("error", () => undefined);
    child.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timeout);
      if (timedOut) return reject(Object.assign(new Error("PoB calculation timed out."), { code: "POB_TIMEOUT" }));
      if (outputTooLarge) return reject(Object.assign(new Error("PoB output exceeded the local limit."), { code: "POB_OUTPUT_LIMIT" }));
      const stdout = Buffer.concat(output).toString("utf8");
      if (code !== 0) return reject(new Error("PoB calculation process failed."));
      const parsed = parseHeadlessOutput(stdout);
      if (!parsed) return reject(new Error("PoB calculation returned no supported metrics."));
      resolve(parsed);
    });
    child.stdin.end(xml, "utf8");
  });
}

async function calculatePobBuild(rawInput, options = {}) {
  const env = options.env || process.env;
  const paths = resolveEnginePaths({ env, resourcesPath: options.resourcesPath });
  if (!paths) return unavailable("engine_not_configured");
  const xml = decodePobXmlInput(rawInput);
  if (!xml) return unavailable("invalid_build_input");

  let driverDirectory;
  try {
    await Promise.all([
      fs.access(paths.executable),
      fs.access(path.join(paths.source, "HeadlessWrapper.lua")),
      fs.access(path.join(paths.runtime, "lua")),
    ]);
    const engineVersion = await readEngineVersion(paths.root);
    if (!engineVersion) return unavailable("engine_not_configured");
    if (engineVersion !== PINNED_ENGINE_VERSION) return unavailable("engine_version_unsupported");
    const driver = await fs.readFile(path.join(__dirname, "pob-headless-driver.lua"), "utf8");
    driverDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "ssf-companion-pob-"));
    const driverPath = path.join(driverDirectory, "driver.lua");
    await fs.writeFile(driverPath, driver, "utf8");
    const output = await runHeadless({ xml, paths, driverPath, env, spawnProcess: options.spawnProcess || spawn });
    if (!Object.keys(output.metrics).length) return unavailable("engine_failed");
    return {
      status: "ready",
      snapshot: {
        schemaVersion: 2,
        engine: "Path of Building Community",
        engineVersion,
        ...(output.treeDataVersion ? { treeDataVersion: output.treeDataVersion } : {}),
        calculatedAt: (options.now || (() => new Date()))().toISOString(),
        scope: "imported_pob_configuration",
        metrics: output.metrics,
        damageBreakdown: output.damageBreakdown ?? { entries: [], truncated: false },
      },
    };
  } catch (error) {
    return unavailable(error?.code === "POB_TIMEOUT" ? "engine_timeout" : "engine_failed");
  } finally {
    if (driverDirectory) await fs.rm(driverDirectory, { recursive: true, force: true }).catch(() => undefined);
  }
}

module.exports = { calculatePobBuild, decodePobXmlInput, parseHeadlessOutput, resolveEnginePaths, PINNED_ENGINE_VERSION };
