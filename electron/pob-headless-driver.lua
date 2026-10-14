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
  mainSkillHitChance = "HitChance",
  mainSkillCritChance = "CritChance",
  mainSkillActionRate = "Speed",
  life = "Life",
  energyShield = "EnergyShield",
  mana = "Mana",
  effectiveHitPool = "TotalEHP",
  physicalMaximumHit = "PhysicalMaximumHitTaken",
  fireMaximumHit = "FireMaximumHitTaken",
  coldMaximumHit = "ColdMaximumHitTaken",
  lightningMaximumHit = "LightningMaximumHitTaken",
  chaosMaximumHit = "ChaosMaximumHitTaken",
  lifeRegen = "LifeRegen",
  netLifeRegen = "NetLifeRegen",
  netEnergyShieldRegen = "NetEnergyShieldRegen",
  netManaRegen = "NetManaRegen",
  lifeLeechRate = "LifeLeechRate",
  energyShieldLeechRate = "EnergyShieldLeechRate",
  manaLeechRate = "ManaLeechRate",
  energyShieldRecharge = "EnergyShieldRecharge",
  armour = "Armour",
  evasion = "Evasion",
  blockChance = "BlockChance",
  blockChanceMax = "BlockChanceMax",
  spellBlockChance = "SpellBlockChance",
  spellBlockChanceMax = "SpellBlockChanceMax",
  spellSuppressionChance = "EffectiveSpellSuppressionChance",
  fireResistance = "FireResist",
  fireResistanceTotal = "FireResistTotal",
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

-- Keep the selected main skill's increased/reduced AoE separate from PoB's
-- more/less multiplier in AreaOfEffectMod. Only expose it for area skills.
local mainSkill = build.calcsTab.mainEnv
  and build.calcsTab.mainEnv.player
  and build.calcsTab.mainEnv.player.mainSkill
if type(mainSkill) == "table"
  and type(mainSkill.skillData) == "table"
  and (mainSkill.skillData.radius ~= nil or mainSkill.skillData.radiusIsWeaponRange == true)
  and type(mainSkill.skillModList) == "table"
  and type(mainSkill.skillModList.Sum) == "function"
then
  local ok, value = pcall(function()
    return mainSkill.skillModList:Sum("INC", mainSkill.skillCfg, "AreaOfEffect")
  end)
  if ok and type(value) == "number" and value == value and value ~= math.huge and value ~= -math.huge then
    metrics.mainSkillAreaOfEffectIncRed = value
  end
end

local function boundedText(value)
  if type(value) ~= "string" or value == "" then return nil end
  return string.sub(value, 1, 160)
end

local damageBreakdown = {}
local damageBreakdownTruncated = false
local skillDps = sourceOutput.SkillDPS
if type(skillDps) == "table" then
  for _, entry in ipairs(skillDps) do
    if type(entry) == "table"
      and type(entry.dps) == "number" and entry.dps == entry.dps and entry.dps >= 0 and entry.dps < math.huge
      and type(entry.count) == "number" and entry.count == entry.count and entry.count > 0 and entry.count <= 1000000
    then
      local name = boundedText(entry.name)
      if name then
        if #damageBreakdown < 32 then
          local outputEntry = { name = name, dps = entry.dps, count = entry.count }
          local trigger = boundedText(entry.trigger)
          local skillPart = boundedText(entry.skillPart)
          local source = boundedText(entry.source)
          if trigger then outputEntry.trigger = trigger end
          if skillPart then outputEntry.skillPart = skillPart end
          if source then outputEntry.source = source end
          table.insert(damageBreakdown, outputEntry)
        else
          damageBreakdownTruncated = true
        end
      end
    end
  end
end

local result = {
  treeDataVersion = latestTreeVersion,
  metrics = metrics,
  damageBreakdown = damageBreakdown,
  damageBreakdownTruncated = damageBreakdownTruncated,
}
io.stdout:write("SSF_JSON:", require("dkjson").encode(result), "\n")
runCallback("OnExit")
