import { createRescue } from './expeditions.js';
import { UNIT_TYPES } from './data.js';
import { t } from './i18n.js';
export function updateWorkshop(g){
  if(!g.workshopInitialized){const p=createRescue(g,8,g.expedition);g.workshop=p?{x:p.x,y:p.y,used:false,unitId:null}:null;g.workshopInitialized=true;}
}
export function workshopReady(g){return !g.inMenu&&!g.paused&&!g.placement&&['prep','wave'].includes(g.phase)&&g.hero?.alive&&g.workshop&&!g.workshop.used&&Math.hypot(g.hero.x-g.workshop.x,g.hero.y-g.workshop.y)<=2;}
export function sendWorkshop(g){const p=g.workshop;if(!p||p.used||g.inMenu||g.paused||g.placement||!g.hero?.alive||!['prep','wave'].includes(g.phase))return false;if(g.heroControl)g.toggleHeroControl();g.orderMode=null;g.setSelection([g.hero]);g.commandMove([g.hero],p.x,p.y);g.focusAt(p.x,p.y);return true;}
export function workshopBlocker(g, type) {
  if (!g.workshop || g.workshop.used || !['ram', 'mangonel'].includes(type)) return 'unavailable';
  if (!g.hero?.alive) return 'hero';
  if (g.inMenu || g.paused || g.placement || !['prep', 'wave'].includes(g.phase)) return 'unavailable';
  if (!workshopReady(g)) return 'approach';
  if (!g.canAfford({ wood: 80 })) return 'wood';
  return g.hasPopulationRoom(type) ? null : 'population';
}
export function buyWorkshop(g,type){
  if(workshopBlocker(g,type))return false;
  const p=g.workshop,def=UNIT_TYPES[type],probe={...g.hero,type,typeDef:def};
  const spot=[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[1.2,1.2],[-1.2,-1.2]].find(([x,y])=>g.isWalkable(p.x+x,p.y+y,probe)&&!g.units.some(u=>u.alive&&Math.hypot(u.x-p.x-x,u.y-p.y-y)<(u.typeDef.radius||.25)+def.radius));
  const u = spot ? g.spawnUnit(type, p.x + spot[0], p.y + spot[1], 'player', { expireIn: 30 }) : null;
  if (!u) {
    g.toast(t('workshop.blocked.clearance'), 'bad', 2800);
    return false;
  }
  g.pay({wood:80});p.used=true;p.unitId=u.id;p.unitType=type;if(g.heroControl)g.toggleHeroControl();g.orderMode=null;g.setSelection([u]);g.sound?.complete?.();g.toast(t('workshop.started',{unit:t('unit.'+type+'.name')}),'good',4000);return true;
}
export function drawWorkshop(ctx,g,project){const p=g.workshop;if(!p||p.used)return;const s=project(p.x,p.y),z=g.camera.zoom;ctx.save();ctx.translate(s.x,s.y);ctx.strokeStyle='#9bdaec';ctx.fillStyle='#192b31';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,22*z,11*z,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillRect(-22*z,-44*z,44*z,26*z);ctx.strokeRect(-22*z,-44*z,44*z,26*z);ctx.fillStyle='#e6fbff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('30s',0,-27*z);ctx.restore();}
export function installWorkshopUI(g,ui){
  const box=document.createElement('details');box.id='workshop-expedition';box.innerHTML='<summary></summary><p></p><button type="button" data-workshop="go"></button><button type="button" data-workshop="mangonel"></button><button type="button" data-workshop="ram"></button>';document.querySelector('#rescue-expedition').append(box);
  for(const b of box.querySelectorAll('button'))b.onclick=()=>{if(document.querySelector('dialog[open]')||ui.boonsOpen||ui.pauseOpen||ui.settingsOpen||ui.gmOpen)return;b.dataset.workshop==='go'?sendWorkshop(g):buyWorkshop(g,b.dataset.workshop);last=0;};
  let last=0;const old=ui.update.bind(ui);ui.update=(...a)=>{old(...a);const p=g.workshop;box.hidden=!p;if(!p||performance.now()-last<100)return;last=performance.now();
    const unit=g.units.find(u=>u.id===p.unitId&&u.alive),remaining=unit?Math.max(0,Math.ceil(unit.expireIn)):0;
    const set=(e,v)=>{if(e.textContent!==v)e.textContent=v;};set(box.querySelector('summary'),t('workshop.title'));
    const blockers = { ram: workshopBlocker(g, 'ram'), mangonel: workshopBlocker(g, 'mangonel') };
    const commonBlocker = blockers.ram === blockers.mangonel ? blockers.ram : null;
    const blockedText = reason => reason && reason !== 'unavailable'
      ? t(`workshop.blocked.${reason}`, { missing: Math.ceil(80 - g.resources.wood) }) : '';
    let message = t('workshop.help') + (g.phase === 'prep' ? ' ' + t('workshop.prepWarning') : '');
    if (p.used) message = remaining ? t('workshop.remaining', { seconds: remaining }) : t('workshop.done');
    else message = blockedText(commonBlocker) || message;
    set(box.querySelector('p'), message);
    for (const button of box.querySelectorAll('button')) {
      const kind = button.dataset.workshop;
      set(button, kind === 'go' ? t('rescue.go') : t('workshop.borrow', { unit: t(`unit.${kind}.name`) }));
      button.disabled = kind === 'go' ? p.used || g.inMenu || g.paused || !!g.placement || !g.hero?.alive : !!blockers[kind];
      button.title = kind === 'go' ? '' : blockedText(blockers[kind]);
    }
  };
}
