import {arcadible} from '@arcadible/sdk';
import {LEVELS,makeState,step,position,switchTrack,reverse,medal} from './engine.js';
import {draw,C} from './render.js';
import {createProgressStore} from './progress.js';

await arcadible.init({ splash: true });
const $=id=>document.getElementById(id);
const {progress, load, save} = createProgressStore(arcadible.saves, LEVELS.length, notice);
let held = false, started = false, frameId = 0;
let state=null,screen='intro',paused=false,audioCtx,trail=[],particles=[],last=0,clock=0,toastUntil=0,lastHUD='',modalAction=()=>{},secondaryAction=()=>{},previousFocus=null;
const hero=makeState(3);hero.hazards=[];hero.gems.forEach((g,i)=>{if(i%3===0){g.taken=true;hero.collected++;}});
let heroCounter=0;
function tone(freq=440,duration=.12,type='sine',gain=.07,delay=0){if(progress.muted||!audioCtx||audioCtx.state!=='running')return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime+delay);g.gain.setValueAtTime(0,audioCtx.currentTime+delay);g.gain.linearRampToValueAtTime(gain,audioCtx.currentTime+delay+.008);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+delay+duration);o.connect(g).connect(audioCtx.destination);o.start(audioCtx.currentTime+delay);o.stop(audioCtx.currentTime+delay+duration+.01);}
function wakeAudio(){try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}}
function notice(text){$('save-notice').textContent=text;$('save-notice').classList.remove('hidden');}
function setScreen(name){screen=name;for(const id of ['intro','play','levels'])$(id).classList.toggle('hidden',id!==name);$('pause').classList.toggle('hidden',name!=='play');$('overlay').classList.add('hidden');paused=false;window.scrollTo(0,0);}
function start(index){wakeAudio();state=makeState(index);trail=[];particles=[];lastHUD='';setScreen('play');$('stage-number').textContent=`CONSTELLATION ${String(index+1).padStart(2,'0')} / 09`;$('stage-name').textContent=state.level.name;$('coordinates').textContent=`CHART ${String(index+1).padStart(3,'0')}`;$('hint').textContent=state.level.note;$('board').focus({preventScroll:true});hud();toast(index===0?'You are the white shuttle. Collect the gold sparks.':state.level.name,3);tone(220,.35);}
function atlas(){setScreen('levels');$('level-grid').replaceChildren();LEVELS.forEach((level,i)=>{const b=document.createElement('button');b.className='level-card';b.disabled=i>progress.unlocked;const best=progress.best[i];b.innerHTML=`<strong>${String(i+1).padStart(2,'0')}</strong><b>${level.name}</b><span>${best?'✦'.repeat(best.medal):i>progress.unlocked?'LOCKED':'◇'}</span>`;b.addEventListener('click',()=>start(i));$('level-grid').append(b);});$('back').focus({preventScroll:true});}
function toast(text,seconds=2){$('toast').textContent=text;toastUntil=clock+seconds;$('toast').classList.add('show');}
function hud(){if(!state)return;const key=[state.collected,state.health,state.armed,Math.floor(state.elapsed)].join();if(key===lastHUD)return;lastHUD=key;$('count').innerHTML=`${String(state.collected).padStart(2,'0')} <small>/ ${String(state.gems.length).padStart(2,'0')}</small>`;$('hearts').textContent='◆ '.repeat(state.health)+'◇ '.repeat(3-state.health);$('hearts').setAttribute('aria-label',`${state.health} lives`);$('timer').textContent=timeText(state.elapsed);$('switch').classList.toggle('armed',state.armed);$('switch').setAttribute('aria-pressed',String(state.armed));$('switch-label').textContent=state.armed?'Switch queued':'Queue switch';$('switch-help').textContent=state.armed?'Tap again to cancel':'At the next junction';}
function timeText(seconds){return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;}
function action(which){if(screen!=='play'||paused||state.status!=='playing')return;wakeAudio();if(which==='switch'){switchTrack(state);tone(state.armed?440:330,.08); }else{reverse(state);tone(260,.1);}hud();}
function burst(x,y,color,n=15){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=.2+Math.random()*.6;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,color});}}
function modal(kicker,mark,title,copy,primary,fn,secondary,other,stats=''){previousFocus=document.activeElement;$('modal-kicker').textContent=kicker;$('modal-mark').textContent=mark;$('modal-title').textContent=title;$('modal-copy').textContent=copy;$('modal-stats').innerHTML=stats;$('modal-primary').textContent=primary;$('modal-secondary').textContent=secondary;modalAction=fn;secondaryAction=other;$('overlay').classList.remove('hidden');$('modal-primary').focus({preventScroll:true});}
function resume(){paused=false;$('overlay').classList.add('hidden');wakeAudio();$('board').focus({preventScroll:true});}
function pause(){if(screen!=='play'||state.status!=='playing'||paused)return;paused=true;if(audioCtx?.state==='running')audioCtx.suspend().catch(()=>{});save();modal('TAKE A BREATH','Ⅱ','Between the stars.','Your thread will be right here when you return.','Keep weaving',resume,'Constellation atlas',atlas);}
function complete(){const stars=medal(state),i=state.index;const best=progress.best[i];progress.best[i]={medal:Math.max(stars,best?.medal||0),time:Math.min(state.elapsed,best?.time??Infinity)};progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length-1,i+1));save();[392,494,587,784].forEach((f,n)=>tone(f,.5,'sine',.06,n*.12));const final=i===LEVELS.length-1;modal(final?'THE COLLECTION IS COMPLETE':'CONSTELLATION WOVEN','✦'.repeat(stars),final?'A small infinity.':'Beautifully connected.',final?'Nine constellations, one continuous thread. Revisit your atlas to chase a perfect three-star weave.':'One star for finishing. One for a flawless weave. One for beating the target time.',final?'Explore your atlas':'Weave the next',()=>final?atlas():start(i+1),'Weave this one again',()=>start(i),`<div>${timeText(state.elapsed)}<small>YOUR TIME</small></div><div>${timeText(state.level.par)}<small>TARGET</small></div><div>${state.hits}<small>HITS</small></div>`);}
function events(){for(const e of state.events.splice(0)){const p=position(state);if(e.type==='collect'){const r=state.level.rings[e.ring];burst(r[0]+Math.cos(e.angle),r[1]+Math.sin(e.angle),C.gold,10);tone([330,392,440,494,587,659][(state.collected-1)%6],.25);if(state.collected===1&&state.index===0)toast('Press Space or Queue switch to change rings.',3);}if(e.type==='switch'){trail=[];burst(e.x,e.y,C.mint,14);tone(196,.16,'triangle');}if(e.type==='hit'){burst(p.x,p.y,C.coral,22);tone(90,.25,'sawtooth',.025);toast('Thread frayed. Reverse or switch to dodge coral.',2.8);}if(e.type==='open'){toast('All starlight collected. Find the glowing diamond!',4);[440,587,880].forEach((f,i)=>tone(f,.3,'sine',.05,i*.1));$('hint').textContent='The exit is open. Enter the glowing mint diamond.';}if(e.type==='won')complete();if(e.type==='lost'){save();modal('A THREAD, NOT AN END','↶','Try another route.','Coral sparks took your last thread. Reverse to avoid them, or queue a switch before a junction.','Try again',()=>start(state.index),'Constellation atlas',atlas);}}}
function frame(ts){const dt=Math.min((ts-last)/1000||0,.04);last=ts;clock+=dt;if(screen==='intro'){hero.angle+=dt*.35;heroCounter+=dt;if(heroCounter>12){hero.ring=(hero.ring+1)%hero.level.rings.length;heroCounter=0;}draw($('hero'),hero,clock,[],[],true);}if(screen==='play'&&state){if(!paused&&state.status==='playing'){step(state,dt);events();const p=position(state);trail.push(p);if(trail.length>42)trail.shift();}particles=particles.filter(p=>p.life>0);if(!paused)for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.5;}draw($('board'),state,clock,trail,particles);hud();}if(clock>toastUntil)$('toast').classList.remove('show');frameId = requestAnimationFrame(frame);}
$('begin').onclick=()=>start(progress.unlocked);$('browse').onclick=atlas;$('back').onclick=()=>setScreen('intro');$('home').onclick=()=>{if(screen==='play'&&state.status==='playing')pause();else setScreen('intro');};$('switch').onclick=()=>action('switch');$('reverse').onclick=()=>action('reverse');$('restart').onclick=()=>start(state.index);$('pause').onclick=pause;$('modal-primary').onclick=()=>modalAction();$('modal-secondary').onclick=()=>secondaryAction();$('sound').onclick=()=>{progress.muted=!progress.muted;wakeAudio();$('sound').textContent=progress.muted?'♩':'♪';$('sound').setAttribute('aria-label',progress.muted?'Enable sound':'Mute sound');$('sound').classList.toggle('off',progress.muted);save();if(!progress.muted)tone(440,.2);};
// A tap anywhere on the chart also queues a switch. Both actions have large buttons.
$('board').addEventListener('pointerdown',e=>{e.preventDefault();action('switch');});
document.addEventListener('keydown',e=>{
  if ($('app').inert) return;
  if(e.key==='Tab'&&!$('overlay').classList.contains('hidden')){const buttons=[$('modal-primary'),$('modal-secondary')];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[1].focus();}else if(!e.shiftKey&&document.activeElement===buttons[1]){e.preventDefault();buttons[0].focus();}return;}
  if(e.repeat)return;
  if(e.code==='KeyM'){e.preventDefault();$('sound').click();return;}
  if((e.code==='Escape'||e.code==='KeyP')&&screen==='play'){e.preventDefault();if(paused)resume();else pause();return;}
  if(screen!=='play'||!$('overlay').classList.contains('hidden'))return;
  // Preserve Space/Enter activation of focused UI buttons for keyboard navigation.
  if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON')return;
  if(e.code==='Space'||e.code==='ArrowRight'){e.preventDefault();action('switch');}
  if(['KeyX','ArrowUp','ArrowLeft'].includes(e.code)){e.preventDefault();action('reverse');}
  if(e.code==='KeyR'){e.preventDefault();start(state.index);}
});
function startLoop() {
  if (!started || held || frameId) return;
  last = performance.now();
  frameId = requestAnimationFrame(frame);
}

function holdGame() {
  held = true;
  $('app').inert = true;
  cancelAnimationFrame(frameId);
  frameId = 0;
  if (audioCtx) audioCtx.suspend().catch(() => {});
  return save();
}

function releaseGame() {
  held = false;
  if (!started) return;
  $('app').inert = false;
  // Give the player a chance to get ready before the shuttle moves again.
  pause();
  startLoop();
}

arcadible.on('pause', holdGame);
arcadible.on('resume', releaseGame);
if (arcadible.build === null) {
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => document.hidden ? holdGame() : releaseGame());
  window.addEventListener('pagehide', save);
  if (document.hidden) holdGame();
}

setScreen('intro');
if (arcadible.saves.where === 'memory') notice('Progress lasts until you close this game.');
await load();
if (progress.unlocked) $('begin').innerHTML = 'Continue weaving <span>↗</span>';
$('sound').textContent = progress.muted ? '♩' : '♪';
$('sound').setAttribute('aria-label', progress.muted ? 'Enable sound' : 'Mute sound');
$('sound').classList.toggle('off', progress.muted);
draw($('hero'), hero, clock, [], [], true);
await arcadible.splash.hide();
started = true;
$('app').inert = held;
startLoop();
// A read-only snapshot is useful for reproducible browser diagnostics; no cheats ship.
window.orbitLoom={snapshot:()=>state?JSON.parse(JSON.stringify({screen,paused,index:state.index,ring:state.ring,angle:state.angle,dir:state.dir,armed:state.armed,health:state.health,collected:state.collected,total:state.gems.length,status:state.status,elapsed:state.elapsed,speed:state.speed,gems:state.gems,gates:state.gates,hazards:state.hazards,exit:state.exit})):({screen})};
