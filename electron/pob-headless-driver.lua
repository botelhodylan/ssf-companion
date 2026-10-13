arg = {}
dofile("HeadlessWrapper.lua")

local xml = io.read("*a")
if not xml or #xml == 0 then
  error("No Path of Building XML was provided")
end

loadBuildFromXML(xml, "SSF Companion calculation")
build.calcsTab:BuildOutput()

local sourceOutput = build.calcsTab.mainOutput or {}
local metricNames = {
  hitDps = "TotalDPS",
  combinedDps = "CombinedDPS",
  damageOverTimeDps = "TotalDotDPS",
  life = "Life",
  energyShield = "EnergyShield",
  mana = "Mana",
  effectiveHitPool = "TotalEHP",
  physicalMaximumHit = "PhysicalMaximumHitTaken",
  fireMaximumHit = "FireMaximumHitTaken",
  coldMaximumHit = "ColdMaximumHitTaken",
  lightningMaximumHit = "LightningMaximumHitTaken",
  chaosMaximumHit = "ChaosMaximumHitTaken",
  armour = "Armour",
  evasion = "Evasion",
  blockChance = "BlockChance",
  spellBlockChance = "SpellBlockChance",
  spellSuppressionChance = "EffectiveSpellSuppressionChance",
  fireResistance = "FireResist",
  coldResistance = "ColdResist",
  lightningResistance = "LightningResist",
  chaosResistance = "ChaosResist",
}

local metrics = {}
for outputName, pobName in pairs(metricNames) do
  local value = sourceOutput[pobName]
  if type(value) == "number" and value == value and value ~= math.huge and value ~= -math.huge then
    metrics[outputName] = value
  end
end

local result = { treeDataVersion = latestTreeVersion, metrics = metrics }
io.stdout:write("SSF_JSON:", require("dkjson").encode(result), "\n")
runCallback("OnExit")
