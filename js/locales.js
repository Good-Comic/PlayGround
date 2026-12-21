import { AGE_NAMES, BIOMES, BOONS, BUILDING_TYPES, CIVILIZATIONS, UNIT_TYPES, WAVES } from './data.js';
import { EVENT_MODULES } from './events.js';
import { content as zhHantContent, ui as zhHantUi } from './locales/zh-Hant.js';
import { content as zhHansContent, ui as zhHansUi } from './locales/zh-Hans.js';
import { content as jaContent, ui as jaUi } from './locales/ja.js';

export const LOCALE_META = {
  en: { label: 'English', short: 'EN' },
  'zh-Hant': { label: '繁體中文', short: '繁' },
  'zh-Hans': { label: '简体中文', short: '简' },
  ja: { label: '日本語', short: '日' },
};

const CAMP_NAMES = ['The Northern Pyres', 'The Red Camp', 'The Broken Causeway', 'The Sunken Fens'];
const TACTIC_LABELS = {
  ranged: 'Screen the Archers',
  cavalry: 'Brace the Line',
  tower: 'Sunder the Towers',
  map: 'Contest the Frontier',
  worker: 'Harry the Villagers',
};

function englishContent() {
  const out = {};
  for (const civ of CIVILIZATIONS) {
    out[`civ.${civ.id}.name`] = civ.name;
    out[`civ.${civ.id}.epithet`] = civ.epithet;
    out[`civ.${civ.id}.trait`] = civ.trait;
  }
  for (const biome of BIOMES) {
    out[`biome.${biome.id}.name`] = biome.name;
    out[`biome.${biome.id}.trait`] = biome.trait;
  }
  AGE_NAMES.forEach((name, index) => {
    if (index) out[`age.${index}`] = name;
  });
  for (const [id, def] of Object.entries(UNIT_TYPES)) {
    out[`unit.${id}.name`] = def.name;
    out[`unit.${id}.role`] = def.role;
    if (def.desc) out[`unit.${id}.desc`] = def.desc;
  }
  for (const [id, def] of Object.entries(BUILDING_TYPES)) {
    out[`building.${id}.name`] = def.name;
    if (def.shortName) out[`building.${id}.shortName`] = def.shortName;
    if (def.desc) out[`building.${id}.desc`] = def.desc;
  }
  BOONS.forEach((boon, index) => {
    out[`boon.${boon.id}.name`] = boon.name;
    out[`boon.${boon.id}.desc`] = boon.desc;
  });
  WAVES.forEach((wave, index) => {
    out[`wave.${index}.name`] = wave.name;
    out[`wave.${index}.sub`] = wave.sub;
  });
  for (const event of Object.values(EVENT_MODULES)) {
    out[`event.${event.id}.name`] = event.name;
    out[`event.${event.id}.desc`] = event.desc;
  }
  CAMP_NAMES.forEach((name, index) => { out[`camp.${index}`] = name; });
  for (const [id, label] of Object.entries(TACTIC_LABELS)) out[`tactic.${id}`] = label;
  return out;
}

const EN_UI = {
  'readback.selectOutside': "Select {count} out of range",
  'readback.selectOutsideHelp': "Select only currently selected soldiers outside their manual target’s range. Does not issue orders or move the attacking front line.",
  'recordedOrder.title': "Recorded obstruction",
  'recordedOrder.count': "Selected soldiers reported obstruction: {count}",
  'recordedOrder.select': "Select these {count}",
  'recordedOrder.history': "Retained failure records; this does not mean they are still stuck.",
  'recordedOrder.details': "Record details",
  'recordedOrder.reasons': "Last records: congestion {congested}; unreachable {unreachable}.",
  'recordedOrder.current': "For current status, see the order summary. You may select this group and adjust orders yourself.",

  'app.title': 'Age of Empires II: Riftwatch',
  'game.title': 'Age of Empires II: Riftwatch',
  'game.series': 'Age of Empires II:',
  'game.subtitle': 'Riftwatch',
  'game.kicker': 'AGE OF EMPIRES II',
  'brand.short': 'AOE II · RIFTWATCH',
  'a11y.battlefield': 'Age of Empires II: Riftwatch battlefield',
  'menu.lede': 'The Rift has opened. Ten raids stand between your people and the Confluence.',
  'menu.civ': 'Civilization',
  'menu.biome': 'Biome',
  'menu.language': 'Language',
  'menu.seed': 'Seed',
  'menu.seedPlaceholder': 'random',
  'menu.seedHint': 'Same seed, same frontier.',
  "rules.open": "Run rules",
  "rules.title": "This run",
  "rules.objective": "Protect the Town Center and survive all raids. These are the current standard campaign rules.",
  "difficulty.title": "Difficulty",
  "difficulty.easy": "Easy",
  "difficulty.normal": "Normal",
  "difficulty.hard": "Hard",
  "difficulty.hint": "Changes ordinary enemy numbers and preparation time; Boss attributes stay unchanged.",
  "difficulty.values": "Ordinary forces {forces}% · preparation {prep}%",
  "cycle.choose": "New Game+: keep up to 3 cards",
  "cycle.reset": "A new frontier resets resources, buildings and technology. A cavalry flank arrives at 25 seconds each wave.",
  "cycle.start": "Start New Game+",
  "cycle.label": "Cycle {cycle}",
  "cycle.modifier": "Cavalry flank: {count} at 25s",
  "selection.hintResource": "Select a villager, then right-click this resource to gather.",
  "rules.campaign": "Campaign",
  "rules.waves": "{count} raids · Boss raids: {boss}",
  "rules.population": "Population",
  "rules.caps": "Economy: {economic} · Military: {military}",
  "rules.limited": "up to {cap}, also limited by buildings",
  "rules.buildings": "capacity provided by completed buildings",
  "rules.aids": "Auto-stewards",
  "rules.aidValues": "Economy: {economy} · Military: {military}",
  "rules.on": "On",
  "rules.off": "Off",
  'menu.seedRandomize': 'Generate another seed',
  'menu.start': 'Start Game',
  'menu.howto': 'How to Play',
  'menu.continue': 'Continue',
  'menu.settings': 'Settings',
  'menu.gm': 'GM',
  'menu.factCivs': 'CIVILIZATIONS',
  'menu.factRaids': 'RAIDS',
  'menu.factBoons': 'BOONS',
  'menu.tipMove': 'to march',
  'menu.tipCommand': 'to command',
  'menu.tipHero': 'to lead the hero',
  'menu.seal': 'EST. 1152',
  'menu.quote': '“Where the worlds touch, someone must stand watch.”',
  'menu.quoteSource': '— The Confluence Chronicle',
  'menu.footerLeft': 'An original 2D real-time roguelite',
  'menu.footerRight': 'Stand watch at the Rift',
  'hud.sound': 'Sound',
  'hud.toggleSound': 'Toggle sound',
  'hud.economic': 'Eco',
  'hud.military': 'Mil',
  'hud.pause': 'Pause',
  'hud.pauseTitle': 'Pause (Space)',
  'resource.food': 'Food',
  'resource.wood': 'Wood',
  'resource.gold': 'Gold',
  'resource.stone': 'Stone',
  'resource.population': 'Population',
  'wave.kicker': 'WAVE {wave} OF {total}',
  'wave.upon': 'THE RAID IS UPON YOU',
  'wave.choose': 'Choose a boon',
  'wave.endures': 'RIFTWATCH ENDURES',
  'wave.confluence': 'The Confluence Is Yours',
  'wave.closes': 'THE RIFT CLOSES',
  'wave.lastHearth': 'The Last Hearth Fails',
  'wave.foeOne': '{count} FOE',
  'wave.foeMany': '{count} FOES',
  'objective.title': 'THE LAST MARCH',
  'objective.survive': 'Survive the raids',
  'objective.defend': 'Defend the Town Center',
  'objective.age': 'Current age',
  'age.researching': '{age} · {seconds}s',
  'objective.boons': 'Boons claimed',
  'objective.assist': 'Difficulty assist',
  'objective.assistOff': 'HAZARD OFF',
  'objective.lost': 'LOST',
  'intel.kicker': 'SCOUT REPORT · NEXT RAID',
  'intel.mainForce': 'Main force',
  'intel.event': 'Raid event',
  'intel.gates': 'Likely gates',
  'intel.hazard': 'Riftfall hazard reported · {gates}',
  'intel.assistDisabled': 'Riftfall hazard disabled at low Town Center health. The announced host is unchanged.',
  'intel.assistToast': 'Difficulty assist: riftfall hazard disabled. The announced host is unchanged.',
  'boss.kicker': 'WARLORD OF THE RIFT',
  'placement.place': 'Place',
  'placement.cancel': 'Cancel',
  'placement.building': 'building',
  'selection.title': "Lord's Retinue",
  'selection.emptySub': 'Select a unit or building',
  'selection.emptyStatClick': 'Click a unit',
  'selection.emptyStatDrag': 'drag to select',
  'selection.emptyHint': 'Right-click resources to gather · Right-click enemies to attack',
  'selection.groupTitle': '{count} warriors',
  'selection.groupSelected': 'Selected company',
  'selection.groupUnderArms': 'under arms',
  'selection.groupVillagers': 'villagers',
  'selection.groupHint': 'Drag to add more · Right-click to move · 1 stop · 2 hold',
  'selection.raising': 'Raising · {percent}%',
  'selection.yourRealm': 'Your realm',
  'selection.enemyStronghold': 'Enemy stronghold',
  'selection.hintDropoff': 'Training hall · Right-click raiders to defend',
  'selection.hintPop': 'Provides shelter and population',
  'selection.hintTownCenter': 'Advance your age here · Right-click raiders to defend',
  'selection.hintBuilding': 'Your command post',
  'selection.hintVillager': 'Right-click a resource to gather · Build with the commands above',
  'selection.hintHero': 'Tab or Control to take direct command · Q mark · E aegis',
  'selection.hintUnit': 'Right-click an enemy to attack · Right-click ground to march',
  'selection.counter.P': 'Strong against cavalry and elephants',
  'selection.counter.K': 'Strong against archers and horse archers',
  'selection.counter.C': 'Strong against siege and support',
  'selection.trainingProgress': 'Training {unit} · {seconds}s',
  'selection.hp': 'hp',
  'selection.pop': 'pop',
  'selection.atk': 'atk',
  'selection.range': 'range',
  'selection.armor': 'armor',
  'selection.melee': 'melee',
  'selection.training': 'Training:',
  'selection.carryType.food': 'food',
  'selection.carryType.wood': 'wood',
  'selection.carryType.gold': 'gold',
  'selection.carryType.stone': 'stone',
  'hud.idleWord': 'idle',
  'hud.idleTitle': 'Select idle villager (I)',
  'camera.march': 'march',
  'camera.zoom': 'zoom',
  'minimap.day': 'DAY {day}',
  'minimap.ally': 'Your realm',
  'minimap.foe': 'Raiders',
  'minimap.tip': 'Click to survey',
  'howto.kicker': 'THE WAR COUNCIL',
  'howto.title': 'How to Rule',
  'howto.close': 'Close',
  'howto.gatherTitle': 'Gather',
  'howto.gatherDesc': 'Select villagers and right-click trees, berries, gold, or stone. They haul every load back to the Town Center.',
  'howto.buildTitle': 'Build',
  'howto.buildDesc': 'With villagers selected, choose a structure from the command panel, then place it on open ground.',
  'howto.fightTitle': 'Fight',
  'howto.fightDesc': 'Select your soldiers and right-click a raider to attack. Idle troops defend themselves; towers rain arrows.',
  'howto.endureTitle': 'Endure',
  'howto.endureDesc': 'Survive ten raids. After each victory, claim one of three boons to shape your kingdom’s fate.',
  'howto.pan': 'pan',
  'howto.select': 'select',
  'howto.command': 'command',
  'howto.hero': 'control hero',
  'howto.marks': 'mark / aegis',
  'howto.panSuffix': ' / arrows — pan',
  'howto.selectSuffix': ' — select',
  'howto.commandSuffix': ' — command',
  'howto.heroSuffix': ' — control hero',
  'howto.marksSuffix': ' — mark / aegis',
  'howto.commandKeysSuffix': ' — commands · ',
  'howto.pauseSuffix': ' pause',
  'howto.play': 'To Arms',
  'pause.kicker': 'THE BATTLE WAITS',
  'pause.title': 'Paused',
  'pause.flavor': '“Hold the line. The Rift will settle.”',
  'pause.econTitle': 'Village steward',
  "pause.econDesc": "Assign idle villagers and spend food to train workers; build houses manually.",
  'pause.milTitle': 'War steward',
  'pause.milDesc': 'Auto-train soldiers and keep the barracks busy',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart Run',
  'pause.quit': 'Abandon to Menu',
  'pause.save': 'Save Run',
  'pause.settings': 'Settings',
  'pause.gm': 'GM Tools',
  'settings.kicker': 'THE WAR COUNCIL',
  'settings.title': 'Settings',
  'group.label': "Groups",
  'group.slot': "Group {slot}: {count} units",
  'group.hint': "Click selects; Ctrl+click stores; Shift adds; right-click clears group.",
  'settings.groups': "Control group buttons",
  'settings.groupsDesc': "Show clickable slots; keyboard group shortcuts remain available.",
  'settings.uiScale': 'UI text size',
  'settings.uiScaleDesc': 'Enlarges interface text; game speed and map zoom stay unchanged.',
  'order.attackMove': 'Attack-Move',
  'order.guard': 'Guard',
  'order.patrol': 'Patrol',
  'order.hint': 'Shift+A/G/P then click; Ctrl+1–9 store, Alt+1–9 recall.',
  'settings.flavor': 'Shape the pace of the campaign. Changes are saved for your next run.',
  'settings.speed': 'Game speed',
  'settings.speedDesc': 'Scales simulation time without changing combat math.',
  'settings.speedSlow': '0.75×',
  'settings.speedNormal': '1×',
  'settings.speedFast': '1.25×',
  'settings.speedFastest': '1.5×',
  'settings.reducedMotion': 'Reduce motion',
  'settings.reducedMotionDesc': 'Shorten interface transitions and decorative animation.',
  'settings.close': 'Return',
  'settings.reset': 'Reset to defaults',
  'gm.kicker': 'GAME MASTER',
  'gm.title': 'GM Tools',
  'gm.flavor': 'Testing controls only. GM actions are recorded for this run.',
  'gm.startNote': 'Resource grants apply when the next run starts. Combat controls require an active run.',
  'gm.grant': 'Grant resources',
  'gm.heal': 'Heal all',
  'gm.kill': 'Clear raiders',
  'gm.age': 'Advance age',
  'gm.wave': 'Skip wave',
  'gm.spawn': 'Spawn militia',
  'gm.close': 'Return',
  'boon.kicker': 'THE RAID IS BROKEN',
  'boon.title': 'Choose Your Boon',
  'boon.desc': 'One gift of the old kingdom. It will shape the raids to come.',
  'boon.claim': 'Claim Boon',
  'boon.reroll': 'Reroll · {cost} {gold}',
  'boon.rerollTooltip': 'Spend {cost} gold for a new hand of three cards.',
  'boon.hint': 'Press {keys} to choose',
  'boon.ownedNone': 'None yet',
  'boon.ownedSummary': 'Your boons ({count}/{max}): {names}',
  'boon.key': 'KEY {n}',
  'rarity.COMMON': 'COMMON',
  'rarity.RARE': 'RARE',
  'rarity.LEGENDARY': 'LEGENDARY',
  'rarity.LEGACY': 'LEGACY',
  'end.winKicker': '{biome} IS YOURS',
  'end.winTitle': '{civ} — {game}',
  'end.winDesc': '{count} raids broken beneath the banner of {civ}. The chronicles will remember this stand.',
  'end.lossKicker': 'THE RIFT CLOSES',
  'end.lossTitle': '{game} — The Last Hearth Fails',
  'end.lossDesc': 'The Town Center has fallen. Your kingdom returns to embers.',
  'end.raids': 'Raids survived',
  'end.kills': 'Raiders slain',
  'end.gathered': 'Resources gathered',
  'end.reign': 'Reign',
  'end.newRun': 'New Run',
  'end.menu': 'Return to Menu',
  'end.frontier': 'THE FRONTIER',
  'end.yourRealm': 'your realm',
  'status.gathering': 'Gathering {resource}',
  'status.hauling': 'Hauling to the Town Center',
  'status.building': 'Building {name}',
  'status.combat': 'In combat',
  'status.marching': 'Marching',
  'status.holding': 'Holding ground',
  'status.raider': 'Raider',
  'status.awaiting': 'Awaiting orders',
  'status.structure': 'structure',
  'tooltip.remaining': '{resource} · {count} remaining',
  'tooltip.hp': '{hp} / {max} HP',
  'tooltip.teamYou': 'Your realm',
  'tooltip.teamEnemy': 'Enemy',
  'resourceName.pine': 'Pine Stand',
  'resourceName.oak': 'Oak Stand',
  'resourceName.gold': 'Gold Vein',
  'resourceName.stone': 'Stone Outcrop',
  'resourceName.berry': 'Berry Bush',
  'resourceName.sheep': 'Sheep',
  'resourceName.resource': 'Resource',
  'resourceType.food': 'Food',
  'resourceType.wood': 'Wood',
  'resourceType.gold': 'Gold',
  'resourceType.stone': 'Stone',
  'resourceShort.food': 'F',
  'resourceShort.wood': 'W',
  'resourceShort.gold': 'G',
  'resourceShort.stone': 'S',
  'command.advance': 'Advance Age',
  'command.advanceTooltip': 'Advance to the {age} — {cost} · 20s/30s research',
  'command.advancing': 'Advancing',
  'command.advancingTooltip': 'Researching the {age}. Ready in {seconds}s.',
  'command.trainTooltip': 'Train {unit} — {cost} · {time}s',
  'command.buildTooltip': 'Build {name} — {cost} · {time}s',
  'command.buildPage': 'More',
  'command.buildPageTooltip': 'Show the next building page ({page}/{total})',
  'command.control': 'Control',
  'command.release': 'Release',
  'command.controlTooltip': 'Take direct control of the Riftwarden (Tab). WASD move · Q mark · E aegis.',
  'command.mark': 'Mark',
  'command.markTooltip': 'Mark a nearby enemy: your soldiers deal 10% more damage for 6s. Cooldown {seconds}s.',
  'command.aegis': 'Aegis',
  'command.aegisTooltip': 'Shield nearby soldiers for 60 damage for 5s. Cooldown {seconds}s.',
  'command.stop': 'Stop',
  'command.stopTooltip': 'Halt current orders (1)',
  'command.hold': 'Hold',
  'command.holdTooltip': 'Hold (2), then right-click to move. On arrival, attack enemies in range without chasing.',
  'portrait.warParty': 'War Party',
  'portrait.yourRealm': 'Your Realm',
  'portrait.raiderCamp': 'Raider Camp',
  'toast.intro': 'Ten raids stand between {civ} and the rift. Hold the Town Center.',
  'toast.heroReady': 'Your Riftwarden is ready. Press Tab for direct control, Q to mark, E for aegis.',
  'toast.stewardActive': 'An auto-steward is active. Your pause menu can turn aid on or off.',
  'toast.prototype': 'A Rift Prototype wakes beneath the keep.',
  'toast.heroGold': 'The Riftwarden waits for 100 gold to return.',
  'toast.heroReturn': 'The Riftwarden returns to the field.',
  'toast.bossStrike': '{name} calls down a rift strike. Move!',
  'toast.bossPhase': '{name} enters phase {stage}.',
  'toast.buildingComplete': '{name} completed.',
  'toast.rescue': 'The Rescue Writ burns. An elite is pulled back from death.',
  'toast.destroyed': '{name} destroyed!',
  'toast.heroFallen': 'The Riftwarden has fallen. They will return in 30 seconds if you hold.',
  'toast.converted': 'A raider rises under your banner.',
  'toast.bossBroken': '{name} is broken.',
  'toast.raidersApproach': 'Raiders approach from {gates}.',
  'toast.bossEntered': '{name} has entered the field.',
  'toast.enraged': 'The raid is enraged. They will not tire.',
  'toast.spoils': 'Raid broken. Spoils: +{food} food, +{wood} wood, +{gold} gold.',
  'toast.boonClaimed': 'Boon claimed: {name}.',
  'toast.rerollNeeds': 'Rerolling needs {cost} gold.',
  'toast.midBreak': 'Mid-campaign breather: 75 seconds to rebuild before the next raid.',
  'toast.duelWon': "Champion slain. Your hero gains a 60 shield.",
  'toast.notEnoughBuild': 'Not enough resources for {name}.',
  'toast.selectVillager': 'Select a villager to raise this structure.',
  'toast.cannotPlace': 'Cannot raise that structure here.',
  'toast.underConstruction': '{name} under construction.',
  'toast.imperial': 'Your realm has reached the Imperial Age.',
  'toast.advanceNeeds': 'Advancing needs {costs}.',
  'toast.ageResearch': 'Researching the {age} — {seconds}s. Protect the Town Center.',
  'toast.ageResearching': 'The age advance is already in progress ({seconds}s remaining).',
  'toast.ageEntered': 'The realm enters the {age}. Soldiers grow stronger.',
  'toast.heroMissing': 'The Riftwarden is not on the field.',
  'toast.markCooldown': 'Mark is ready in {seconds}s.',
  'toast.noMarkTarget': 'No raider within reach of the mark.',
  'toast.noEligibleAttackers': 'The selected units cannot attack that target.',
  'toast.guardInvalid': 'Choose another allied unit or building to guard.',
  'toast.moveWaitingForAlly': 'Waiting for friendly units to clear the way. The move order is still active.',
  'toast.moveAlternateEndpoint': 'Some units stopped short. Choose another destination.',
  'rally.unreachable': 'Rally point unreachable. Move the flag to accessible ground.',
  'rally.short': 'Unit stopped near the rally point. Check the flag.',
  'rally.kept': 'Invalid location. Previous rally point kept.',
  'toast.moveUnreachable': 'Some units could not reach the destination.',
  'toast.guardPartial': 'Villagers cannot guard; their current orders continue.',
  'toast.tacticalPartial': 'Villagers cannot follow this tactical order; their current orders continue.',
  'toast.marked': '{name} marked. Your soldiers deal 10% more damage to it for 6s.',
  'toast.aegisCooldown': 'Aegis is ready in {seconds}s.',
  'toast.aegisShields': 'Aegis shields {count} soldiers for 60 for 5s.',
  'toast.heroUnavailable': 'The Riftwarden is unavailable.',
  'toast.heroControl': 'Riftwarden under direct control: WASD move, Q mark, E aegis, Tab release.',
  'toast.controlReleased': 'Direct control released.',
  'toast.retreat': 'The Retreat Standard is raised. Your host is restored.',
  'toast.waveRetreat': 'Enemies begin orderly withdrawal. No kill rewards for retreating units.',
  'toast.waveCleanup': 'Wave cleanup complete. Remaining threats carry over.',
  'toast.bossExtensionWarning': 'The nemesis prepares a final stand. Extension in 30 seconds.',
  'toast.bossExtension': 'The nemesis calls reinforcements! Extension phase begins.',
  'toast.bossReinforcement': 'Reinforcement wave {count} arrives.',
  'toast.bossTimeout': 'The nemesis was not defeated in time.',
  'toast.demolishRefund': 'Building demolished. {pct}% refunded: {name}.',
  'toast.repairDelayed': 'Repair delayed. Wait 3 seconds after taking damage.',
  'toast.repairDelayed': 'Repair delayed. Wait 3 seconds after taking damage.',
  'toast.cancelRefund': 'Construction cancelled. {pct}% refunded: {name}.',
  'toast.cancelRefund': 'Construction cancelled. {pct}% refunded: {name}.',
  'toast.demolishRefund': 'Building demolished. {pct}% refunded: {name}.',
  'toast.saracenRepaid': 'Saracen loan repaid. Credit restored.',
  'toast.saracenDefault': 'Saracen loan defaulted. No further loans available.',
  'toast.saracenLoan': 'Saracen loan granted: 100 gold. Repay 115 next wave.',
  'toast.ottomanAmmo': 'Ammunition supply paid. Gunpowder reloads normal.',
  'toast.ottomanNoAmmo': 'Ammunition unpaid. Gunpowder reloads 15% slower.',
  'toast.spanishStun': 'Villager stuns enemy!',
  'toast.persianElephantTurn': 'War elephant turns slowly.',
  'toast.persianRepairCost': 'War elephant repairs cost more.',
  'toast.japaneseBlock': 'Attack blocked!',
  'biomeEvent.sidewindWarning': 'Crosswind approaching. Arrow speed will be reduced.',
  'biomeEvent.sidewind': 'Crosswind! Arrow speed reduced by 15%.',
  'biomeEvent.regrowthWarning': 'Forest regrowth beginning.',
  'biomeEvent.regrowth': 'Felled trees are regrowing.',
  'biomeEvent.sandstormWarning': 'Sandstorm approaching. Vision will be reduced.',
  'biomeEvent.sandstorm': 'Sandstorm! Vision reduced by 20%.',
  'biomeEvent.floodWarning': 'Flood warning. Lowland farms will pause.',
  'biomeEvent.flood': 'Flood! Lowland farms paused.',
  'biomeEvent.iceWarning': 'Ice cracking imminent.',
  'biomeEvent.iceCrack': 'Ice cracking! Units on ice take damage.',
  'biomeEvent.ashfallWarning': 'Ashfall imminent. Seek shelter.',
  'biomeEvent.ashfall': 'Ashfall! Environmental damage outside core radius.',
  'toast.elephantLocked': 'War elephants require a civilization or card that unlocks them.',
  'toast.notEnough': 'Not enough resources for {name}.',
  'toast.popLimit': 'Population limit reached. Raise more houses.',
  'toast.queueFull': 'Training queue is full.',
  'toast.noIdle': 'No idle villagers.',
  'toast.stewardEnabled': '{name} enabled.',
  'toast.stewardPaused': '{name} paused.',
  'toast.runSaved': 'Run saved.',
  'toast.runSaveFailed': 'Unable to save the run.',
  'toast.runLoaded': 'Run loaded.',
  'toast.noSave': 'No saved run to continue.',
  'toast.runLoadFailed': 'Unable to load the saved run.',
  'toast.gmNeedsRun': 'Start or continue a run to use GM tools.',
  'toast.gmGranted': 'Resources granted.',
  'toast.gmHealed': 'All friendly forces healed.',
  'toast.gmCleared': 'Raiders cleared.',
  'toast.gmAge': 'The realm enters the {age}.',
  'toast.gmWave': 'Wave skipped.',
  'toast.gmNoWave': 'Skip wave is available during a raid.',
  'toast.gmSpawned': 'Five militia have arrived.',
  'float.raised': '{name} raised',
  'steward.economy': 'Village steward',
  'steward.military': 'War steward',
};

const EN_CONTENT = englishContent();

function flattenContent(content) {
  const out = {};
  for (const [id, entry] of Object.entries(content.civ || {})) {
    for (const field of ['name', 'epithet', 'trait']) {
      if (entry[field] != null) out[`civ.${id}.${field}`] = entry[field];
    }
  }
  for (const [id, entry] of Object.entries(content.biome || {})) {
    for (const field of ['name', 'trait']) {
      if (entry[field] != null) out[`biome.${id}.${field}`] = entry[field];
    }
  }
  for (const [level, name] of Object.entries(content.age || {})) out[`age.${level}`] = name;
  for (const [id, entry] of Object.entries(content.unit || {})) {
    for (const field of ['name', 'role', 'desc']) {
      if (entry[field] != null) out[`unit.${id}.${field}`] = entry[field];
    }
  }
  for (const [id, entry] of Object.entries(content.building || {})) {
    for (const field of ['name', 'shortName', 'desc']) {
      if (entry[field] != null) out[`building.${id}.${field}`] = entry[field];
    }
  }
  for (const [id, entry] of Object.entries(content.boon || {})) {
    for (const field of ['name', 'desc']) {
      if (entry[field] != null) out[`boon.${id}.${field}`] = entry[field];
    }
  }
  for (const [index, entry] of Object.entries(content.wave || {})) {
    for (const field of ['name', 'sub']) {
      if (entry[field] != null) out[`wave.${index}.${field}`] = entry[field];
    }
  }
  for (const [id, entry] of Object.entries(content.event || {})) {
    for (const field of ['name', 'desc']) {
      if (entry[field] != null) out[`event.${id}.${field}`] = entry[field];
    }
  }
  (content.camp || []).forEach((name, index) => { out[`camp.${index}`] = name; });
  for (const [id, label] of Object.entries(content.tactic || {})) out[`tactic.${id}`] = label;
  return out;
}

const ZH_HANT_UI = zhHantUi;
const ZH_HANT_CONTENT = flattenContent(zhHantContent);
const ZH_HANS_UI = zhHansUi;
const ZH_HANS_CONTENT = flattenContent(zhHansContent);
const JA_UI = jaUi;
const JA_CONTENT = flattenContent(jaContent);

export const STRINGS = {
  en: { ...EN_UI, ...EN_CONTENT },
  'zh-Hant': { ...ZH_HANT_UI, ...ZH_HANT_CONTENT },
  'zh-Hans': { ...ZH_HANS_UI, ...ZH_HANS_CONTENT },
  ja: { ...JA_UI, ...JA_CONTENT },
};



const STANCES = {
  en: ['Aggressive', 'Defensive', 'Hold Position', 'Passive'],
  'zh-Hant': ['積極進攻', '防禦', '堅守位置', '被動'],
  'zh-Hans': ['积极进攻', '防御', '坚守位置', '被动'],
  ja: ['積極攻撃', '防御', '位置を維持', '非攻撃'],
};
for (const [locale, labels] of Object.entries(STANCES)) {
  ['aggressive', 'defensive', 'hold', 'passive'].forEach((key, i) => { STRINGS[locale][`stance.${key}`] = labels[i]; });
}

for (const [locale, label] of Object.entries({en:'Cycle stance: Aggressive / Defensive / Hold Position / Passive', 'zh-Hant':'切換姿態：積極進攻／防禦／堅守位置／被動', 'zh-Hans':'切换姿态：积极进攻／防御／坚守位置／被动', ja:'姿勢を切替：積極攻撃／防御／位置を維持／非攻撃'})) STRINGS[locale]['stance.cycle'] = label;

const CIV_TRAINING_TEXT={"en": ["Chu Ko Nu", "Repeating Crossbow", "Chinese repeating crossbow infantry. Third-shot bonus bolt; Archery Range, Feudal Age.", "Requires {age}", "More Troops"], "zh-Hant": ["諸葛弩兵", "連弩步兵", "中國連弩步兵，每第三次射擊追加弩箭；封建時代於射箭場訓練。", "需要{age}", "更多兵種"], "zh-Hans": ["诸葛弩兵", "连弩步兵", "中国连弩步兵，每第三次射击追加弩箭；封建时代于射箭场训练。", "需要{age}", "更多兵种"], "ja": ["連弩兵", "連弩歩兵", "中国の連弩歩兵。3射ごとに追加矢。封建時代から射手育成所で訓練。", "{age}が必要", "他の兵種"]};
for(const [locale,labels] of Object.entries(CIV_TRAINING_TEXT))['unit.chu_ko_nu.name','unit.chu_ko_nu.role','unit.chu_ko_nu.desc','training.ageRequired','training.page'].forEach((key,i)=>STRINGS[locale][key]=labels[i]);
const RALLY_TEXT={"en": ["Right-click passable ground or a resource to set rally point. New villagers gather at resource rallies.", "Clear Rally", "Choose passable ground or an available resource."], "zh-Hant": ["右鍵點擊可通行地面或資源以設定集結點；新村民會採集指定資源。", "清除集結點", "請選擇可通行地面或可用資源。"], "zh-Hans": ["右键点击可通行地面或资源设置集结点；新村民会采集指定资源。", "清除集结点", "请选择可通行地面或可用资源。"], "ja": ["通行可能な地面か資源を右クリックして集合地点を設定。新しい村人は指定資源を採集します。", "集合地点を解除", "通行可能な地面か利用可能な資源を選んでください。"]};
for(const [locale,labels] of Object.entries(RALLY_TEXT))['hint','clear','invalid'].forEach((key,i)=>STRINGS[locale]['rally.'+key]=labels[i]);

for(const [locale,label] of Object.entries({en:'Waiting for clear ground to deploy', 'zh-Hant':'等待可用空間部署', 'zh-Hans':'等待可用空间部署', ja:'配置できる空間を待っています'}))STRINGS[locale]['rally.spawnBlocked']=label;

const PLAYTEST_TEXT={en:['Playtest build','Known issues','Download Bug JSON','Close','Review exported diagnostics before sharing. No automatic upload.'],'zh-Hant':['測試版本','已知問題','下載 Bug JSON','關閉','分享前請檢查匯出資料；不會自動上傳。'],'zh-Hans':['测试版本','已知问题','下载 Bug JSON','关闭','分享前请检查导出数据；不会自动上传。'],ja:['テスト版','既知の問題','Bug JSONを保存','閉じる','共有前に診断情報を確認してください。自動送信しません。']};
for(const [locale,labels] of Object.entries(PLAYTEST_TEXT))['title','known','export','close','privacy'].forEach((key,i)=>STRINGS[locale]['playtest.'+key]=labels[i]);

const READINESS={en:['Verifying {done}/{total}…','Build verification failed'],'zh-Hant':['校驗資源 {done}/{total}…','版本校驗失敗'],'zh-Hans':['校验资源 {done}/{total}…','版本校验失败'],ja:['検証中 {done}/{total}…','ビルド検証に失敗']};
for(const [locale,v]of Object.entries(READINESS)){STRINGS[locale]['playtest.verifying']=v[0];STRINGS[locale]['playtest.blocked']=v[1];}

const STEWARD_TEXT={"en": ["Steward plans", "Manual orders take priority. Changes apply after saving; opening this panel pauses simulation.", "Reserve", "Idle", "Confirm", "Waiting for budget", "Constructing", "Unavailable / blocked", "Training", "Population limit", "Economy", "Gathering strategy", "Balanced", "Food first", "Wood first", "Gold first", "Stone first", "Custom", "Worker target", "Age advancement", "Manual", "Ask first", "Automatic", "Release idle workers to steward", "Building plans", "Counts include construction. Placement respects terrain, approach lanes and available workers. Zero means no automatic building.", "Building / unit", "Mode", "Target / maximum", "Priority / ratio", "Minimum workers", "Off", "Military production", "Army plan", "Counter visible enemies", "Defense first", "Each building overrides the global plan. Manual queues take priority. Resource reserves apply before automatic spending.", "Queue limit", "Apply changes, resume play, then reopen to confirm eligible proposals.", "Save plans", "Close without saving"], "zh-Hant": ["總管規劃", "手動命令優先。儲存後套用設定；開啟此面板會暫停模擬。", "預留", "待命", "等待確認", "等待預算", "施工中", "不可用／受阻", "訓練中", "人口已滿", "經濟", "採集策略", "均衡", "食物優先", "木材優先", "黃金優先", "石材優先", "自訂", "村民目標數", "時代升級", "手動", "先詢問", "自動", "將閒置村民交還總管", "建築計畫", "數量包含施工中建築。選址避開地形、進攻道路並檢查可用村民；零表示不自動建造。", "建築／兵種", "模式", "目標／上限", "優先級／比例", "最低村民數", "停用", "軍事生產", "全軍方案", "反制已見敵軍", "防守優先", "逐建築設定優先於全軍方案。手動佇列優先；所有自動支出先扣除預留。", "佇列上限", "儲存並繼續遊戲；條件達成後，重新開啟以確認提案。", "儲存規劃", "關閉不儲存"], "zh-Hans": ["总管规划", "手动命令优先。保存后应用设置；打开此面板会暂停模拟。", "预留", "待命", "等待确认", "等待预算", "施工中", "不可用／受阻", "训练中", "人口已满", "经济", "采集策略", "均衡", "食物优先", "木材优先", "黄金优先", "石材优先", "自定义", "村民目标数", "时代升级", "手动", "先询问", "自动", "将闲置村民交还总管", "建筑计划", "数量包含施工中建筑。选址避开地形、进攻道路并检查可用村民；零表示不自动建造。", "建筑／兵种", "模式", "目标／上限", "优先级／比例", "最低村民数", "停用", "军事生产", "全军方案", "反制已见敌军", "防守优先", "逐建筑设置优先于全军方案。手动队列优先；所有自动支出先扣除预留。", "队列上限", "保存并继续游戏；条件达成后，重新打开以确认提案。", "保存规划", "关闭不保存"], "ja": ["執事の計画", "手動命令を優先。保存後に設定を適用。この画面ではシミュレーションを一時停止します。", "確保資源", "待機", "確認待ち", "予算待ち", "建設中", "使用不可／経路障害", "訓練中", "人口上限", "経済", "採集方針", "均衡", "食料優先", "木材優先", "金優先", "石優先", "カスタム", "村人の目標数", "時代進化", "手動", "確認する", "自動", "待機中の村人を執事に戻す", "建設計画", "建設中も数に含みます。地形、進軍路、作業員を確認。ゼロは自動建設なし。", "建物／兵種", "モード", "目標／上限", "優先度／比率", "必要な村人数", "無効", "軍事生産", "軍全体の方針", "見えている敵への対抗", "防御優先", "建物別設定と手動キューを優先。自動支出の前に資源を確保します。", "キュー上限", "保存して再開し、条件達成後に再び開いて提案を確認します。", "計画を保存", "保存せず閉じる"]};
const STEWARD_KEYS=["title", "help", "reserve", "idle", "confirm", "budget", "building", "blocked", "training", "population", "economy", "gather", "balanced", "food", "wood", "gold", "stone", "custom", "villagers", "age", "manual", "ask", "auto", "release", "buildings", "buildHelp", "type", "mode", "max", "priority", "workers", "off", "military", "army", "counter", "defense", "milHelp", "queue", "confirmHelp", "apply", "close"];
for(const [locale,values]of Object.entries(STEWARD_TEXT))STEWARD_KEYS.forEach((key,i)=>STRINGS[locale]["steward."+key]=values[i]);

for(const [locale,label]of Object.entries({en:'Assign workers; configure building and age plans in Steward plans.', 'zh-Hant':'分派村民；於總管規劃設定建築與時代升級。','zh-Hans':'分派村民；在总管规划设置建筑与时代升级。',ja:'村人を配置。執事の計画で建設と時代進化を設定。'}))STRINGS[locale]['pause.econDesc']=label;

const CODEX_TEXT={"zh-Hant": {"codex.entry": "科技／圖鑑", "codex.title": "帝國科技與文明圖鑑", "codex.cards": "文明恩賜圖鑑", "codex.tech": "三系統科技樹", "codex.close": "關閉", "codex.viewCiv": "文明說明", "codex.currentCiv": "本局文明：{name}", "codex.theme": "功能", "codex.rarity": "稀有度", "codex.state": "狀態", "codex.all": "全部", "codex.overview": "全覽三張候選", "codex.allCards": "全部卡牌", "codex.zoomIn": "放大卡牌樹", "codex.zoomOut": "縮小卡牌樹", "codex.offered": "本次候選", "codex.owned": "已擁有", "codex.recommended": "文明建議", "codex.legend": "①②③ 本次候選 · ✓ 金色已擁有 · 藍邊文明建議 · 虛線僅為主題關聯，非研究前置；篩選仍保留候選。", "codex.panHelp": "拖曳空白處平移，捲動查看，Ctrl＋滾輪縮放", "codex.sharedPool": "全文明共用隨機池；建議不改機率，也不保證出現或額外疊加。", "codex.economy": "經濟與建設", "codex.infantry": "步兵與徵召", "codex.cavalry": "騎兵與士氣", "codex.ranged": "遠程與彈道", "codex.defense": "攻城與守禦", "codex.rift": "特種與裂境", "codex.military": "軍務總管", "codex.tactics": "戰術 AI", "codex.free": "免費控制，無研究費", "codex.control": "現有控制 · 已開放", "codex.prototype": "設計候選 · 尚未定案", "codex.undecided": "未批准，不能研究", "codex.researched": "已研究／已達成", "codex.researching": "研究中", "codex.available": "可研究", "codex.locked": "尚未滿足條件", "codex.cost": "實際費用", "codex.era": "參考時代分組", "codex.none": "正式開局", "codex.darkReference": "基礎／黑暗（展示層）", "codex.eraNote": "四層展示對照原型；本局正式時代為封建、城堡、帝王。基本控制免費開放，不受展示欄位鎖定；只有上方實線是正式時代前置。", "codex.controlHelp": "無付費研究或額外文明限制；功能沿用正式兵種、建築與視野規則。展示連線不建立新前置。", "codex.prototypeHelp": "僅展示附件設計候選。尚無正式費用、能力及前置批准；不可花費資源，也不會解鎖效果。", "codex.openPlans": "管理現有總管設定", "codex.researchAge": "依正式規則升級時代", "codex.ageDetail": "前置：{age}；需存活城心、足夠資源且沒有其他時代研究。正式研究時間 {seconds} 模擬秒。", "codex.advice.economy": "可配合採集、訓練或建設；請依卡牌的實際作用對象規劃。", "codex.advice.infantry": "步兵構築建議：只對卡牌明列的部隊與效果生效。", "codex.advice.cavalry": "可支援騎兵或部隊續戰；先確認此文明與目前規則可用的兵種。", "codex.advice.ranged": "遠程構築建議：依正式射擊與命中機制運作，不保證額外乘算。", "codex.advice.defense": "可配合守城、建築或攻城部隊；各卡作用範圍以完整效果為準。", "codex.advice.rift": "特殊或英雄構築建議；仍受卡牌所列條件與正式效果限制。", "codex.advice.shared": "這張卡供所有文明抽取；是否適合取決於目前部隊與構築。", "codex.advice.cavalryLimit": "此文明的現行規則限制騎兵；純騎兵增益可能沒有有效對象。", "codex.advice.boltCaution": "中國特性與此卡都涉及副箭；不保證額外疊加，不改既有規則，請依實際效果判斷。", "codex.tech.gather": "採集策略", "codex.tech.workers": "自動村民", "codex.tech.build": "初級建造", "codex.tech.ratios": "四資源配比", "codex.tech.reserves": "資源預留", "codex.tech.conditions": "條件建造", "codex.tech.reassign": "動態轉派", "codex.tech.autoage": "自動升時代", "codex.tech.dispatch": "施工調度", "codex.tech.masterplan": "經濟總規劃", "codex.tech.imperialreserve": "帝國儲備", "codex.tech.smarttown": "智能城鎮", "codex.tech.barracks": "軍營基礎", "codex.tech.range": "靶場管理", "codex.tech.stable": "馬廄管理", "codex.tech.perbuilding": "逐建築設定", "codex.tech.targets": "生產目標", "codex.tech.budget": "軍費預算", "codex.tech.replenish": "戰損補編", "codex.tech.unitupgrade": "兵種升級", "codex.tech.rally": "前線集結", "codex.tech.army": "全軍編制", "codex.tech.counter": "反制生產", "codex.tech.mobilize": "帝國動員", "codex.tech.acquire": "索敵基礎", "codex.tech.factions": "敵我辨識", "codex.tech.manual": "手動優先", "codex.tech.spearcounter": "槍騎克制", "codex.tech.cavalrycounter": "騎射克制", "codex.tech.leash": "有限追擊", "codex.tech.threat": "威脅評分", "codex.tech.formation": "陣型保持", "codex.tech.vision": "戰場視野", "codex.tech.coordination": "目標協同", "codex.tech.presets": "戰術預案", "codex.tech.command": "戰場統御", "codex.desc.gather": "設定四資源分工比例；總管只調派未鎖定工人，先交付攜帶資源。", "codex.desc.ratios": "設定四資源分工比例；總管只調派未鎖定工人，先交付攜帶資源。", "codex.desc.workers": "城心依人口、資源與目標數自動訓練村民，沿用正式費用及佇列。", "codex.desc.build": "設定自動、詢問或停用建築計畫，以及數量、工人、時代與優先級條件。", "codex.desc.conditions": "設定自動、詢問或停用建築計畫，以及數量、工人、時代與優先級條件。", "codex.desc.reserves": "只限制自動支出的實際資源；玩家手動支出優先，自動升級保留費用加庫存底線。", "codex.desc.budget": "只限制自動支出的實際資源；玩家手動支出優先，自動升級保留費用加庫存底線。", "codex.desc.reassign": "逐人重算採集缺額；空手且未鎖定工人採12模擬秒滯後，避免反覆轉派。", "codex.desc.autoage": "手動、先詢問或自動升級；使用正式城心、費用、研究時間及時代規則。", "codex.desc.dispatch": "其他可達村民可接手受困工人；每次最多12次尋路並保存續查位置。", "codex.desc.barracks": "需有完成且可用的對應生產建築；只生產文明與時代允許的正式兵種。", "codex.desc.range": "需有完成且可用的對應生產建築；只生產文明與時代允許的正式兵種。", "codex.desc.stable": "需有完成且可用的對應生產建築；只生產文明與時代允許的正式兵種。", "codex.desc.perbuilding": "逐建築設定合法兵種、權重、存活及排隊目標與佇列上限；手動佇列優先。", "codex.desc.targets": "逐建築設定合法兵種、權重、存活及排隊目標與佇列上限；手動佇列優先。", "codex.desc.replenish": "逐建築設定合法兵種、權重、存活及排隊目標與佇列上限；手動佇列優先。", "codex.desc.rally": "選取生產建築後右鍵設定合法地面或資源集結點；新村民可直接採集。", "codex.desc.army": "均衡、反制可見敵軍、防守與自訂編制；逐建築設定及手動命令優先。", "codex.desc.counter": "均衡、反制可見敵軍、防守與自訂編制；逐建築設定及手動命令優先。", "codex.desc.acquire": "依正式克制、距離、威脅、生命與冷卻評分；保留目標黏著、視野及不可達限制。", "codex.desc.threat": "依正式克制、距離、威脅、生命與冷卻評分；保留目標黏著、視野及不可達限制。", "codex.desc.factions": "友軍青色圓環、敵軍橙色菱形；大型單位有徽記，不改文明服飾或傷害。", "codex.desc.manual": "明確移動／攻擊優先；手動停止的村民保持鎖定，交還總管後才自動調派。", "codex.desc.spearcounter": "槍兵在合理索敵範圍內偏好騎兵，傷害沿用既有克制表，不擅自增加數值。", "codex.desc.cavalrycounter": "騎兵可優先追逐附近弓兵；不為遠方目標無條件離陣，不增加傷害倍率。", "codex.desc.leash": "防禦姿態、護衛、巡邏與攻擊移動沿用既有範圍及手動命令優先規則。", "codex.desc.vision": "玩家可見性與雙方偵測遵守戰爭迷霧；沙暴降低有效視野20%，持續20模擬秒。", "codex.desc.imperialreserve": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.mobilize": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.presets": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.command": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.formation": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.coordination": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.smarttown": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.masterplan": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.desc.unitupgrade": "附件中的進階設計示意，尚未實作為獨立正式科技。", "codex.keys": "1／2／3 聚焦 · Ctrl＋Enter 明確領取"}, "zh-Hans": {"codex.entry": "科技／图鉴", "codex.title": "帝国科技与文明图鉴", "codex.cards": "文明恩赐图鉴", "codex.tech": "三系统科技树", "codex.close": "关闭", "codex.viewCiv": "文明说明", "codex.currentCiv": "本局文明：{name}", "codex.theme": "功能", "codex.rarity": "稀有度", "codex.state": "状态", "codex.all": "全部", "codex.overview": "全览三张候选", "codex.allCards": "全部卡牌", "codex.zoomIn": "放大卡牌树", "codex.zoomOut": "缩小卡牌树", "codex.offered": "本次候选", "codex.owned": "已拥有", "codex.recommended": "文明建议", "codex.legend": "①②③ 本次候选 · ✓ 金色已拥有 · 蓝边文明建议 · 虚线仅为主题关联，非研究前置；筛选仍保留候选。", "codex.panHelp": "拖曳空白处平移，滚动查看，Ctrl＋滚轮缩放", "codex.sharedPool": "全文明共用随机池；建议不改概率，也不保证出现或额外叠加。", "codex.economy": "经济与建设", "codex.infantry": "步兵与征召", "codex.cavalry": "骑兵与士气", "codex.ranged": "远程与弹道", "codex.defense": "攻城与守御", "codex.rift": "特种与裂境", "codex.military": "军务总管", "codex.tactics": "战术 AI", "codex.free": "免费控制，无研究费", "codex.control": "现有控制 · 已开放", "codex.prototype": "设计候选 · 尚未定案", "codex.undecided": "未批准，不能研究", "codex.researched": "已研究／已达成", "codex.researching": "研究中", "codex.available": "可研究", "codex.locked": "尚未满足条件", "codex.cost": "实际费用", "codex.era": "参考时代分组", "codex.none": "正式开局", "codex.darkReference": "基础／黑暗（展示层）", "codex.eraNote": "四层展示对照原型；本局正式时代为封建、城堡、帝王。基本控制免费开放，不受展示栏位锁定；只有上方实线是正式时代前置。", "codex.controlHelp": "无付费研究或额外文明限制；功能沿用正式兵种、建筑与视野规则。展示连线不建立新前置。", "codex.prototypeHelp": "仅展示附件设计候选。尚无正式费用、能力及前置批准；不可花费资源，也不会解锁效果。", "codex.openPlans": "管理现有总管设置", "codex.researchAge": "依正式规则升级时代", "codex.ageDetail": "前置：{age}；需存活城心、足够资源且没有其他时代研究。正式研究时间 {seconds} 模拟秒。", "codex.advice.economy": "可配合采集、训练或建设；请依卡牌的实际作用对象规划。", "codex.advice.infantry": "步兵构筑建议：只对卡牌明列的部队与效果生效。", "codex.advice.cavalry": "可支援骑兵或部队续战；先确认此文明与当前规则可用的兵种。", "codex.advice.ranged": "远程构筑建议：依正式射击与命中机制运作，不保证额外乘算。", "codex.advice.defense": "可配合守城、建筑或攻城部队；各卡作用范围以完整效果为准。", "codex.advice.rift": "特殊或英雄构筑建议；仍受卡牌所列条件与正式效果限制。", "codex.advice.shared": "这张卡供所有文明抽取；是否适合取决于当前部队与构筑。", "codex.advice.cavalryLimit": "此文明的现行规则限制骑兵；纯骑兵增益可能没有有效对象。", "codex.advice.boltCaution": "中国特性与此卡都涉及副箭；不保证额外叠加，不改既有规则，请依实际效果判断。", "codex.tech.gather": "采集策略", "codex.tech.workers": "自动村民", "codex.tech.build": "初级建造", "codex.tech.ratios": "四资源配比", "codex.tech.reserves": "资源预留", "codex.tech.conditions": "条件建造", "codex.tech.reassign": "动态转派", "codex.tech.autoage": "自动升时代", "codex.tech.dispatch": "施工调度", "codex.tech.masterplan": "经济总规划", "codex.tech.imperialreserve": "帝国储备", "codex.tech.smarttown": "智能城镇", "codex.tech.barracks": "军营基础", "codex.tech.range": "靶场管理", "codex.tech.stable": "马厩管理", "codex.tech.perbuilding": "逐建筑设置", "codex.tech.targets": "生产目标", "codex.tech.budget": "军费预算", "codex.tech.replenish": "战损补编", "codex.tech.unitupgrade": "兵种升级", "codex.tech.rally": "前线集结", "codex.tech.army": "全军编制", "codex.tech.counter": "反制生产", "codex.tech.mobilize": "帝国动员", "codex.tech.acquire": "索敌基础", "codex.tech.factions": "敌我辨识", "codex.tech.manual": "手动优先", "codex.tech.spearcounter": "枪骑克制", "codex.tech.cavalrycounter": "骑射克制", "codex.tech.leash": "有限追击", "codex.tech.threat": "威胁评分", "codex.tech.formation": "阵型保持", "codex.tech.vision": "战场视野", "codex.tech.coordination": "目标协同", "codex.tech.presets": "战术预案", "codex.tech.command": "战场统御", "codex.desc.gather": "设置四资源分工比例；总管只调派未锁定工人，先交付携带资源。", "codex.desc.ratios": "设置四资源分工比例；总管只调派未锁定工人，先交付携带资源。", "codex.desc.workers": "城心依人口、资源与目标数自动训练村民，沿用正式费用及队列。", "codex.desc.build": "设置自动、询问或停用建筑计划，以及数量、工人、时代与优先级条件。", "codex.desc.conditions": "设置自动、询问或停用建筑计划，以及数量、工人、时代与优先级条件。", "codex.desc.reserves": "只限制自动支出的实际资源；玩家手动支出优先，自动升级保留费用加库存底线。", "codex.desc.budget": "只限制自动支出的实际资源；玩家手动支出优先，自动升级保留费用加库存底线。", "codex.desc.reassign": "逐人重算采集缺额；空手且未锁定工人采用12模拟秒滞后，避免反复转派。", "codex.desc.autoage": "手动、先询问或自动升级；使用正式城心、费用、研究时间及时代规则。", "codex.desc.dispatch": "其他可达村民可接手受困工人；每次最多12次寻路并保存续查位置。", "codex.desc.barracks": "需有完成且可用的对应生产建筑；只生产文明与时代允许的正式兵种。", "codex.desc.range": "需有完成且可用的对应生产建筑；只生产文明与时代允许的正式兵种。", "codex.desc.stable": "需有完成且可用的对应生产建筑；只生产文明与时代允许的正式兵种。", "codex.desc.perbuilding": "逐建筑设置合法兵种、权重、存活及排队目标与队列上限；手动队列优先。", "codex.desc.targets": "逐建筑设置合法兵种、权重、存活及排队目标与队列上限；手动队列优先。", "codex.desc.replenish": "逐建筑设置合法兵种、权重、存活及排队目标与队列上限；手动队列优先。", "codex.desc.rally": "选取生产建筑后右键设置合法地面或资源集结点；新村民可直接采集。", "codex.desc.army": "均衡、反制可见敌军、防守与自定义编制；逐建筑设置及手动命令优先。", "codex.desc.counter": "均衡、反制可见敌军、防守与自定义编制；逐建筑设置及手动命令优先。", "codex.desc.acquire": "依正式克制、距离、威胁、生命与冷却评分；保留目标黏着、视野及不可达限制。", "codex.desc.threat": "依正式克制、距离、威胁、生命与冷却评分；保留目标黏着、视野及不可达限制。", "codex.desc.factions": "友军青色圆环、敌军橙色菱形；大型单位有徽记，不改文明服饰或伤害。", "codex.desc.manual": "明确移动／攻击优先；手动停止的村民保持锁定，交还总管后才自动调派。", "codex.desc.spearcounter": "枪兵在合理索敌范围内偏好骑兵，伤害沿用既有克制表，不擅自增加数值。", "codex.desc.cavalrycounter": "骑兵可优先追逐附近弓兵；不为远方目标无条件离阵，不增加伤害倍率。", "codex.desc.leash": "防御姿态、护卫、巡逻与攻击移动沿用既有范围及手动命令优先规则。", "codex.desc.vision": "玩家可见性与双方侦测遵守战争迷雾；沙暴降低有效视野20%，持续20模拟秒。", "codex.desc.imperialreserve": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.mobilize": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.presets": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.command": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.formation": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.coordination": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.smarttown": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.masterplan": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.desc.unitupgrade": "附件中的进阶设计示意，尚未实作为独立正式科技。", "codex.keys": "1／2／3 聚焦 · Ctrl＋Enter 明确领取"}, "en": {"codex.entry": "Tech / Codex", "codex.title": "Empire Tech & Civilization Codex", "codex.cards": "Boon Codex", "codex.tech": "Three-System Tech Tree", "codex.close": "Close", "codex.viewCiv": "Civilization", "codex.currentCiv": "Playing: {name}", "codex.theme": "Theme", "codex.rarity": "Rarity", "codex.state": "State", "codex.all": "All", "codex.overview": "Fit all three offers", "codex.allCards": "All cards", "codex.zoomIn": "Zoom in", "codex.zoomOut": "Zoom out", "codex.offered": "Current offers", "codex.owned": "Owned", "codex.recommended": "Suggested", "codex.legend": "①②③ Offers · ✓ Gold: owned · Blue edge: suggested · Dashed theme links are not prerequisites. Filters retain offers.", "codex.panHelp": "Drag empty space to pan; scroll; Ctrl+wheel to zoom", "codex.sharedPool": "Shared random pool for every civilization. Advice changes no odds and guarantees neither offers nor extra stacking.", "codex.economy": "Economy & Building", "codex.infantry": "Infantry & Levies", "codex.cavalry": "Cavalry & Morale", "codex.ranged": "Ranged & Projectiles", "codex.defense": "Siege & Defense", "codex.rift": "Special & Rift", "codex.military": "War Steward", "codex.tactics": "Tactical AI", "codex.free": "Free control; no research fee", "codex.control": "Existing control · available", "codex.prototype": "Design candidate · unapproved", "codex.undecided": "Unapproved; cannot research", "codex.researched": "Researched / reached", "codex.researching": "Researching", "codex.available": "Available to research", "codex.locked": "Requirements not met", "codex.cost": "Actual cost", "codex.era": "Reference-era grouping", "codex.none": "Native start", "codex.darkReference": "Foundation / Dark (reference)", "codex.eraNote": "Four display tiers follow the reference. Native ages are Feudal, Castle and Imperial. Basic controls are free regardless of column; only the solid age chain is a real prerequisite.", "codex.controlHelp": "No paid research or extra civilization gate. Native unit, building and sight rules apply. Display associations add no prerequisites.", "codex.prototypeHelp": "Reference design candidate only. No approved fees, abilities or prerequisites; no resource spending or gameplay unlock.", "codex.openPlans": "Manage existing steward plans", "codex.researchAge": "Advance age under native rules", "codex.ageDetail": "Prerequisite: {age}; requires a living town center, enough resources and no ongoing age research. Native duration: {seconds} simulation seconds.", "codex.advice.economy": "May support economy, training or construction; follow the card’s actual affected targets.", "codex.advice.infantry": "Infantry build advice: applies only to the units and effects named on the card.", "codex.advice.cavalry": "May support cavalry or army sustain; check the civilization’s currently legal units.", "codex.advice.ranged": "Ranged build advice follows native firing and hit rules; extra multiplication is not guaranteed.", "codex.advice.defense": "May support defense, buildings or siege; the complete card effect defines its scope.", "codex.advice.rift": "Special/hero build advice remains subject to the card’s native conditions and effects.", "codex.advice.shared": "Available to every civilization; suitability depends on your actual army and build.", "codex.advice.cavalryLimit": "This civilization restricts cavalry; a cavalry-only bonus may have no eligible target.", "codex.advice.boltCaution": "China and this card both involve extra bolts. No extra stacking is promised; existing rules remain unchanged.", "codex.tech.gather": "Gathering strategy", "codex.tech.workers": "Automatic workers", "codex.tech.build": "Basic construction", "codex.tech.ratios": "Resource ratios", "codex.tech.reserves": "Resource reserves", "codex.tech.conditions": "Conditional building", "codex.tech.reassign": "Worker reassignment", "codex.tech.autoage": "Automatic ages", "codex.tech.dispatch": "Builder dispatch", "codex.tech.masterplan": "Economic masterplan", "codex.tech.imperialreserve": "Imperial reserves", "codex.tech.smarttown": "Smart town", "codex.tech.barracks": "Barracks basics", "codex.tech.range": "Archery management", "codex.tech.stable": "Stable management", "codex.tech.perbuilding": "Per-building plans", "codex.tech.targets": "Production targets", "codex.tech.budget": "Military reserves", "codex.tech.replenish": "Replenishment", "codex.tech.unitupgrade": "Unit upgrades", "codex.tech.rally": "Rally points", "codex.tech.army": "Army plans", "codex.tech.counter": "Counter production", "codex.tech.mobilize": "Imperial mobilization", "codex.tech.acquire": "Target acquisition", "codex.tech.factions": "Faction identity", "codex.tech.manual": "Manual priority", "codex.tech.spearcounter": "Spear vs cavalry", "codex.tech.cavalrycounter": "Cavalry vs archers", "codex.tech.leash": "Pursuit limits", "codex.tech.threat": "Threat scoring", "codex.tech.formation": "Formation keeping", "codex.tech.vision": "Battlefield sight", "codex.tech.coordination": "Target coordination", "codex.tech.presets": "Tactical plans", "codex.tech.command": "Battlefield command", "codex.desc.gather": "Configure four-resource ratios. Only unlocked workers are assigned; carried resources are delivered first.", "codex.desc.ratios": "Configure four-resource ratios. Only unlocked workers are assigned; carried resources are delivered first.", "codex.desc.workers": "Town-center worker training respects population, stock, target counts and native fees/queues.", "codex.desc.build": "Set automatic, ask or off building plans with count, worker, age and priority conditions.", "codex.desc.conditions": "Set automatic, ask or off building plans with count, worker, age and priority conditions.", "codex.desc.reserves": "Reserves constrain resources actually spent automatically. Manual spending takes priority; auto ages reserve fee plus stock floor.", "codex.desc.budget": "Reserves constrain resources actually spent automatically. Manual spending takes priority; auto ages reserve fee plus stock floor.", "codex.desc.reassign": "Recompute gathering deficits per worker; empty-handed unlocked workers use12-simulation-second hysteresis.", "codex.desc.autoage": "Manual, ask or automatic ages use native town-center, fee, research-time and age rules.", "codex.desc.dispatch": "Reachable villagers can replace blocked builders; at most12 path searches per call with a saved cursor.", "codex.desc.barracks": "Requires a completed usable producer; trains only units legal for the civilization and current age.", "codex.desc.range": "Requires a completed usable producer; trains only units legal for the civilization and current age.", "codex.desc.stable": "Requires a completed usable producer; trains only units legal for the civilization and current age.", "codex.desc.perbuilding": "Per-building legal units, weights, alive-plus-queued targets and queue caps; manual queues take priority.", "codex.desc.targets": "Per-building legal units, weights, alive-plus-queued targets and queue caps; manual queues take priority.", "codex.desc.replenish": "Per-building legal units, weights, alive-plus-queued targets and queue caps; manual queues take priority.", "codex.desc.rally": "Select a producer and right-click legal ground/resources to set rally; new workers can gather directly.", "codex.desc.army": "Balanced, visible-enemy counter, defense or custom plans; per-building settings and manual orders take priority.", "codex.desc.counter": "Balanced, visible-enemy counter, defense or custom plans; per-building settings and manual orders take priority.", "codex.desc.acquire": "Scores native counters, distance, threat, health and cooldown while preserving stickiness, sight and path limits.", "codex.desc.threat": "Scores native counters, distance, threat, health and cooldown while preserving stickiness, sight and path limits.", "codex.desc.factions": "Cyan allied circles and orange enemy diamonds, with large-unit badges; no outfit or damage change.", "codex.desc.manual": "Explicit movement/attack takes priority. Manually stopped workers stay locked until released to the steward.", "codex.desc.spearcounter": "Spears prefer cavalry within valid acquisition range; damage follows the existing counter table.", "codex.desc.cavalrycounter": "Cavalry can prefer nearby archers without unlimited pursuit or new damage multipliers.", "codex.desc.leash": "Defensive stance, guard, patrol and attack-move retain native ranges and manual-order priority.", "codex.desc.vision": "Player visibility and both teams’ detection obey fog; sandstorms reduce effective sight20% for20simulation seconds.", "codex.desc.imperialreserve": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.mobilize": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.presets": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.command": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.formation": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.coordination": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.smarttown": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.masterplan": "Advanced reference concept, not implemented as a separate native technology.", "codex.desc.unitupgrade": "Advanced reference concept, not implemented as a separate native technology.", "codex.keys": "1/2/3 focus · Ctrl+Enter explicitly claims"}, "ja": {"codex.entry": "技術・図鑑", "codex.title": "帝国技術・文明図鑑", "codex.cards": "恩恵図鑑", "codex.tech": "三系統技術ツリー", "codex.close": "閉じる", "codex.viewCiv": "文明の説明", "codex.currentCiv": "現在の文明：{name}", "codex.theme": "機能", "codex.rarity": "レア度", "codex.state": "状態", "codex.all": "すべて", "codex.overview": "候補3枚を一覧", "codex.allCards": "全カード", "codex.zoomIn": "拡大", "codex.zoomOut": "縮小", "codex.offered": "今回の候補", "codex.owned": "所持", "codex.recommended": "文明の提案", "codex.legend": "①②③ 候補・✓金色：所持・青枠：提案。点線はテーマの関連で研究条件ではありません。候補はフィルター後も表示。", "codex.panHelp": "余白をドラッグで移動、スクロール、Ctrl＋ホイールで拡大縮小", "codex.sharedPool": "全文明共通のランダムプール。提案で確率は変わらず、出現や追加の重複効果も保証しません。", "codex.economy": "経済・建設", "codex.infantry": "歩兵・徴募", "codex.cavalry": "騎兵・士気", "codex.ranged": "遠隔・弾道", "codex.defense": "攻城・防衛", "codex.rift": "特殊・裂境", "codex.military": "軍事執事", "codex.tactics": "戦術AI", "codex.free": "無料の操作・研究費なし", "codex.control": "実装済み・利用可能", "codex.prototype": "設計候補・未承認", "codex.undecided": "未承認・研究不可", "codex.researched": "研究・到達済み", "codex.researching": "研究中", "codex.available": "研究可能", "codex.locked": "条件未達成", "codex.cost": "実際の費用", "codex.era": "参考時代の分類", "codex.none": "正式な開始状態", "codex.darkReference": "基礎・暗黒（参考表示）", "codex.eraNote": "参考原型の4層表示。正式な時代は領主・城主・帝王です。基本操作は列に関係なく無料。上の実線の時代連鎖のみが正式な前提条件です。", "codex.controlHelp": "有料研究や追加文明制限はありません。正式な兵種・建物・視界規則に従い、表示の関連で新たな条件は追加しません。", "codex.prototypeHelp": "添付の設計候補のみ。費用・能力・前提条件は未承認で、資源消費も効果の解放もありません。", "codex.openPlans": "既存の執事設定を管理", "codex.researchAge": "正式規則で時代を進化", "codex.ageDetail": "前提：{age}。生存中の町の中心、必要資源、他の時代研究がないこと。正式研究時間は{seconds}シミュレーション秒。", "codex.advice.economy": "経済・訓練・建設を支援。実際の効果対象を確認してください。", "codex.advice.infantry": "歩兵構築の提案。カードに記載の部隊と効果にのみ適用。", "codex.advice.cavalry": "騎兵や継戦の支援。現在の文明と規則で利用できる兵種を確認。", "codex.advice.ranged": "遠隔構築の提案。正式な射撃・命中規則に従い、追加乗算は保証しません。", "codex.advice.defense": "防衛・建物・攻城を支援。適用範囲はカード全文を確認。", "codex.advice.rift": "特殊・英雄構築の提案。カード記載の条件と正式効果に従います。", "codex.advice.shared": "全文明が抽選対象。適性は実際の部隊と構築によります。", "codex.advice.cavalryLimit": "この文明は騎兵を制限。騎兵専用の強化は対象がいない場合があります。", "codex.advice.boltCaution": "中国特性とこのカードは追加矢に関係します。重複効果は保証せず、既存規則は変更しません。", "codex.tech.gather": "採集方針", "codex.tech.workers": "村人の自動訓練", "codex.tech.build": "基本建設", "codex.tech.ratios": "四資源の比率", "codex.tech.reserves": "資源確保", "codex.tech.conditions": "条件付き建設", "codex.tech.reassign": "作業員の再配置", "codex.tech.autoage": "時代の自動進化", "codex.tech.dispatch": "建設作業員の配置", "codex.tech.masterplan": "経済総合計画", "codex.tech.imperialreserve": "帝国備蓄", "codex.tech.smarttown": "知的な町", "codex.tech.barracks": "兵舎の基本", "codex.tech.range": "射手育成所管理", "codex.tech.stable": "騎兵育成所管理", "codex.tech.perbuilding": "建物別設定", "codex.tech.targets": "生産目標", "codex.tech.budget": "軍事予算", "codex.tech.replenish": "損耗補充", "codex.tech.unitupgrade": "兵種強化", "codex.tech.rally": "集合地点", "codex.tech.army": "軍全体の編成", "codex.tech.counter": "対抗生産", "codex.tech.mobilize": "帝国動員", "codex.tech.acquire": "索敵の基本", "codex.tech.factions": "敵味方の識別", "codex.tech.manual": "手動命令優先", "codex.tech.spearcounter": "槍と騎兵の相性", "codex.tech.cavalrycounter": "騎兵と射手の相性", "codex.tech.leash": "追撃の制限", "codex.tech.threat": "脅威評価", "codex.tech.formation": "陣形の維持", "codex.tech.vision": "戦場の視界", "codex.tech.coordination": "目標連携", "codex.tech.presets": "戦術計画", "codex.tech.command": "戦場統率", "codex.desc.gather": "四資源の比率を設定。手動固定のない村人のみ再配置し、運搬中の資源は先に納入。", "codex.desc.ratios": "四資源の比率を設定。手動固定のない村人のみ再配置し、運搬中の資源は先に納入。", "codex.desc.workers": "町の中心で人口・資源・目標数に応じ訓練。正式な費用とキューを使用。", "codex.desc.build": "建設を自動・確認・無効に設定し、数・作業員・時代・優先度の条件を指定。", "codex.desc.conditions": "建設を自動・確認・無効に設定し、数・作業員・時代・優先度の条件を指定。", "codex.desc.reserves": "自動支出の対象資源を確保。手動支出を優先し、自動時代進化では費用と最低備蓄を確保。", "codex.desc.budget": "自動支出の対象資源を確保。手動支出を優先し、自動時代進化では費用と最低備蓄を確保。", "codex.desc.reassign": "作業員ごとに不足を再計算。空荷で固定のない村人は12シミュレーション秒の待機で往復を抑制。", "codex.desc.autoage": "時代進化を手動・確認・自動に設定。正式な町の中心・費用・研究時間・時代規則を使用。", "codex.desc.dispatch": "到達できる村人が閉じ込められた作業員を代行。1回最大12経路探索で続行位置を保存。", "codex.desc.barracks": "完成した対応生産施設が必要。文明と時代で許可された正式兵種のみを訓練。", "codex.desc.range": "完成した対応生産施設が必要。文明と時代で許可された正式兵種のみを訓練。", "codex.desc.stable": "完成した対応生産施設が必要。文明と時代で許可された正式兵種のみを訓練。", "codex.desc.perbuilding": "建物別に合法兵種・重み・生存数＋待機数の目標・キュー上限を設定。手動キュー優先。", "codex.desc.targets": "建物別に合法兵種・重み・生存数＋待機数の目標・キュー上限を設定。手動キュー優先。", "codex.desc.replenish": "建物別に合法兵種・重み・生存数＋待機数の目標・キュー上限を設定。手動キュー優先。", "codex.desc.rally": "生産施設を選択し、通行可能地形や資源を右クリックで集合地点を設定。新村人は直接採集可能。", "codex.desc.army": "均衡・見える敵への対抗・防御・カスタム編成。建物別設定と手動命令を優先。", "codex.desc.counter": "均衡・見える敵への対抗・防御・カスタム編成。建物別設定と手動命令を優先。", "codex.desc.acquire": "正式な相性・距離・脅威・体力・待機時間を評価。目標維持・視界・経路制限を保持。", "codex.desc.threat": "正式な相性・距離・脅威・体力・待機時間を評価。目標維持・視界・経路制限を保持。", "codex.desc.factions": "味方は水色の円、敵は橙の菱形。大型ユニットに徽章を追加し、服装やダメージは変更しません。", "codex.desc.manual": "明示した移動・攻撃を優先。手動停止した村人は執事へ戻すまで自動配置されません。", "codex.desc.spearcounter": "有効な索敵範囲で槍兵は騎兵を優先。ダメージは既存の相性表に従います。", "codex.desc.cavalrycounter": "騎兵は近くの射手を優先できます。無制限追撃や新たなダメージ倍率は追加しません。", "codex.desc.leash": "防御姿勢・護衛・巡回・攻撃移動は既存範囲と手動優先規則に従います。", "codex.desc.vision": "表示と双方の索敵は戦場の霧に従い、砂嵐は20シミュレーション秒間、有効視界を20%低下。", "codex.desc.imperialreserve": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.mobilize": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.presets": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.command": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.formation": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.coordination": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.smarttown": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.masterplan": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.desc.unitupgrade": "添付の上級設計例で、独立した正式技術としては未実装です。", "codex.keys": "1/2/3で選択・Ctrl+Enterで受領"}};
for(const [locale,labels]of Object.entries(CODEX_TEXT))Object.assign(STRINGS[locale],labels);

const CODEX_EXTRA={en:{'codex.claimNamed':'Claim: {name}','codex.producerStatus':'Completed producers: {count}. Legal unit list:'},'zh-Hant':{'codex.claimNamed':'領取：{name}','codex.producerStatus':'已完成生產建築：{count}。正式兵種：'},'zh-Hans':{'codex.claimNamed':'领取：{name}','codex.producerStatus':'已完成生产建筑：{count}。正式兵种：'},ja:{'codex.claimNamed':'受領：{name}','codex.producerStatus':'完成した生産施設：{count}。正式兵種：'}};
for(const [locale,labels]of Object.entries(CODEX_EXTRA))Object.assign(STRINGS[locale],labels);

for(const [locale,label]of Object.entries({en:'No cards match this filter. Current reward candidates remain visible.', 'zh-Hant':'沒有符合篩選的卡牌；本次獎勵候選仍會保留。','zh-Hans':'没有符合筛选的卡牌；本次奖励候选仍会保留。',ja:'条件に合うカードはありません。今回の報酬候補は表示を維持します。'}))STRINGS[locale]['codex.noMatches']=label;

export const EN_KEYS = Object.keys(STRINGS.en);

const PRODUCER_STATUS_TEXT={
  'zh-Hant':['自動生產狀態','已停用','手動生產優先','已達自動佇列上限','已達兵種目標（含佇列）','人口不足（含佇列）','等待資源／保留預算','等待下一次自動生產檢查','建築或所選兵種尚不可用'],
  'zh-Hans':['自动生产状态','已停用','手动生产优先','已达自动队列上限','已达兵种目标（含队列）','人口不足（含队列）','等待资源／保留预算','等待下一次自动生产检查','建筑或所选兵种尚不可用'],
  en:['Auto production','Disabled','Manual production has priority','Automatic queue limit reached','Unit targets met (including queues)','Population full (including queues)','Waiting for resources / reserved budget','Waiting for the next automatic production check','Building or selected units unavailable'],
  ja:['自動生産の状態','無効','手動生産を優先','自動キューの上限','兵種の目標数に到達（キュー含む）','人口上限（キュー含む）','資源・確保予算を待機','次の自動生産チェックを待機','建物または選択兵種が利用不可']
};
for(const [locale,labels] of Object.entries(PRODUCER_STATUS_TEXT))['label','off','manual','queue','target','population','budget','ready','unavailable'].forEach((key,i)=>STRINGS[locale]['steward.producer.'+key]=labels[i]);

const CAPACITY_PLAN_TEXT={
 'zh-Hant':['軍事餘額≤','預估可用軍事人口','納入已排隊軍隊與施工中建築的人口供給，仍受文明上限限制。空白不限制；經濟人口另計。','不限','等待人口條件'],
 'zh-Hans':['军事余量≤','预计可用军事人口','计入已排队军队与施工中建筑的人口供给，仍受文明上限限制。空白不限制；经济人口独立计算。','不限','等待人口条件'],
 en:['Military room ≤','Projected free military slots','Includes queued troops and capacity under construction, capped by civilization rules. Blank means unrestricted; economy population is separate.','Any','Waiting for population condition'],
 ja:['軍事余裕 ≤','予測軍事人口の空き','訓練待ち兵と建設中の人口供給を含み、文明の上限は維持。空欄は制限なし。経済人口は別枠です。','指定なし','人口条件を待機']
};
for(const[locale,labels]of Object.entries(CAPACITY_PLAN_TEXT))['room','roomNow','roomHelp','unlimited','capacity'].forEach((key,i)=>STRINGS[locale]['steward.'+key]=labels[i]);

for(const[locale,text]of Object.entries({
 'zh-Hant':'提案未能執行，已取消本次確認。請檢查村民、時代、人口、預留與施工位置後重試。',
 'zh-Hans':'提案未能执行，已取消本次确认。请检查村民、时代、人口、预留与施工位置后重试。',
 en:'This proposal could not be executed and was cancelled. Check workers, age, population, reserves and build-site access before retrying.',
 ja:'提案を実行できなかったため取り消しました。村人・時代・人口・確保資源・建設場所を確認して再試行してください。'
}))STRINGS[locale]['steward.stalePlan']=text;

const GATHER_PREVIEW_TEXT={
 'zh-Hant':['套用後目標比例預覽','按總和換算；全零使用均衡比例。這是目標，不保證即時人數；手動任務、搬運與資源可達性仍優先。按套用才儲存。'],
 'zh-Hans':['应用后目标比例预览','按总和换算；全零使用均衡比例。这是目标，不保证即时人数；手动任务、搬运与资源可达性仍优先。点击应用才保存。'],
 en:['Target allocation after Apply','Normalized by the total; all zeros use balanced shares. Targets are not immediate headcounts: manual tasks, cargo and reachable resources retain priority. Apply saves changes.'],
 ja:['適用後の目標配分プレビュー','合計で正規化し、すべてゼロならバランス設定の比率を使用。目標値であり即時の人数ではありません。手動作業・運搬・到達可能な資源を優先し、適用で保存します。']
};
for(const[locale,labels]of Object.entries(GATHER_PREVIEW_TEXT))['gatherPreview','gatherPreviewHelp'].forEach((key,i)=>STRINGS[locale]['steward.'+key]=labels[i]);

const WORKER_ALLOCATION_TEXT={
 'zh-Hant':['採集／搬運歸屬','其他工作／未分配','村民總數','手動鎖定','未鎖定','攜帶資源','閒置','每人只計入一項資源或其他類；攜帶資源優先於下一個採集目標。下列狀態可重疊，未鎖定不代表自動經濟已啟用。'],
 'zh-Hans':['采集／搬运归属','其他工作／未分配','村民总数','手动锁定','未锁定','携带资源','闲置','每人只计入一项资源或其他类；携带资源优先于下一个采集目标。下列状态可重叠，未锁定不代表自动经济已启用。'],
 en:['Gathering / cargo allocation','Other work / unassigned','Total workers','Manually locked','Unlocked','Carrying resources','Idle','Each worker counts once in a resource or Other; carried resources take precedence over the next gathering target. Status counts may overlap. Unlocked does not mean auto economy is enabled.'],
 ja:['採集・運搬の配分','その他の作業・未割当','村人の総数','手動ロック','ロックなし','資源を運搬中','待機中','各村人は資源かその他に一度だけ計上。次の採集先より運搬中の資源を優先します。状態の人数は重複し、ロックなしは自動経済が有効という意味ではありません。']
};
for(const[locale,labels]of Object.entries(WORKER_ALLOCATION_TEXT))['allocation','workerOther','worker.total','worker.manual','worker.unlocked','worker.carrying','worker.idle','allocationHelp'].forEach((key,i)=>STRINGS[locale]['steward.'+key]=labels[i]);

const BATTLE_ACTION_TEXT={
 'zh-Hant':['作戰指揮','全軍','推進','護衛','可施放','選軍後右鍵移動；推進會沿途接敵。','選取所有戰鬥部隊；不含村民、英雄及非戰鬥單位。','已選全軍：點擊戰場指定攻擊前進位置；Esc 取消。','已選全軍：點擊友軍單位或建築指定護衛對象；Esc 取消。','暫停中／目前無法下令'],
 'zh-Hans':['作战指挥','全军','推进','护卫','可施放','选军后右键移动；推进会沿途接敌。','选择所有战斗部队；不含村民、英雄及非战斗单位。','已选全军：点击战场指定攻击前进位置；Esc 取消。','已选全军：点击友军单位或建筑指定护卫对象；Esc 取消。','暂停中／当前无法下令'],
 en:['Battle command','Army','Advance','Guard','Ready','Select army, then right-click to move. Advance engages enemies en route.','Select combat troops, excluding workers, the hero and noncombat units.','Army selected: click the battlefield to attack-move. Esc cancels.','Army selected: click a friendly unit or building to guard. Esc cancels.','Paused / orders unavailable'],
 ja:['戦闘指揮','全軍','進撃','護衛','使用可能','軍を選び右クリックで移動。進撃は途中の敵と交戦します。','村人・英雄・非戦闘ユニットを除く戦闘部隊を選択。','全軍を選択中：戦場をクリックして攻撃移動。Escで取消。','全軍を選択中：味方ユニットか建物をクリックして護衛。Escで取消。','一時停止中・命令不可']
};
for(const[locale,labels]of Object.entries(BATTLE_ACTION_TEXT))['title','army','advance','guard','ready','hint','armyHelp','advanceHelp','guardHelp','paused'].forEach((key,i)=>STRINGS[locale]['battle.'+key]=labels[i]);

for(const[locale,labels]of Object.entries({
 'zh-Hant':['英雄','直控中','切換英雄直控：WASD 移動、Q 標記、E 神盾；F2 切回全軍指揮。'],
 'zh-Hans':['英雄','直控中','切换英雄直控：WASD 移动、Q 标记、E 神盾；F2 切回全军指挥。'],
 en:['Hero','Direct','Toggle hero control: WASD moves, Q marks, E shields. F2 returns to army command.'],
 ja:['英雄','直接操作','英雄操作を切替：WASD移動、Q標的、Eイージス。F2で軍の指揮に戻ります。']
}))['hero','direct','heroHelp'].forEach((key,i)=>STRINGS[locale]['battle.'+key]=labels[i]);

for(const[locale,labels]of Object.entries({
 'zh-Hant':['等待目標','可護 {count} 人'], 'zh-Hans':['等待目标','可护 {count} 人'],
 en:['No target','Shield {count}'], ja:['対象なし','{count}人を保護']
}))['noTarget','shieldCount'].forEach((key,i)=>STRINGS[locale]['battle.'+key]=labels[i]);

for(const[l,a]of Object.entries({
 'zh-Hant':['遠征：救援工人','已救援 {count}/2。離開防線尋找信號，英雄抵達後工人加入並返回城心。信號不揭露敵軍或地形。','派英雄前往','兩名工人已獲救！','已救援 {count}/2。村民人口已滿（含佇列），騰出名額後可繼續。','救出工人！本次已救援 {count}/2。'],
 'zh-Hans':['远征：救援工人','已救援 {count}/2。离开防线寻找信号，英雄抵达后工人加入并返回城心。信号不揭露敌军或地形。','派英雄前往','两名工人已获救！','已救援 {count}/2。村民人口已满（含队列），腾出名额后可继续。','救出工人！本次已救援 {count}/2。'],
 en:['Expedition: Rescue workers','Rescued {count}/2. Leave the defense line and reach the signal with your hero. Workers join and head home. The signal reveals no enemies or terrain.','Send hero','Both workers rescued!','Rescued {count}/2. Villager capacity is full, including the queue. Free a slot to continue.','Worker rescued! {count}/2 joined.'],
 ja:['遠征：村人の救出','救出 {count}/2。英雄で信号へ向かうと村人が加入し城へ戻ります。信号は敵や地形を明かしません。','英雄を派遣','2人を救出しました！','救出 {count}/2。村人は訓練待ちを含め上限です。空きを作ると救出を続けられます。','村人を救出！ {count}/2。']
}))['title','help','go','done','cap','joined'].forEach((k,i)=>STRINGS[l]['rescue.'+k]=a[i]);

for(const[l,a]of Object.entries({
 'zh-Hant':['廢工坊：80木／30秒','英雄抵達後可擇一借用攻城單位；支付80木材、領取即起算30模擬秒，每局一次。仍占軍事人口。','80木：借用{unit}','支援剩餘 {seconds} 秒','本局支援已使用','{unit}已加入，30秒後離隊。'],
 'zh-Hans':['废工坊：80木／30秒','英雄抵达后可择一借用攻城单位；支付80木材、领取即起算30模拟秒，每局一次。仍占军事人口。','80木：借用{unit}','支援剩余 {seconds} 秒','本局支援已使用','{unit}已加入，30秒后离队。'],
 en:['Workshop:80 wood /30s','Reach it with your hero, then borrow one siege unit for80 wood.30 simulation seconds from collection, once per run. Uses military population.','80 wood: Borrow {unit}','Support: {seconds}s left','Support used this run','{unit} joined for30 seconds.'],
 ja:['廃工房：木80／30秒','英雄で到着後、攻城兵器を1台借用。木80、受取から30シミュレーション秒、1回限り。軍事人口を使用。','木80：{unit}を借用','支援の残り {seconds}秒','支援は使用済み','{unit}が30秒間加入しました。']
}))['title','help','borrow','remaining','done','started'].forEach((k,i)=>STRINGS[l]['workshop.'+k]=a[i]);

for (const [locale, labels] of Object.entries({
  'zh-Hant': ['英雄倒下，復起後可借用。', '讓英雄移到工坊旁即可借用。', '還少 {missing} 木材。', '軍事人口不足。請騰出名額，包含訓練佇列。'],
  'zh-Hans': ['英雄倒下，复起后可借用。', '让英雄移到工坊旁即可借用。', '还少 {missing} 木材。', '军事人口不足。请腾出名额，包含训练队列。'],
  en: ['Your hero must recover before borrowing.', 'Move your hero next to the workshop to borrow.', 'You need {missing} more wood.', 'Military population is full. Free slots, including queued units.'],
  ja: ['英雄の復帰後に借用できます。', '英雄を工房のそばまで移動すると借用できます。', '木材があと {missing} 必要です。', '軍事人口が上限です。訓練待ちの分を含め、空きを作ってください。'],
})) ['hero', 'approach', 'wood', 'population'].forEach((reason, index) => {
  STRINGS[locale][`workshop.blocked.${reason}`] = labels[index];
});

for (const [locale, message] of Object.entries({
  'zh-Hant': '工坊沒有部署空間。請讓出工坊周圍的空地後再借用。',
  'zh-Hans': '工坊没有部署空间。请让出工坊周围的空地后再借用。',
  en: 'No room to deploy. Clear space around the workshop and try again.',
  ja: '配置する場所がありません。工房の周囲を空けてから再度お試しください。',
})) STRINGS[locale]['workshop.blocked.clearance'] = message;

for(const[l,v]of Object.entries({'zh-Hant':'備戰中：領取就開始倒數，可先抵達工坊、等交戰前夕再付款。','zh-Hans':'备战中：领取就开始倒计时，可先抵达工坊、等交战前夕再付款。',en:'Preparation: collection starts the timer. Reach the workshop now and pay nearer combat.',ja:'準備中：受取と同時に残り時間が減ります。先に到着し、交戦前に購入できます。'}))STRINGS[l]['workshop.prepWarning']=v;

for (const [locale, values] of Object.entries({
  'zh-Hant': ['準備好了？由你決定何時迎戰。', '提前迎戰…', '繼續備戰', '確認迎戰', '放棄剩餘 {seconds} 秒備戰，現在開戰。敵軍、獎勵與波次規則不變；沒有額外獎勵。'],
  'zh-Hans': ['准备好了？由你决定何时迎战。', '提前迎战…', '继续备战', '确认迎战', '放弃剩余 {seconds} 秒备战，现在开战。敌军、奖励与波次规则不变；没有额外奖励。'],
  en: ['Ready? Choose when to face the raid.', 'Call raid early…', 'Keep preparing', 'Confirm raid', 'Give up {seconds}s of preparation and begin now. Same enemies, rewards and wave rules; no bonus.'],
  ja: ['準備完了？開戦の時を選べます。', '早めに迎撃…', '準備を続ける', '迎撃を確定', '残り {seconds} 秒の準備を放棄して開戦。敵・報酬・襲撃ルールは同じで追加報酬はありません。'],
})) ['help', 'arm', 'cancel', 'confirm', 'warning'].forEach((key, i) => STRINGS[locale]['raid.' + key] = values[i]);

for(const [locale,values] of Object.entries({"zh-Hant": ["戰術布令・時間已暫停", "戰術布令（Shift+Space）", "選取或框選戰士，再選指令、點戰場。同一單位保留最後一項布令；技能在恢復時施放。取消／讀檔捨棄未執行計畫。", "全軍 F2", "英雄 Tab", "選取／框選", "移動 M", "進攻移動 A", "集火敵軍", "護衛 G", "標記 Q", "神盾 E", "清除計畫", "取消・回暫停", "執行並恢復 Space", "選取 {units} 人・{orders} 項布令・{mode}", "布令已記錄，尚未執行", "需有效戰士及合法落點／可見目標", "技能已排定，恢復時才消耗冷卻", "技能尚未就緒或沒有可見目標", "執行 {applied} 項布令；略過 {skipped} 項失效指令。"], "zh-Hans": ["战术布令・时间已暂停", "战术布令（Shift+Space）", "选取或框选战士，再选指令、点战场。同一单位保留最后一项布令；技能在恢复时施放。取消／读档丢弃未执行计划。", "全军 F2", "英雄 Tab", "选取／框选", "移动 M", "进攻移动 A", "集火敌军", "护卫 G", "标记 Q", "神盾 E", "清除计划", "取消・回暂停", "执行并恢复 Space", "选取 {units} 人・{orders} 项布令・{mode}", "布令已记录，尚未执行", "需有效战士及合法落点／可见目标", "技能已排定，恢复时才消耗冷却", "技能尚未就绪或没有可见目标", "执行 {applied} 项布令；略过 {skipped} 项失效指令。"], "en": ["Tactical planning · Time paused", "Tactical planning (Shift+Space)", "Select or drag-select fighters, choose an order, then click the field. Last order per unit wins. Skills cast on resume. Cancel/load discards unissued plans.", "Army F2", "Hero Tab", "Select / drag", "Move M", "Attack-move A", "Focus enemy", "Guard G", "Mark Q", "Aegis E", "Clear plan", "Cancel · Pause", "Execute & resume Space", "{units} selected · {orders} orders · {mode}", "Order staged, not executed", "Choose fighters and a valid point / visible target", "Skill staged; cooldown starts on resume", "Skill unavailable or no visible target", "Executed {applied} orders; skipped {skipped} invalid orders."], "ja": ["戦術指示・時間停止中", "戦術指示（Shift+Space）", "兵士を選択・ドラッグし、指示と地点を選びます。同じ兵士には最後の指示が有効。スキルは再開時発動。取消・読込で未実行の計画を破棄。", "全軍 F2", "英雄 Tab", "選択／ドラッグ", "移動 M", "攻撃移動 A", "敵に集中攻撃", "護衛 G", "標的 Q", "イージス E", "計画を消去", "取消・一時停止", "実行して再開 Space", "選択 {units}人・{orders} 指示・{mode}", "指示を計画しました。未実行です", "兵士と有効な地点／見える目標が必要", "スキルを計画。再開時にクールダウン開始", "スキル使用不可、または目標が見えません", "{applied} 指示を実行。無効な {skipped} 指示を省略。"]})) ["title", "launch", "help", "army", "hero", "select", "move", "attackMove", "attack", "guard", "mark", "aegis", "clear", "cancel", "resume", "status", "staged", "invalid", "skillStaged", "unavailable", "executed"].forEach((key,i)=>STRINGS[locale]["plan."+key]=values[i]);

for(const [locale,note] of Object.entries({'zh-Hant':'標記沿用原生最近可見目標。','zh-Hans':'标记沿用原生最近可见目标。',en:'Mark uses the native nearest visible target.',ja:'標的は従来通り最も近い視認可能な敵です。'})) STRINGS[locale]['plan.help']+=' '+note;

for(const [locale,values] of Object.entries({"zh-Hant": ["復原上一步", "選取兵種", "全部戰士", "步兵", "騎兵", "遠程", "攻城"], "zh-Hans": ["撤销上一步", "选取兵种", "全部战士", "步兵", "骑兵", "远程", "攻城"], "en": ["Undo last", "Select troop group", "All fighters", "Infantry", "Cavalry", "Ranged", "Siege"], "ja": ["一つ戻す", "兵種を選択", "全兵士", "歩兵", "騎兵", "遠隔", "攻城"]})) ["undo","group","group.all","group.infantry","group.cavalry","group.ranged","group.siege"].forEach((key,i)=>STRINGS[locale]["plan."+key]=values[i]);

for(const [locale,note] of Object.entries({'zh-Hant':'中鍵拖移鏡頭、滾輪縮放；英雄直控時鏡頭仍跟隨英雄。','zh-Hans':'中键拖移镜头、滚轮缩放；英雄直控时镜头仍跟随英雄。',en:'Middle-drag to pan, wheel to zoom. Hero direct control retains its follow camera.',ja:'中ボタンドラッグで移動、ホイールで拡縮。英雄直接操作中は従来の追従カメラです。'})) STRINGS[locale]['plan.help']+=' '+note;

for(const [locale,values] of Object.entries({"zh-Hant": ["儲存計畫", "計畫與遊戲已儲存；保持暫停，尚未執行。", "儲存失敗；計畫仍保留，請勿關閉。", "已恢復 {restored} 項計畫、略過 {skipped} 項失效資料；保持暫停，請確認後執行。"], "zh-Hans": ["保存计划", "计划与游戏已保存；保持暂停，尚未执行。", "保存失败；计划仍保留，请勿关闭。", "已恢复 {restored} 项计划、略过 {skipped} 项失效数据；保持暂停，请确认后执行。"], "en": ["Save plan", "Plan and run saved. Still paused; no orders executed.", "Save failed. Your plan remains here; keep this window open.", "Restored {restored} planned orders; skipped {skipped} invalid entries. Still paused: review before executing."], "ja": ["計画を保存", "計画とゲームを保存しました。停止中、まだ未実行です。", "保存失敗。計画は保持中です。この画面を閉じないでください。", "計画 {restored} 件を復元、無効な {skipped} 件を省略。停止中です。確認して実行してください。"]})) ["save","saved","saveFailed","restored"].forEach((key,i)=>STRINGS[locale]["plan."+key]=values[i]);

for(const [locale,from,to] of [
 ['zh-Hant','取消／讀檔捨棄未執行計畫。','取消捨棄計畫；儲存計畫後，讀檔會停下來等待確認。'],
 ['zh-Hans','取消／读档丢弃未执行计划。','取消丢弃计划；保存计划后，读档会停下来等待确认。'],
 ['en','Cancel/load discards unissued plans.','Cancel discards plans. Save plan restores paused for review.'],
 ['ja','取消・読込で未実行の計画を破棄。','取消で計画を破棄。保存した計画は読込後、停止して確認を待ちます。']
]) STRINGS[locale]['plan.help']=STRINGS[locale]['plan.help'].replace(from,to);

for(const [locale,values] of Object.entries({"zh-Hant": ["戰線 F", "拖曳戰線", "戰鬥持續進行：拖曳決定戰線寬度，步兵在前、遠程／攻城在後、騎兵兩翼。點一下用預設寬度。落點仍受尋路與碰撞限制。", "接敵模式", "進攻：沿途接敵", "移動：前往落點", "取消 Esc／右鍵", "{count}名戰士。拖曳預覽，放開下令；不增加攻防數值。", "有{blocked}個已知受阻落點，請縮短或移動戰線。", "{unknown}個落點尚未看見；不透露障礙，路徑由原生尋路確認。", "請在開放戰場放開滑鼠。", "已向{count}名戰士下達戰線指令。"], "zh-Hans": ["战线 F", "拖曳战线", "战斗持续进行：拖曳决定战线宽度，步兵在前、远程／攻城在后、骑兵两翼。点一下用默认宽度。落点仍受寻路与碰撞限制。", "接敌模式", "进攻：沿途接敌", "移动：前往落点", "取消 Esc／右键", "{count}名战士。拖曳预览，松开下令；不增加攻防数值。", "有{blocked}个已知受阻落点，请缩短或移动战线。", "{unknown}个落点尚未看见；不透露障碍，路径由原生寻路确认。", "请在开放战场松开鼠标。", "已向{count}名战士下达战线指令。"], "en": ["Battle line F", "Drag a battle line", "Combat stays live. Drag frontage: infantry forward, ranged/siege behind, cavalry on flanks. Click for default width. Native pathfinding and collisions still apply.", "Orders", "Attack-move", "Move only", "Cancel Esc / right-click", "{count} fighters. Drag to preview, release to order. No combat bonuses.", "{blocked} known blocked slots. Shorten or move the line.", "{unknown} unseen slots. Obstacles remain hidden; native pathfinding determines routes.", "Release over the open battlefield.", "Battle-line orders issued to {count} fighters."], "ja": ["戦列 F", "戦列をドラッグ", "戦闘は進行中。幅をドラッグし歩兵は前、遠隔・攻城は後、騎兵は両翼へ。クリックは既定の幅。従来の経路探索と衝突判定を維持。", "指示", "攻撃移動", "移動のみ", "取消 Esc／右クリック", "兵士{count}人。ドラッグで確認、離して指示。戦闘能力の加算なし。", "既知の障害{blocked}地点。幅を縮めるか戦列を移動。", "未視認{unknown}地点。障害は明かさず従来の経路探索に従います。", "操作パネル以外の戦場で離してください。", "{count}人へ戦列指示を出しました。"]})) ["launch","title","help","mode","attackMove","move","cancel","ready","blocked","unknown","onField","issued"].forEach((key,i)=>STRINGS[locale]["line."+key]=values[i]);

for(const [locale,label,note]of[
 ['zh-Hant','翻轉前後 V','先選部隊再按F；沒有選戰士時使用全軍。V可翻轉前後，讓後撤的前排朝向敵軍。'],
 ['zh-Hans','翻转前后 V','先选部队再按F；没有选战士时使用全军。V可翻转前后，让后撤的前排朝向敌军。'],
 ['en','Flip ranks V','Select troops first; no selected fighters uses the army. V flips ranks to keep a retreat facing the enemy.'],
 ['ja','前後反転 V','兵士を選んでF。未選択なら全軍。Vで前後を反転し、退却時も敵側に前衛を配置。']
]){STRINGS[locale]['line.flip']=label;STRINGS[locale]['line.help']+=' '+note;}

for(const [locale,values]of Object.entries({"zh-Hant": ["戰鬥持續進行。選兵後按F拖曳戰線：步兵前、遠程／攻城後、騎兵兩翼。V翻轉前後，右鍵或Esc取消；沒選戰士時使用全軍。", "{count}名戰士。拖曳預覽，放開下令；金色箭頭表示前方。", "{unknown}個灰色落點尚未看見，抵達前可能發現障礙。", "前方", "英雄直控中；先按Tab退出，再選部隊排陣。"], "zh-Hans": ["战斗持续进行。选兵后按F拖曳战线：步兵前、远程／攻城后、骑兵两翼。V翻转前后，右键或Esc取消；没选战士时使用全军。", "{count}名战士。拖曳预览，松开下令；金色箭头表示前方。", "{unknown}个灰色落点尚未看见，抵达前可能发现障碍。", "前方", "英雄直控中；先按Tab退出，再选部队排阵。"], "en": ["Combat stays live. Select troops, press F and drag: infantry forward, ranged/siege behind, cavalry on flanks. V flips ranks; Esc/right-click cancels. No selected fighters uses the army.", "{count} fighters. Drag to preview, release to order. Gold arrow points forward.", "{unknown} gray slots are unseen; obstacles may be discovered on approach.", "Front", "Hero direct control: press Tab to release it before arranging troops."], "ja": ["戦闘は進行中。兵士を選びFで戦列をドラッグ：歩兵は前、遠隔・攻城は後、騎兵は両翼。Vで前後反転、Esc・右クリックで取消。未選択なら全軍。", "兵士{count}人。ドラッグして離すと指示。金の矢印が前方です。", "灰色の未視認地点{unknown}か所。接近時に障害を発見する場合があります。", "前方", "英雄直接操作中。Tabで解除してから兵士を配置してください。"]}))["help","ready","unknown","front","heroHint"].forEach((key,i)=>STRINGS[locale]["line."+key]=values[i]);

for(const [locale,values] of Object.entries({
 'zh-Hant':['擊破戰旗','旗手周圍4格敵軍攻速＋10%，持續15個遊戲秒。擊倒旗手立即解除，不與Boss增益疊加。','{seconds}秒後集結。先找出旗手，準備突破。','集結中，剩{seconds}秒。可集中火力擊倒旗手！','戰旗已破！附近敵軍不再獲得集結加成。','集結已結束；繼續清除敵軍。','此波沒有合適的既有步兵，不生成額外旗手。','舊存檔保留本波原有效果；下一次集結採用旗手機制。','旗手尚未看見，不能聚焦或追蹤其位置。','查看旗手'],
 'zh-Hans':['击破战旗','旗手周围4格敌军攻速＋10%，持续15个游戏秒。击倒旗手立即解除，不与Boss增益叠加。','{seconds}秒后集结。先找出旗手，准备突破。','集结中，剩{seconds}秒。可集中火力击倒旗手！','战旗已破！附近敌军不再获得集结加成。','集结已结束；继续清除敌军。','此波没有合适的既有步兵，不生成额外旗手。','旧存档保留本波原有效果；下次集结采用旗手机制。','旗手尚未看见，不能聚焦或追踪其位置。','查看旗手'],
 en:['Break the banner','Enemies within 4 tiles of the bearer gain +10% attack speed for 15 game seconds. Defeat the bearer to end it; Boss bonuses do not stack.','Rally in {seconds}s. Find the bearer and prepare to break through.','Rally active: {seconds}s left. Focus the bearer to break the aura!','Banner broken! Nearby enemies lose the rally bonus.','Rally ended. Finish the remaining enemies.','No eligible existing infantry this wave; no extra bearer is spawned.','Legacy save: the current wave keeps its original effect. Future rallies use a bearer.','Bearer unseen; its position cannot be focused or tracked.','Find bearer'],
 ja:['戦旗を破れ','旗手の半径4マスの敵は15ゲーム秒間、攻撃速度＋10%。旗手を倒すと解除。Bossの強化とは重複しません。','集結まで{seconds}秒。旗手を探し突破に備えよう。','集結中：残り{seconds}秒。旗手へ集中攻撃！','戦旗を撃破！周囲の敵の集結効果が解除されました。','集結終了。残りの敵を倒そう。','適切な既存歩兵がいないため、旗手は追加生成しません。','旧セーブ：この襲撃は従来の効果を維持。次回から旗手を使います。','旗手は未視認。位置への移動や追跡はできません。','旗手を見る']
})) {
 ['title','rule','pending','active','broken','expired','unavailable','legacy','unseen','focus'].forEach((key,i)=>STRINGS[locale]['flag.'+key]=values[i]);
 STRINGS[locale]['event.RALLY.desc']=values[1];
}

for (const [locale, values] of Object.entries({
 'zh-Hant':['以已選戰士集火旗手（{count}人）','只對目前已選戰士送出一次人工攻擊；不選兵、不追蹤霧中目標，也不保證抵達或命中。','請只選戰士；F2 可選全軍並退出英雄直控。英雄與村民不納入。','先查看旗手；目前畫面沒有可準確指定的原生點擊位置，尚未下令。','目前無法下令；須在有效集結期間、未暫停且關閉其他面板。','已令{count}名戰士集火旗手：{name}。可隨時手動改令。'],
 'zh-Hans':['以已选战士集火旗手（{count}人）','只对当前已选战士发出一次人工攻击；不选兵、不追踪雾中目标，也不保证抵达或命中。','请只选战士；F2可选全军并退出英雄直控。英雄与村民不纳入。','先查看旗手；当前画面没有可准确指定的原生点击位置，尚未下令。','当前无法下令；须在有效集结期间、未暂停且关闭其他面板。','已令{count}名战士集火旗手：{name}。可随时手动改令。'],
 en:['Focus bearer with selected fighters ({count})','Issues one manual attack to selected fighters only. Does not select troops or track unseen targets, and does not confirm arrival or damage.','Select fighters only. F2 selects the army and exits hero control. Heroes and workers are excluded.','Find the bearer first. No precise native click point is available on this view; no order issued.','Order unavailable. Rally must be pending or active, with gameplay unpaused and other panels closed.','{count} fighters ordered to focus the bearer: {name}. Manual orders can replace this.'],
 ja:['選択兵で旗手を集中攻撃（{count}人）','選択中の兵士だけに一度の手動攻撃命令。兵の自動選択や霧中の追跡はせず、到着・命中も保証しません。','兵士だけを選択してください。F2で全軍を選択し英雄直接操作を解除。英雄・村人は除外。','先に旗手を表示してください。現在の画面では正確に指定できず、命令していません。','現在命令できません。集結の待機・発動中で、一時停止と他のパネルを閉じる必要があります。','{count}人に旗手{name}への集中攻撃を命令。手動で変更できます。']
})) ['attack','attackHelp','select','noPoint','orderUnavailable','issued'].forEach((key, i) => STRINGS[locale]['flag.' + key] = values[i]);

for(const [locale,values]of Object.entries({
 'zh-Hant':['援護城心','全軍優先集火已看見、正在攻擊城心的最近敵軍；否則護衛城心。英雄與村民不納入；英雄直控時保留鏡頭與原選取，可再手動改令。','已令{count}名戰士集火攻城者：{name}。','已令{count}名戰士護衛城心。','目前無法援護城心。','目標被遮擋，請選軍後手動指定。'],
 'zh-Hans':['援护城心','全军优先集火已看见、正在攻击城心的最近敌军；否则护卫城心。英雄与村民不纳入；英雄直控时保留镜头与原选择，可再手动改令。','已令{count}名战士集火攻城者：{name}。','已令{count}名战士护卫城心。','当前无法援护城心。','目标被遮挡，请选军后手动指定。'],
 en:['Defend core','Army focuses the nearest visible unit attacking the Town Center, otherwise guards it. Excludes heroes and workers. Preserves direct hero control, its camera and selection. Manual orders can replace this.','{count} fighters focus the attacker: {name}.','{count} fighters guard the Town Center.','Core defense is currently unavailable.','Target obscured. Select troops and order manually.'],
 ja:['町を防衛','全軍で町の中心を攻撃中の視認できる最寄りの敵を集中攻撃。いなければ護衛。英雄・村人は除外し、英雄の直接操作・カメラ・選択を維持。手動命令で上書きできます。','{count}人が攻撃者{name}を集中攻撃。','{count}人が町の中心を護衛。','現在、町の防衛命令は使えません。','対象が重なっています。兵士を選び手動で指定してください。']
}))['launch','help','attack','guard','unavailable','noTarget'].forEach((key,i)=>STRINGS[locale]['defense.'+key]=values[i]);

for(const [locale,values]of Object.entries({
 'zh-Hant':['目前指令','已選戰士 {selected}／全軍 {total}','英雄直控','未選戰士；F2 可選全軍。','{count} 人移動','{count} 人護衛{name}','{count} 人集火{name}','{count} 人攻擊移動','{count} 人巡邏','{count} 人自主接敵','{count} 人待命','{count} 人固守','{count} 人未見有效目標','另 {count} 人執行其他指令','盟友','旗手·{name}','{name} · {count} 人集火','回讀已選戰士的實際指令，不代表已抵達或命中。不計英雄、村民與無攻擊單位；F2 選全軍會退出英雄直控。最多標示四個可見人工集火目標。'],
 'zh-Hans':['当前指令','已选战士 {selected}／全军 {total}','英雄直控','未选战士；F2 可选全军。','{count} 人移动','{count} 人护卫{name}','{count} 人集火{name}','{count} 人攻击移动','{count} 人巡逻','{count} 人自主接敌','{count} 人待命','{count} 人固守','{count} 人未见有效目标','另 {count} 人执行其他指令','盟友','旗手·{name}','{name} · {count} 人集火','回读已选战士的实际指令，不代表已抵达或命中。不计英雄、村民与无攻击单位；F2 选全军会退出英雄直控。最多标示四个可见人工集火目标。'],
 en:['Current orders','Selected {selected} / Army {total}','Hero direct control','No fighters selected; F2 selects the army.','{count} moving','{count} guarding {name}','{count} focusing {name}','{count} attack-moving','{count} patrolling','{count} auto-engaging','{count} idle','{count} holding','{count} without a visible valid target','{count} with other orders','ally','Banner bearer · {name}','{name} · {count} focusing','Shows actual orders of selected fighters, not arrival or damage confirmation. Excludes heroes, workers and non-combatants. F2 exits hero direct control. Marks up to four visible manual focus targets.'],
 ja:['現在の命令','選択兵 {selected}／全軍 {total}','英雄直接操作','兵士未選択。F2で全軍を選択。','{count}人が移動','{count}人が{name}を護衛','{count}人が{name}を集中攻撃','{count}人が攻撃移動','{count}人が巡回','{count}人が自動迎撃','{count}人が待機','{count}人が陣地維持','{count}人に視認できる有効な標的なし','他の命令を実行中：{count}人','味方','旗手・{name}','{name}・{count}人が集中攻撃','選択兵の現在の命令です。到着や命中の保証ではありません。英雄・村人・非戦闘員は除外。F2は英雄直接操作を解除します。視認中の手動標的を最大4体表示します。']
}))['title','coverage','direct','none','move','guard','focus','attackMove','patrol','auto','idle','hold','unseen','more','ally','flag','target','help'].forEach((key,i)=>STRINGS[locale]['readback.'+key]=values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['城心上次實損 −{damage} HP · {source} · {time}','來源未確認','受傷時{arrow}','城心實損依真正扣除的HP計，並非原始攻擊力、總傷害或威脅排名。來源須於受傷與目前均存活可見；箭頭僅指受傷當時可見近戰攻擊者的畫面方位，不代表投射物來向或目前位置。讀檔後重新記錄。'],
 'zh-Hans':['城心上次实损 −{damage} HP · {source} · {time}','来源未确认','受伤时{arrow}','城心实损依真正扣除的HP计，并非原始攻击力、总伤害或威胁排名。来源须在受伤与当前均存活可见；箭头只指受伤当时可见近战攻击者的画面方位，不代表投射物来向或当前位置。读档后重新记录。'],
 en:['Last core HP loss −{damage} · {source} · {time}','Source unconfirmed','At impact {arrow}','Core losses use actual deducted HP, not raw attack power, total damage or threat rankings. The source must be alive and visible at impact and now. The arrow is a visible melee attacker’s screen direction at impact, not projectile origin or current position. Records restart on load.'],
 ja:['町の直近HP損失 −{damage} · {source} · {time}','発生源未確認','被弾時{arrow}','町の実際に減少したHPを表示。元の攻撃力・合計・脅威順位ではありません。発生源は被弾時と現在の両方で生存・視認が必要。矢印は被弾時に見えた近接攻撃者の画面方向で、弾の発射点や現在地ではありません。読込時に記録をリセット。']
})) ['hit', 'unknown', 'direction', 'help'].forEach((key, i) => STRINGS[locale]['coreDamage.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['本波已記錄最大一擊 −{damage} HP · {source} · {time}','最大一擊只計本次載入後、目前波次已觀察到的單次實際HP損失，並非整波歷史、總傷害、DPS或來源排名。相同數值保留較早紀錄，換波／讀檔清空；未知來源的大傷也會計入，但不猜身分。'],
 'zh-Hans':['本波已记录最大一击 −{damage} HP · {source} · {time}','最大一击只计本次载入后、当前波次已观察到的单次实际HP损失，并非整波历史、总伤害、DPS或来源排名。相同数值保留较早记录，换波／读档清空；未知来源的大伤也计入，但不猜身份。'],
 en:['Recorded wave max hit −{damage} · {source} · {time}','Largest single observed HP loss in this wave since loading, not full wave history, total damage, DPS or a source ranking. Ties retain the earlier event. Wave changes and loading clear it. Unconfirmed large hits still count without identifying their source.'],
 ja:['この襲撃で記録した最大一撃 −{damage} · {source} · {time}','読込後、この襲撃で観測した単発の実HP損失のみ。襲撃全履歴・合計・DPS・発生源の順位ではありません。同値は先の記録を維持し、次の襲撃・読込で消去。未確認の大きな損失も記録しますが発生源は推測しません。']
})) ['peak', 'peakHelp'].forEach((key, i) => STRINGS[locale]['coreDamage.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['局內{time}','查看','查看這筆已確認來源的目前位置；只移動鏡頭，不選兵或下令。歷史箭頭不是目前位置。','反擊 {count}人','向目前已選的{count}名正式戰士下達一次攻擊，指定這筆仍可見的同一來源。不選兵；英雄、村民與非戰鬥單位不納入，可手動改令。畫面外或被遮擋時可先查看。','紀錄、來源或操作已變更；未執行，請重新確認。','請只選取要反擊的正式戰士；不自動選兵。','目前無法使用；須退出英雄直控、恢復遊戲並關閉其他面板或建造。','目前沒有可準確指定的戰場位置；未執行，可先查看來源。','已查看來源的目前位置；尚未下令。','已令{count}名已選戰士反擊這筆來源；可手動改令。'],
 'zh-Hans':['局内{time}','查看','查看这笔已确认来源的当前位置；只移动镜头，不选兵或下令。历史箭头不是当前位置。','反击 {count}人','向当前已选的{count}名正式战士发出一次攻击，指定这笔仍可见的同一来源。不选兵；英雄、村民与非战斗单位不纳入，可手动改令。画面外或被遮挡时可先查看。','记录、来源或操作已变更；未执行，请重新确认。','请只选取要反击的正式战士；不自动选兵。','当前无法使用；须退出英雄直控、恢复游戏并关闭其他面板或建造。','当前没有可准确指定的战场位置；未执行，可先查看来源。','已查看来源的当前位置；尚未下令。','已令{count}名已选战士反击这笔来源；可手动改令。'],
 en:['Game {time}','View','View the current position of this confirmed source. Moves the camera only; does not select troops or issue orders. The historical arrow is not its current position.','Attack {count}','Issue one attack to the {count} currently selected fighters against this same, still visible source. Does not select troops. Heroes, workers and non-combatants are excluded. Manual orders can replace it. View the source first if off-screen or covered.','Record, source or controls changed. Nothing executed; check again.','Select only the fighters you want to use. Troops are not selected automatically.','Unavailable. Exit hero direct control, resume play and close other panels or building placement.','No precise battlefield point is available. Nothing executed; try viewing the source first.','Viewed the source’s current position. No order issued.','{count} selected fighters ordered to attack this source. Manual orders can replace it.'],
 ja:['経過{time}','見る','確認済みの発生源の現在地を表示。カメラだけを動かし、兵の選択や命令はしません。過去の矢印は現在地を示しません。','反撃 {count}人','現在選択中の兵士{count}人に、この記録の今も見える同じ発生源へ一度だけ攻撃を命令。自動選択はせず、英雄・村人・非戦闘員は除外。手動命令で変更可能。画面外や重なりがある場合は先に表示してください。','記録・発生源・操作状態が変わりました。未実行です。再確認してください。','反撃する兵士だけを選択してください。自動選択はしません。','現在は使用不可。英雄直接操作を解除し、ゲームを再開して他のパネルや建設配置を閉じてください。','正確に指定できる戦場の地点がありません。未実行です。先に発生源を表示してください。','発生源の現在地を表示しました。命令はしていません。','選択兵{count}人にこの発生源への攻撃を命令。手動で変更できます。']
})) ['time', 'view', 'viewHelp', 'attack', 'attackHelp', 'changed', 'select', 'unavailable', 'noPoint', 'viewed', 'issued'].forEach((key, i) => STRINGS[locale]['coreDamage.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['依已套用設定','有未套用變更；資源診斷仍依已生效設定計算。','更新資源診斷','局內{time}的庫存快照；按更新重新讀取。','付款後最低庫存取全域與此建築保留的較大值，不相加；建築保留不是花費上限。全域保留已納入升級政策。','升級政策：{policy}。','本筆費用 {cost}','尚缺 {resources}','資源門檻符合','資源條件符合；仍待原有自動檢查、輪替、權重及其他條件，不保證下一筆輪到此兵。','資源條件尚未符合；不影響上方手動、佇列、目標或人口等原有狀態。','本筆零費用','資源','目前庫存','本筆費用','全域有效保留','此建築保留','付款後最低庫存','付款後庫存','尚缺','本筆不支出／不檢查','≈表示顯示約數；小於0.01的缺口仍會提示，條件依實際數值判斷。既有佇列已付款，不重複計費。','已套用方案目前沒有此建築的合法兵種。','目前文明或兵種條件不符。'],
 'zh-Hans':['依已应用设置','有未应用变更；资源诊断仍按已生效设置计算。','更新资源诊断','局内{time}的库存快照；点击更新重新读取。','付款后最低库存取全局与此建筑保留的较大值，不相加；建筑保留不是花费上限。全局保留已计入升级策略。','升级策略：{policy}。','本次费用 {cost}','尚缺 {resources}','资源门槛符合','资源条件符合；仍待原有自动检查、轮替、权重及其他条件，不保证下一笔轮到该兵。','资源条件尚未符合；不影响上方手动、队列、目标或人口等原有状态。','本次零费用','资源','当前库存','本次费用','全局有效保留','此建筑保留','付款后最低库存','付款后库存','尚缺','本次不支出／不检查','≈表示显示约数；小于0.01的缺口仍会提示，条件依实际数值判断。现有队列已付款，不重复计费。','已应用方案目前没有此建筑的合法兵种。','当前文明或兵种条件不符。'],
 en:['Applied settings','Unapplied changes. Resource diagnostics still use the applied settings.','Refresh resources','Stock snapshot at game time {time}. Refresh to read again.','The post-payment minimum is the greater of the global and building reserves, not their sum. A building reserve is a minimum stock, not a spending cap. Global reserves include the age policy.','Age policy: {policy}.','One-unit cost {cost}','Missing {resources}','Resource threshold met','Resource conditions met. Native automatic checks, rotation, weights and other gates still apply; this unit is not guaranteed to be next.','Resource conditions not met. Manual, queue, target and population statuses above retain their native priority.','No cost for this order','Resource','Current stock','One-unit cost','Effective global reserve','Building reserve','Post-payment minimum','Stock after payment','Shortfall','Not spent / not checked','≈ marks rounded display values. Shortfalls below 0.01 remain visible; checks use actual amounts. Queued orders are already paid and are not charged twice.','The applied plan currently has no legal units for this building.','Current civilization or unit requirements are not met.'],
 ja:['適用済み設定による診断','未適用の変更があります。資源診断は適用済み設定で計算します。','資源診断を更新','経過{time}時点の在庫。更新で再取得します。','支払後の最低在庫は全体と建物の確保量の大きい方で、合算しません。建物の確保量は支出上限ではありません。全体確保量は時代方針を含みます。','時代方針：{policy}。','1体分の費用 {cost}','不足 {resources}','資源条件を満たす','資源条件を満たしています。従来の自動確認・建物の順番・重み・他の条件は維持され、この兵種が次とは限りません。','資源条件は未達成です。上の手動・キュー・目標・人口などの状態の優先順は変わりません。','今回の費用なし','資源','現在の在庫','1体分の費用','全体の有効確保量','この建物の確保量','支払後の最低在庫','支払後の在庫','不足量','今回は支出・確認なし','≈は表示上の概数です。0.01未満の不足も表示し、判定には実際の値を使用。既存キューは支払済みで二重請求しません。','適用済み計画に、この建物で利用できる兵種がありません。','現在の文明または兵種の条件を満たしていません。']
})) ['applied', 'draft', 'refresh', 'snapshot', 'rule', 'agePolicy', 'fee', 'missing', 'resourcePassShort', 'resourcePass', 'resourceWait', 'noCost', 'resource', 'stock', 'cost', 'globalFloor', 'producerFloor', 'floor', 'after', 'shortage', 'unused', 'rawHelp', 'noUnits', 'restricted'].forEach((key, i) => STRINGS[locale]['production.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['未套用變更','已套用方案未指定兵種；沿用此建築合法且可攻擊兵種的原有預設。'],
 'zh-Hans':['未应用变更','已应用方案未指定兵种；沿用此建筑合法且可攻击兵种的原有默认值。'],
 en:['Unapplied changes','No unit list is specified in the applied plan. The native fallback uses this building’s legal combat units.'],
 ja:['未適用の変更','適用済み計画で兵種未指定のため、この建物で利用できる戦闘兵種を使う従来の既定動作です。']
})) ['draftShort', 'fallback'].forEach((key, i) => STRINGS[locale]['production.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['英雄護衛城心','向存活英雄下達一次城心護衛命令，沿原生路徑回防；其他單位不改令。可隨時手動接管。','英雄護衛命令已下達；尚未表示抵達。','目前無法下達英雄護衛命令；未變更指令。'],
 'zh-Hans':['英雄护卫城心','向存活英雄下达一次城心护卫命令，沿原生路径回防；其他单位不改令。可随时手动接管。','英雄护卫命令已下达；尚未表示抵达。','当前无法下达英雄护卫命令；未更改指令。'],
 en:['Hero: guard town center','Issue one native town-center guard order to the living hero. Other units keep their orders. Manual control can take over at any time.','Hero guard order issued; arrival is not yet confirmed.','Hero guard order unavailable. No orders changed.'],
 ja:['英雄で町の中心を護衛','生存中の英雄に一度だけ町の中心の護衛命令を出し、通常の経路で戻します。他のユニットの命令は維持。いつでも手動操作に切替可能。','英雄に護衛命令を出しました。到着はまだ確認されていません。','現在、英雄に護衛命令を出せません。命令は変更していません。']
})) ['launch','help','issued','unavailable'].forEach((key,i)=>STRINGS[locale]['heroCoreGuard.'+key]=values[i]);

// 集火的幾何射程回讀；不將指令或射程內狀態冒稱實際傷害。
for (const [locale, values] of Object.entries({
 'zh-Hant':['射程內{inside}／射程外{outside}','射程人數使用當下正式攻擊距離；射程內仍可能等待冷卻，不代表已命中。射程外不代表正在移動或卡死。'],
 'zh-Hans':['射程内{inside}／射程外{outside}','射程人数使用当前正式攻击距离；射程内仍可能等待冷却，不代表已命中。射程外不代表正在移动或卡死。'],
 en:['In range {inside} / Out of range {outside}','Counts use current attack range. In-range units may still be on cooldown; this does not confirm a hit. Out of range does not prove movement or obstruction.'],
 ja:['射程内{inside}／射程外{outside}','現在の攻撃距離を使用。射程内でもクールダウン中の場合があり、命中を保証しません。射程外は移動中や立往生を意味しません。']
})) {
 STRINGS[locale]['readback.range'] = values[0];
 STRINGS[locale]['readback.help'] += ' ' + values[1];
}

// 近接受阻只是目前掃掠回讀，不表示無法抵達或已造成傷害。
for(const [locale,values] of Object.entries({
 'zh-Hant':['友軍近接受阻{count}','近接受阻只計射程外、近期持續被友軍身體擋住的選兵。可用「選取射程外」後手動改走側翼；不代表路線不可達。'],
 'zh-Hans':['友军近接受阻{count}','近接受阻只计射程外、近期持续被友军身体挡住的选兵。可用“选取射程外”后手动改走侧翼；不代表路线不可达。'],
 en:['Blocked near allies: {count}','Counts selected out-of-range soldiers recently stopped by allied bodies. Use Select out of range, then order a flank manually. This does not prove the route is unreachable.'],
 ja:['味方との接近で停止：{count}','射程外で味方との衝突により最近停止した選択中の兵士を表示。「射程外を選択」で選び、手動で側面へ移動できます。経路が到達不能という意味ではありません。']
})) {STRINGS[locale]['readback.friendBlocked']=values[0];STRINGS[locale]['readback.help']+=' '+values[1];}

// 顯示交通讓路與接敵結果的差異，不改變正式命令。
for(const [locale,values] of Object.entries({
 'zh-Hant':['讓路中{count}','讓路中表示戰士正依有效友軍安排避讓，不代表已接敵或命中。短暫讓路可先觀察；持續未接敵時再考慮個別改令，避免一併撤走正在接近的部隊。'],
 'zh-Hans':['让路中{count}','让路中表示战士正依有效友军安排避让，不代表已接敌或命中。短暂让路可先观察；持续未接敌时再考虑个别改令，避免一并撤走正在接近的部队。'],
 en:['Yielding to allies: {count}','Soldiers are following an active allied right-of-way arrangement; this does not confirm contact or a hit. Brief yielding may clear on its own. Consider individual orders if contact remains delayed, rather than withdrawing every approaching soldier.'],
 ja:['味方に道を譲る：{count}','兵士が有効な味方優先の通行に従って退避しています。接敵や命中を意味しません。一時的な退避は様子を見て、接敵が遅れ続ける場合に個別の命令を検討してください。接近中の部隊をまとめて引き戻さないよう注意してください。']
})) {STRINGS[locale]['readback.friendYielding']=values[0];STRINGS[locale]['readback.help']+=' '+values[1];}

for(const [locale,text] of Object.entries({
 'zh-Hant':'只變更選取，不下達移動命令。射程外不等於卡住；請先查看路線、讓路與敵軍威脅，再決定是否改令。',
 'zh-Hans':'只改变选择，不下达移动命令。射程外不等于卡住；请先查看路线、让路与敌军威胁，再决定是否改令。',
 en:'Changes selection only; issues no movement order. Out of range does not mean stuck. Check routes, yielding and enemy threats before deciding whether to redirect troops.',
 ja:'選択だけを変更し、移動命令は出しません。射程外は立往生とは限りません。経路、退避、敵の脅威を確認してから命令の変更を判断してください。'
})) STRINGS[locale]['readback.selectOutsideHelp']=text;

for (const [locale, values] of Object.entries({
 'zh-Hant': ['維修', '手動維修：每恢復10 HP花1木（不足10 HP仍以1木計），波斯加收15%。城心每次最多恢復30 HP，兩次至少相隔1模擬秒。', '建築生命值已滿。', '下一次維修還需{seconds}模擬秒。', '本次恢復{hp} HP，花費{cost}。'],
 'zh-Hans': ['维修', '手动维修：每恢复10 HP花1木（不足10 HP仍以1木计），波斯加收15%。城心每次最多恢复30 HP，两次至少相隔1模拟秒。', '建筑生命值已满。', '下次维修还需{seconds}模拟秒。', '本次恢复{hp} HP，花费{cost}。'],
 en: ['Repair', 'Manual repair: 1 wood per 10 HP, rounded up; Persia costs 15% more. Town center: up to 30 HP per action, at least 1 simulation second apart.', 'Building health is full.', 'Next repair in {seconds} simulation seconds.', 'Restore {hp} HP for {cost}.'],
 ja: ['修理', '手動修理：10 HPごとに木材1（端数切り上げ）、ペルシアは15%増。町の中心は1回最大30 HP、次の修理までシミュレーション時間で1秒必要。', '建物のHPは最大です。', '次の修理まで{seconds}シミュレーション秒。', '{cost}で{hp} HP回復。']
})) ['repair', 'repairHelp', 'repairFull', 'repairWait', 'repairBatch'].forEach((key, i) => STRINGS[locale]['command.' + key] = values[i]);

for (const [locale, label] of Object.entries({
  'zh-Hant': '缺 {wood} 木',
  'zh-Hans': '缺 {wood} 木',
  en: 'Need {wood} wood',
  ja: '木材が {wood} 不足',
})) STRINGS[locale]['command.repairMissing'] = label;

for (const [locale, values] of Object.entries({
 'zh-Hant': ['目前沒有待確認計畫', '立即升級至{target} · {cost}', '確認建造{target} · {cost}', '{resource}：需{cost}／現有{stock}／缺{gap}', '此按鈕會依已套用的計畫立即扣款並送出升級或建造，不是查看詳情。尚未套用的設定會保留為草稿，仍須按「儲存規劃」才會生效。'],
 'zh-Hans': ['目前没有待确认计划', '立即升级至{target} · {cost}', '确认建造{target} · {cost}', '{resource}：需{cost}／现有{stock}／缺{gap}', '此按钮会按已应用的计划立即扣款并发出升级或建造，不是查看详情。未应用的设置会保留为草稿，仍须点击“保存规划”才会生效。'],
 en: ['No proposal awaiting confirmation', 'Upgrade to {target} now · {cost}', 'Confirm {target} construction · {cost}', '{resource}: need {cost} / have {stock} / short {gap}', 'This action spends resources and starts the applied upgrade or building plan; it does not open details. Unapplied edits remain as a draft; use Save Plan to apply them.'],
 ja: ['確認待ちの計画はありません', '今すぐ{target}に進化 · {cost}', '{target}の建設を確定 · {cost}', '{resource}：必要{cost}／所持{stock}／不足{gap}', 'このボタンは適用済みの計画で資源を消費し、進化や建設を開始します。詳細表示ではありません。未適用の編集は下書きとして保持されます。「計画を保存」で適用してください。']
})) ['noProposal', 'confirmAgeAction', 'confirmBuildAction', 'proposalResource', 'confirmActionHelp'].forEach((key, i) => STRINGS[locale]['steward.' + key] = values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant': ['來源目前無法定位', '「來源目前無法定位」表示受擊時曾確認來源，但現在無法安全追蹤；不代表知道其目前位置或存活狀態。'],
 'zh-Hans': ['来源目前无法定位', '“来源目前无法定位”表示受击时曾确认来源，但现在无法安全追踪；不代表知道其当前位置或存活状态。'],
 en: ['Source no longer locatable', '“Source no longer locatable” means the source was confirmed at impact but cannot safely be tracked now. It does not disclose its current position or whether it is alive.'],
 ja: ['発生源は現在追跡不可', '「発生源は現在追跡不可」は被弾時に確認できた発生源を、現在は安全に追跡できないことを示します。現在地や生死は示しません。']
})) { STRINGS[locale]['coreDamage.sourceUnavailable'] = values[0]; STRINGS[locale]['coreDamage.help'] += ' ' + values[1]; }

for (const [locale, values] of Object.entries({
 'zh-Hant': ['最近命中：{name} −{damage} HP', '最近擊破：{name}'],
 'zh-Hans': ['最近命中：{name} −{damage} HP', '最近击破：{name}'],
 en: ['Recent hit: {name} −{damage} HP', 'Recent kill: {name}'],
 ja: ['直近の命中：{name} −{damage} HP', '直近の撃破：{name}']
})) { STRINGS[locale]['readback.effectHit'] = values[0]; STRINGS[locale]['readback.effectKill'] = values[1]; }

for (const [locale, labels] of Object.entries({
 'zh-Hant': ['距下次全軍檢查約{seconds}模擬秒', '目前暫停，關閉總管並恢復遊戲後才會前進', '每次檢查最多安排一筆訂單，仍依建築輪替、人口與預算判定；不保證此建築下次立即排兵。'],
 'zh-Hans': ['距下次全军检查约{seconds}模拟秒', '目前暂停，关闭总管并恢复游戏后才会推进', '每次检查最多安排一笔订单，仍依建筑轮换、人口与预算判断；不保证此建筑下次立即排兵。'],
 en: ['Next army check in about {seconds} simulation seconds', 'Paused: close the planner and resume play to advance', 'Each check queues at most one order, subject to building rotation, population and budget. This building is not guaranteed to queue next.'],
 ja: ['次の全軍チェックまで約{seconds}シミュレーション秒', '一時停止中：総管を閉じてゲームを再開すると進行', '1回のチェックで追加する注文は最大1件です。建物の順番・人口・予算に従うため、この建物で次に必ず生産するとは限りません。']
})) ['nextCheck','pausedCheck','checkHelp'].forEach((key,i)=>STRINGS[locale]['production.'+key]=labels[i]);

// 補兵缺口拆解僅供閱讀，沿用正式扣款與保留規則。
for (const [locale, values] of Object.entries({
  'zh-Hant': ['兵費足夠，付款後保留尚缺{resources}', '{resource}：總缺{total}（兵費{fee}／保留{reserve}；付款後底線{floor}）', '全域／時代預留{global}、本建築{producer}，取較大值'],
  'zh-Hans': ['兵费足够，付款后保留尚缺{resources}', '{resource}：总缺{total}（兵费{fee}／保留{reserve}；付款后底线{floor}）', '全局／时代预留{global}、本建筑{producer}，取较大值'],
  en: ['Unit cost covered; post-payment reserve short by {resources}', '{resource}: total shortfall {total} (unit cost {fee} / reserve {reserve}; post-payment floor {floor})', 'Global / age reserve {global}, this building {producer}; uses the larger value'],
  ja: ['兵費は充足、支払い後の備蓄不足：{resources}', '{resource}：不足合計{total}（兵費{fee}／備蓄{reserve}；支払い後の下限{floor}）', '全体／時代の備蓄{global}、この建物{producer}の大きい方を使用'],
})) ['reserveMissing', 'gapDetail', 'floorSource'].forEach((key, i) => STRINGS[locale]['production.' + key] = values[i]);

for (const [locale, value] of Object.entries({
  'zh-Hant': '選擇村民，右鍵此建物可接續施工。',
  'zh-Hans': '选择村民，右键此建筑可继续施工。',
  en: 'Select workers and right-click this building to resume construction.',
  ja: '村人を選び、この建物を右クリックすると建設を再開します。',
})) STRINGS[locale]['selection.hintResumeBuild'] = value;

for (const [locale, text] of Object.entries({
 'zh-Hant':'{count} 名集火後恢復護衛',
 'zh-Hans':'{count} 名集火后恢复护卫',
 en:'{count} will resume guarding after focus fire',
 ja:'{count} 人は集中攻撃後に護衛を再開',
})) STRINGS[locale]['readback.returnGuard'] = text;

for (const [locale, values] of Object.entries({
 'zh-Hant':['護衛命中 −{damage}HP · {name}','護衛擊破 · {name}'],
 'zh-Hans':['护卫命中 −{damage}HP · {name}','护卫击破 · {name}'],
 en:['Guard hit −{damage}HP · {name}','Guard kill · {name}'],
 ja:['護衛が命中 −{damage}HP · {name}','護衛が撃破 · {name}'],
})) { STRINGS[locale]['readback.guardHit'] = values[0]; STRINGS[locale]['readback.guardKill'] = values[1]; }

for (const [locale, values] of Object.entries({
 'zh-Hant':['還缺 {resources}','佇列 {count}/5','接續：{units}','全列至少 {seconds} 秒','Shift＋點擊／數字快捷鍵：最多排入5名','目前規則不允許訓練此單位'],
 'zh-Hans':['还缺 {resources}','队列 {count}/5','接续：{units}','全列至少 {seconds} 秒','Shift＋点击／数字快捷键：最多排入5名','当前规则不允许训练此单位'],
 en:['Needs {resources}','Queue {count}/5','Next: {units}','Whole queue: at least {seconds}s','Shift+click / number shortcut: queue up to 5','Current rules prevent training this unit'],
 ja:['不足：{resources}','待機列 {count}/5','次：{units}','全体で最低 {seconds} 秒','Shift＋クリック／数字キー：最大5体を予約','現在のルールでは訓練できません'],
})) ['missing','capacity','next','total','batch','restricted'].forEach((key,i)=>STRINGS[locale]['trainingFlow.'+key]=values[i]);

for (const [locale, values] of Object.entries({
 'zh-Hant':['{kind}人口（含佇列）{used}/{cap}，無法再排入','經濟','軍事'],
 'zh-Hans':['{kind}人口（含队列）{used}/{cap}，无法再排入','经济','军事'],
 en:['{kind} population including queues: {used}/{cap}; cannot add another','Economy','Military'],
 ja:['{kind}人口（待機列含む）{used}/{cap}：追加できません','経済','軍事'],
})) ['population','economy','military'].forEach((key,i)=>STRINGS[locale]['trainingFlow.'+key]=values[i]);

for (const [locale, reasons] of Object.entries({
  'zh-Hant': ['住房無法提高文明軍事上限。', '增加住房可提高軍事人口供給。'],
  'zh-Hans': ['住房无法提高文明军事上限。', '增加住房可提高军事人口供给。'],
  en: ['Houses cannot raise this civilization’s military cap.', 'More housing can raise your military capacity.'],
  ja: ['家を増やしても、この文明の軍事人口上限は増えません。', '家を増やすと軍事人口の収容数を増やせます。'],
})) ['civilizationCap', 'housingCap'].forEach((key, index) => STRINGS[locale][`trainingFlow.${key}`] = reasons[index]);

for(const [locale,text]of Object.entries({
 'zh-Hant':'先將施工範圍內的己方單位移開，再放置建築。',
 'zh-Hans':'先将施工范围内的己方单位移开，再放置建筑。',
 en:'Move your units out of the construction area before placing the building.',
 ja:'建設予定地から味方ユニットを移動させてください。',
}))STRINGS[locale]['toast.unitOccupiesSite']=text;

for (const [locale, value] of Object.entries({
  'zh-Hant': '射程內：冷卻完成 {ready}／冷卻中 {cooling}',
  'zh-Hans': '射程内：冷却完成 {ready}／冷却中 {cooling}',
  en: 'In range: cooldown ready {ready} / cooling down {cooling}',
  ja: '射程内：クールダウン完了 {ready}／待機中 {cooling}',
})) STRINGS[locale]['readback.cooldown'] = value;

for(const [locale,value] of Object.entries({
 'zh-Hant':'友軍{name}阻擋{count}人',
 'zh-Hans':'友军{name}阻挡{count}人',
 en:'Blocked by allied {name}: {count}',
 ja:'味方の{name}により停止：{count}',
})) STRINGS[locale]['readback.friendBlockedType']=value;

for(const [locale,value] of Object.entries({
 'zh-Hant':'首箭準備中 {count}人',
 'zh-Hans':'首箭准备中 {count}人',
 en:'Preparing first shot: {count}',
 ja:'初射準備中：{count}',
})) STRINGS[locale]['readback.preparing']=value;

for (const [locale, value] of Object.entries({
 'zh-Hant': '仍有 {count} 名可見殘敵；留意工人與資源線。',
 'zh-Hans': '仍有 {count} 名可见残敌；留意工人与资源线。',
 en: '{count} visible enemies remain; protect workers and resource lines.',
 ja: '視認中の残敵 {count} 体。村人と資源線に注意。',
})) STRINGS[locale]['raid.residual'] = value;

for (const [locale, [label, help]] of Object.entries({
  'zh-Hant': ['取消施工', '停止施工並退回造價的 80%。'],
  'zh-Hans': ['取消施工', '停止施工并退回造价的 80%。'],
  en: ['Cancel Construction', 'Stop construction and recover 80% of its cost.'],
  ja: ['建設を中止', '建設を中止し、費用の80%を取り戻します。'],
})) {
  STRINGS[locale]['command.cancelConstruction'] = label;
  STRINGS[locale]['command.cancelConstructionHelp'] = help;
}

for (const [locale, message] of Object.entries({
  'zh-Hant': '村民遇襲！小地圖標出受擊位置。',
  'zh-Hans': '村民遇袭！小地图标出受击位置。',
  en: 'Villagers under attack! Check the minimap for the impact location.',
  ja: '村人が襲撃されています。ミニマップに被弾した位置を表示します。',
})) STRINGS[locale]['toast.workerAttacked'] = message;

for (const [locale, message] of Object.entries({
  'zh-Hant': '裂界原型等待部署。請讓出城心周圍的空間。',
  'zh-Hans': '裂界原型等待部署。请让出城心周围的空间。',
  en: 'Rift Prototype is waiting to deploy. Clear space around the Town Center.',
  ja: '裂界の試作機が配置を待っています。町の中心の周囲を空けてください。',
})) STRINGS[locale]['toast.prototypeBlocked'] = message;
