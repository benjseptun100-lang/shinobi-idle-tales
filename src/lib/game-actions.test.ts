import { describe, expect, it } from 'vitest';
import { CAMPAIGN, SKILLS, createGameState, stageReward } from './game';
import { createActionRuntime, executeGameAction, gameActionSchema } from './game-actions';
import { idleTick } from './rpg';
const now = Date.parse('2026-12-03T09:00:00Z');
const runtime = () => ({ ...createActionRuntime(now), auto: false });
describe('Verified connected game actions', () => {
 it('rejects supplied balances, timestamps, damage and random rolls', () => {
  for (const input of [{type:'sync',gold:200000},{type:'attack',now:now+10000},{type:'attack',damage:999999},{type:'summon',pool:'leaf',roll:0}]) expect(gameActionSchema.safeParse(input).success).toBe(false);
 });
 it('enforces the 300 ms manual cooldown using server time', () => {
  const first=executeGameAction(createGameState(),runtime(),{type:'attack'},now);
  const rapid=executeGameAction(first.state,first.runtime,{type:'attack'},now+299);
  expect(rapid.state.health).toBe(first.state.health);
  expect(executeGameAction(rapid.state,rapid.runtime,{type:'attack'},now+300).state.health).toBeLessThan(first.state.health);
 });
 it('grants chakra orbs only after the 20-30 s window and resets the ultimate', () => {
  const s=createGameState(); const early=executeGameAction(s,runtime(),{type:'orb'},now);
  expect(early.state.gold).toBe(s.gold); expect(early.message).toBe('Aucun orbe disponible pour le moment.');
  const ready={...createActionRuntime(now),auto:false,orbReadyAt:now};
  const goldOrb=executeGameAction(s,ready,{type:'orb'},now+1,()=>0.2);
  expect(goldOrb.state.gold).toBe(s.gold+stageReward(1)*3);
  expect(goldOrb.runtime.orbReadyAt).toBeGreaterThanOrEqual(now+20001);
  const ultimateOrb=executeGameAction(s,{...ready,ultimateAt:now},{type:'orb'},now+1,()=>0.9);
  expect(ultimateOrb.message).toBe('Orbe de chakra · ultime rechargé !');
  expect(ultimateOrb.runtime.ultimateAt).toBeLessThan(now);
 });
 it('enforces the eight-second ultimate cooldown', () => {
  const first=executeGameAction(createGameState(),runtime(),{type:'ultimate'},now);
  const rapid=executeGameAction(first.state,first.runtime,{type:'ultimate'},now+7999);
  expect(rapid.state.health).toBe(first.state.health);
  const next=executeGameAction(rapid.state,rapid.runtime,{type:'ultimate'},now+8000);expect(next.state.wins).toBe(1);expect(next.state.stage).toBe(2);
 });
 it('charges 150 gems per summon and refuses an unfunded summon', () => {
  const s=createGameState(); const result=executeGameAction(s,runtime(),{type:'summon',pool:'sand'},now,()=>0.5);
  expect(result.state.gems).toBe(s.gems-150); expect(result.state.ninjas).toHaveLength(5);
  const poor={...s,gems:149};expect(executeGameAction(poor,runtime(),{type:'summon',pool:'sand'},now).state.ninjas).toHaveLength(4);
 });
 it('advances idle gains only once for elapsed server seconds', () => {
  const s=createGameState(); const first=executeGameAction(s,runtime(),{type:'sync'},now+3000);
  const repeat=executeGameAction(first.state,first.runtime,{type:'sync'},now+3000);
  expect(first.state.idleGold).toBe(s.idleGold+6);expect(repeat.state.idleGold).toBe(first.state.idleGold);
 });
 it('does not create unlimited offline auto combat', () => {
  const result=executeGameAction(createGameState(),createActionRuntime(now),{type:'sync'},now+86400000);
  expect(result.state.wins).toBeLessThanOrEqual(1);expect(result.state.idleGold).toBe(240+28800*2);
 });
 it('charges level times forty for upgrades and advances the daily upgrade metric', () => {
  const s=createGameState();const result=executeGameAction(s,runtime(),{type:'upgrade',id:1},now);
  expect(result.state.gold).toBe(s.gold-12*40);expect(result.state.ninjas[0]?.level).toBe(13);expect(result.state.rpg.dailyUpgrades).toBe(1);
 });
 it('does not reward a claimed quest a second time', () => {
  const s={...createGameState(),wins:3};const first=executeGameAction(s,runtime(),{type:'quest',id:'iruka'},now);
  const repeat=executeGameAction(first.state,first.runtime,{type:'quest',id:'iruka'},now);
  expect(first.state.gold).toBe(s.gold+350);expect(repeat.state.gold).toBe(first.state.gold);
 });
 it('requires daily wins, an upgrade and collected loot before the 150-gem reward', () => {
  const s=createGameState();expect(executeGameAction(s,runtime(),{type:'daily'},now).state.gems).toBe(850);
  const eligible={...s,rpg:{...s.rpg,dailyKey:'2026-12-03',dailyWins:3,dailyUpgrades:1,dailyLoot:true}};
  const first=executeGameAction(eligible,runtime(),{type:'daily'},now);
  expect(first.state.gems).toBe(1000);expect(executeGameAction(first.state,first.runtime,{type:'daily'},now).state.gems).toBe(1000);
 });
 it('requires a server-started reflex challenge and rewards it only once', () => {
  const s=createGameState();expect(executeGameAction(s,runtime(),{type:'reflex-hit'},now).state.gems).toBe(850);
  const start=executeGameAction(s,runtime(),{type:'reflex-start'},now,()=>0);
  const hit=executeGameAction(start.state,start.runtime,{type:'reflex-hit'},now+950);
  expect(hit.state.gems).toBe(865);expect(executeGameAction(hit.state,hit.runtime,{type:'reflex-hit'},now+1000).state.gems).toBe(865);
 });
 it('requires eight timed signs for the 80-chakra seal', () => {
  let result={state:createGameState(),runtime:runtime()};
  for(let i=0;i<7;i++) result=executeGameAction(result.state,result.runtime,{type:'seal'},now+i*100);
  expect(result.state.chakra).toBe(0);
  result=executeGameAction(result.state,result.runtime,{type:'seal'},now+700);expect(result.state.chakra).toBe(80);
 });
 it('does not accept memory taps before the sequence has been shown', () => {
  const start=executeGameAction(createGameState(),runtime(),{type:'memory-start'},now,()=>0);
  const early=executeGameAction(start.state,start.runtime,{type:'memory-tap',sign:0},now+1);
  expect(early.runtime.memory?.cursor).toBe(0);expect(early.state.rpg.gamesWon).toBe(0);
 });
 it('does not reward an aim win without a server-started challenge', () => {
  const s=createGameState();const result=executeGameAction(s,runtime(),{type:'aim-shot'},now);
  expect(result.state.gold).toBe(s.gold);expect(result.state.rpg.gamesWon).toBe(0);
 });
 it('casts element jutsu with chakra and a shared cooldown', () => {
  const s={...createGameState(),chakra:100};
  const cast=executeGameAction(s,runtime(),{type:'skill',element:'Foudre'},now);
  expect(cast.state.chakra).toBe(100-(SKILLS['Foudre']?.cost ?? 0));
  expect(cast.state.health).toBeLessThan(s.health);
  const rapid=executeGameAction(cast.state,cast.runtime,{type:'skill',element:'Foudre'},now+1000);
  expect(rapid.state.health).toBe(cast.state.health);
 });
 it('evolves shinobis with medals and level thresholds', () => {
  const base=createGameState();
  const s={...base,items:{medal:42},ninjas:base.ninjas.map(n=>({...n,rarity:'SR',level:15}))};
  const evolved=executeGameAction(s,runtime(),{type:'evolve',id:1},now);
  expect(evolved.state.ninjas[0]?.rarity).toBe('SSR');
  expect(evolved.state.ninjas[0]?.power).toBe(Math.round(1240*1.5));
  expect(evolved.state.items?.medal).toBe(30);
  const again=executeGameAction(evolved.state,evolved.runtime,{type:'evolve',id:1},now+1);
  expect(again.state.ninjas[0]?.rarity).toBe('SSR');
  expect(again.state.items?.medal).toBe(30);
 });
 it('completes campaign nodes once, repeats for gold and seals later missions', () => {
  const first=executeGameAction(createGameState(),runtime(),{type:'campaign-node',id:1},now);
  expect(first.state.campaign?.progress).toBe(1);
  expect(first.state.gold).toBe(12480+(CAMPAIGN[0]?.gold ?? 0));
  expect(first.state.items?.potion).toBe(1);
  const repeat=executeGameAction(first.state,first.runtime,{type:'campaign-node',id:1},now+1000);
  expect(repeat.state.campaign?.progress).toBe(1);
  expect(repeat.state.gold).toBe(first.state.gold+Math.round((CAMPAIGN[0]?.gold ?? 0)*0.2));
  const sealed=executeGameAction(repeat.state,repeat.runtime,{type:'campaign-node',id:3},now+2000);
  expect(sealed.state.campaign?.progress).toBe(1);
  expect(sealed.state.gold).toBe(repeat.state.gold);
 });
 it('uses bag items with server-tracked ownership', () => {
  const s={...createGameState(),chakra:0,items:{potion:2,scroll:1}};
  const potion=executeGameAction(s,runtime(),{type:'use-item',item:'potion'},now);
  expect(potion.state.chakra).toBe(100);
  expect(potion.state.items?.potion).toBe(1);
  const scroll=executeGameAction(potion.state,potion.runtime,{type:'use-item',item:'scroll'},now);
  expect(scroll.state.rpg.xp).toBe(s.rpg.xp+250);
  expect(scroll.state.items?.scroll).toBe(0);
 });
 it('buys shop items at server-defined prices and rejects client-supplied costs', () => {
  const s=createGameState();
  const potion=executeGameAction(s,runtime(),{type:'buy-shop-item',item:'potion'},now);
  expect(potion.state.gold).toBe(s.gold-1500);
  expect(potion.state.items?.potion).toBe(1);
  const scroll=executeGameAction(s,runtime(),{type:'buy-shop-item',item:'scroll'},now);
  expect(scroll.state.gold).toBe(s.gold-2500);
  expect(scroll.state.items?.scroll).toBe(1);
  const medal=executeGameAction(s,runtime(),{type:'buy-shop-item',item:'medal'},now);
  expect(medal.state.gold).toBe(s.gold-5000);
  expect(medal.state.items?.medal).toBe(1);
  expect(gameActionSchema.safeParse({type:'buy-shop-item',item:'medal',cost:1}).success).toBe(false);
  const poor=executeGameAction({...s,gold:1499},runtime(),{type:'buy-shop-item',item:'potion'},now);
  expect(poor.state.gold).toBe(1499);
  expect(poor.state.items?.potion).toBeUndefined();
  expect(poor.message).toBe('Ryō insuffisants !');
 });
 it('claims gem rewards only for completed achievements', () => {
  const s={...createGameState(),wins:10};
  const done=executeGameAction(s,runtime(),{type:'achievement',id:'wins-10'},now);
  expect(done.state.gems).toBe(s.gems+50);
  expect(done.state.achievements).toContain('wins-10');
  const repeat=executeGameAction(done.state,done.runtime,{type:'achievement',id:'wins-10'},now+1);
  expect(repeat.state.gems).toBe(done.state.gems);
  const locked=executeGameAction(s,runtime(),{type:'achievement',id:'wins-100'},now);
  expect(locked.state.gems).toBe(s.gems);
 });
 it('serves chapter 4 and 5 finale data through the campaign', () => {
  const node16=CAMPAIGN.find(n=>n.id===16);
  expect(node16?.chapter).toBe(4);
  const finale=CAMPAIGN.at(-1);
  expect(finale?.id).toBe(30);
  expect(finale?.boss).toBe(true);
  expect(finale?.items?.medal).toBe(20);
  const strong={...createGameState(),ninjas:createGameState().ninjas.map(n=>({...n,power:400000,element:'Feu'}))};
  const prior={...strong,campaign:{progress:15}};
  const done=executeGameAction(prior,runtime(),{type:'campaign-node',id:16},now);
  expect(done.state.campaign?.progress).toBe(16);
  expect(done.state.gold).toBe(prior.gold+(node16?.gold ?? 0));
 });
 it('enforces campaign combat conditions per mission', () => {
  const strong={...createGameState(),ninjas:createGameState().ninjas.map(n=>({...n,power:400000}))};
  const sealedVent={...strong,campaign:{progress:2},ninjas:strong.ninjas.map(n=>({...n,element:'Foudre'}))};
  const blocked=executeGameAction(sealedVent,runtime(),{type:'campaign-node',id:3},now);
  expect(blocked.state.campaign?.progress).toBe(2);
  expect(blocked.message).toContain('Défi');
  const ventReady={...strong,campaign:{progress:2}};
  const ventDone=executeGameAction(ventReady,runtime(),{type:'campaign-node',id:3},now+1);
  expect(ventDone.state.campaign?.progress).toBe(3);
  const lowLevel={...strong,campaign:{progress:3},ninjas:strong.ninjas.map(n=>({...n,level:5}))};
  const blockedLevel=executeGameAction(lowLevel,runtime(),{type:'campaign-node',id:4},now+2);
  expect(blockedLevel.state.campaign?.progress).toBe(3);
  expect(blockedLevel.message).toContain('niveau 8');
 });
 it('reports soul awakening when a summon lands on an owned ninja', () => {
  const s=createGameState();
  const done=executeGameAction(s,runtime(),{type:'summon',pool:'leaf'},now,()=>0);
  expect(done.state.ninjas).toHaveLength(4);
  expect(done.state.ninjas.find(n=>n.name==='Naruto')?.grade).toBe(1);
  expect(done.message).toContain('Éveil d’âme');
 });
 it('assigns a bench ninja to any selected team slot', () => {
  let s=createGameState();
  s=executeGameAction(s,runtime(),{type:'summon',pool:'leaf'},now,()=>4/6).state;
  s=executeGameAction(s,runtime(),{type:'summon',pool:'sand'},now+1,()=>0.5).state;
  expect(s.ninjas).toHaveLength(6);
  const gaara=s.ninjas[5]!;
  const sakuraId=s.ninjas[2]!.id;
  const done=executeGameAction(s,runtime(),{type:'team',id:gaara.id,slot:2},now+2);
  expect(done.state.ninjas[2]?.id).toBe(gaara.id);
  expect(done.state.ninjas[5]?.id).toBe(sakuraId);
  expect(done.state.ninjas).toHaveLength(6);
 });
 it('evolves rarity through soul grades when medals are missing', () => {
  const base={...createGameState(),items:{medal:0}};
  const sakuraId=base.ninjas.find(n=>n.name==='Sakura')!.id;
  const s={...base,ninjas:base.ninjas.map(n=>n.id===sakuraId?{...n,level:15,grade:12}:n)};
  const done=executeGameAction(s,runtime(),{type:'evolve',id:sakuraId},now);
  const sakura=done.state.ninjas.find(n=>n.id===sakuraId)!;
  expect(sakura.rarity).toBe('SSR');
  expect(sakura.grade).toBe(0);
  expect(done.state.items?.medal).toBe(0);
  expect(done.message).toContain('voie des âmes');
 });
 it('runs the auto battle at the exact x1/x2/x3 cadences', () => {
  const base={...createActionRuntime(now),auto:true,speed:1 as const};
  const r1=executeGameAction(createGameState(),base,{type:'sync'},now+800);
  expect(r1.runtime.battleAt).toBe(now+800);
  const r2=executeGameAction(createGameState(),{...base,speed:2},{type:'sync'},now+800);
  expect(r2.runtime.battleAt).toBe(now+800);
  const r3=executeGameAction(createGameState(),{...base,speed:3},{type:'sync'},now+750);
  expect(r3.runtime.battleAt).toBe(now+750);
  const r3b=executeGameAction(createGameState(),{...base,speed:3},{type:'sync'},now+749);
  expect(r3b.runtime.battleAt).toBe(now+500);
 });
 it('runs the daily guild boss with scaling power and rewards', () => {
  const s=createGameState();
  const win=executeGameAction(s,runtime(),{type:'guild-boss'},now);
  expect(win.state.guildBosses).toBe(1);
  expect(win.state.guildBossKey).toBe(new Date(now).toISOString().slice(0,10));
  expect(win.state.gems).toBe(s.gems+60);
  expect(win.state.items?.medal).toBe(2);
  const locked=executeGameAction(win.state,win.runtime,{type:'guild-boss'},now+1000);
  expect(locked.state.gems).toBe(win.state.gems);
  expect(locked.message).toContain('demain');
  const weak={...createGameState(),guildBosses:5};
  const fail=executeGameAction(weak,runtime(),{type:'guild-boss'},now);
  expect(fail.state.guildBosses).toBe(5);
  expect(fail.message).toContain('repousse');
 });
 it('trains a ninja with chakra as an alternative leveling path', () => {
  const s={...createGameState(),chakra:100};
  const done=executeGameAction(s,runtime(),{type:'train-ninja',id:3},now);
  expect(done.state.ninjas[2]?.level).toBe(11);
  expect(done.state.ninjas[2]?.power).toBe(960);
  expect(done.state.chakra).toBe(40);
  expect(done.message).toContain('dojo');
  const poor=executeGameAction({...s,chakra:59},runtime(),{type:'train-ninja',id:3},now+1);
  expect(poor.state.ninjas[2]?.level).toBe(10);
  expect(poor.state.chakra).toBe(59);
 });
 it('reorders the active team between posts before a mission', () => {
  const s=createGameState();
  const done=executeGameAction(s,runtime(),{type:'team',id:1,slot:2},now);
  expect(done.state.ninjas[0]?.name).toBe('Sakura');
  expect(done.state.ninjas[2]?.name).toBe('Naruto');
 });
 it('seals roaming spirits and captures rogue pupils through the hunt order', () => {
  const s=createGameState();
  const strong={...s,ninjas:s.ninjas.map(n=>({...n,power:200000}))};
  const first=executeGameAction(strong,runtime(),{type:'hunt-spirit',id:'enka'},now);
  expect(first.state.hunts?.spirits).toEqual(['enka']);
  expect(first.state.gems).toBe(s.gems+80);
  const skip=executeGameAction(strong,runtime(),{type:'hunt-spirit',id:'raika'},now);
  expect(skip.message).toContain('précédent');
  const rogue=executeGameAction(first.state,runtime(),{type:'hunt-rogue',id:'reiko'},now);
  expect(rogue.state.hunts?.rogues).toEqual(['reiko']);
  expect(rogue.message).toContain('Prunelle Panoptique');
  const fed=idleTick(rogue.state,10);
  expect(fed.idleChakra).toBe(s.idleChakra+12);
 });
});
