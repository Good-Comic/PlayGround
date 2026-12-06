import { UNIT_TYPES } from './data.js';
import { t } from './i18n.js';

export function trainingDuration(game, type) {
  const def = UNIT_TYPES[type];
  return def ? def.trainTime * (type === 'recruiter' ? game.effects.recruiterTrainMul : 1) / game.effects.trainSpeedMul : null;
}
export function manualTrainingState(game, building, type) {
  if (!building?.alive || building.team !== 'player' || !game.buildings.includes(building) || building.construction < 1 || !game.trainableFor(building).includes(type)) return null;
  const cost = game.unitCost(type, building.type === 'market');
  const gaps = Object.fromEntries(Object.entries(cost).filter(([r,n]) => (game.resources[r] || 0) < n).map(([r,n]) => [r, n - (game.resources[r] || 0)]));
  const restriction = game.trainingRestriction(type), population = game.hasPopulationRoom(type), full = building.queue.length >= 5;
  return { cost, gaps, seconds: trainingDuration(game,type), restriction, population, full, queued: building.queue.length,
    status: restriction || (!population ? 'population' : Object.keys(gaps).length ? 'resources' : full ? 'queue' : 'ready') };
}
export const trainingNumber = n => {
  if (n > 0 && n < .01) return '<0.01';
  const rounded=Number(n.toFixed(2));
  return (rounded===n?'':'≈')+String(rounded);
};
export function trainingShortage(game, cost) {
  const resources = Object.entries(cost).filter(([r,n])=>(game.resources[r]||0)<n).map(([r,n])=>t('resourceType.'+r)+' '+trainingNumber(n-(game.resources[r]||0))).join(' · ');
  return t('trainingFlow.missing',{resources});
}
export function trainingPopulation(game, type) {
  const economic=UNIT_TYPES[type]?.category==='villager';
  const summary = t('trainingFlow.population', {
    kind: t(economic ? 'trainingFlow.economy' : 'trainingFlow.military'),
    used: (economic ? game.economicPopulation : game.militaryPopulation) + game.queuedPopulation(economic),
    cap: economic ? game.economicPopCap : game.militaryPopCap,
  });
  if (economic) return summary;
  const civilizationCap = game.effects.militaryPopCap;
  const atCivilizationCap = civilizationCap > 0 && game.popCap >= civilizationCap;
  const reason = t(atCivilizationCap ? 'trainingFlow.civilizationCap' : 'trainingFlow.housingCap');
  return `${summary} · ${reason}`;
}
export function trainingHelp(game, building, type) {
  const view = manualTrainingState(game,building,type);
  if (!view) return '';
  const cost = Object.entries(view.cost).map(([r,n])=>`${n}${t('resourceShort.'+r)}`).join(' · ');
  const base = t('command.trainTooltip',{unit:t('unit.'+type+'.name'),cost,time:trainingNumber(view.seconds)});
  const reason = view.restriction === 'age' ? t('training.ageRequired',{age:t('age.'+(UNIT_TYPES[type].minAge||2))})
    : view.restriction ? t('trainingFlow.restricted') : !view.population ? trainingPopulation(game,type)
    : Object.keys(view.gaps).length ? trainingShortage(game,view.cost)
    : view.full ? t('toast.queueFull') : t('trainingFlow.batch');
  return `${base} · ${reason} · ${t('trainingFlow.capacity',{count:view.queued})}`;
}
export function trainingQueueText(game, building) {
  const queue = building?.queue;
  if (!queue?.length) return '';
  const first=queue[0], next=queue.slice(1).map(item=>t('unit.'+item.type+'.name')).join(' → ');
  const head=first.remaining<=0 ? t('rally.spawnBlocked') : t('selection.trainingProgress',{unit:t('unit.'+first.type+'.name'),seconds:Math.ceil(first.remaining)});
  const remaining=queue.reduce((n,item)=>n+Math.max(0,item.remaining),0);
  return head + (next ? ' · '+t('trainingFlow.next',{units:next}) : '')
    + (queue.length>1&&first.remaining>0 ? ' · '+t('trainingFlow.total',{seconds:Math.ceil(remaining)}) : '')
    + ' · '+t('trainingFlow.capacity',{count:queue.length});
}
