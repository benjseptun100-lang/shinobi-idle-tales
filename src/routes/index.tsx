import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Swords, Users, Sparkles, ScrollText, Play, Coins, Gem, Zap, Wind, Mountain, Gift, Clock, ChevronRight, Check, Shield, Pause, Flame, Volume2, UserRound, Crown, Flag, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import forest from '@/assets/forest-battle-refined.png';
import { NinjaPortrait as Portrait } from '@/components/ninja-portrait';
import { NinjaCodex } from '@/components/ninja-codex';
import { VillageShop } from '@/components/village-shop';
import { SummonShrines } from '@/components/summon-shrines';
import { ClickImpact, SoundToggle } from '@/components/combat-effects';
import { useGameSound } from '@/hooks/use-game-sound';
import intro from '@/assets/shinobi-intro.webm.asset.json';
import introPoster from '@/assets/shinobi-intro.jpg.asset.json';
import { ACHIEVEMENTS, CAMPAIGN, MANUAL_ATTACK_COOLDOWN, SKILLS, TRAIN_CHAKRA_COST, achievementProgress, battleDamage, ninjaPower, teamPower, challengeText, enemyHealth, evolutionPath, upgradeCost, type Ninja, type SummonPoolId } from '@/lib/game';
import { useGameProgress } from '@/hooks/use-game-progress';
import { GameAccount } from '@/components/game-account';
import { VipPanel } from '@/components/vip-panel';
import { supabase } from '@/integrations/supabase/client';
import { getPaymentEnvironment, subscriptionActive } from '@/lib/payments';
import { NinjaHub } from '@/components/ninja-hub';
import { CharacterPanel, VillagePanel } from '@/components/rpg-world';
import { ExtraMinigames } from '@/components/extra-minigames';
import { DojoDuel } from '@/components/dojo-duel';
import { SeasonalEvent } from '@/components/seasonal-event';
import { TalentTree } from '@/components/talent-tree';
import { BagPanel } from '@/components/bag-panel';
import type { TalentNodeId } from '@/lib/talents';
import { AdminPanel } from '@/components/admin-panel';
import { useWebMCP } from 'use-webmcp-tool';
import { runWebMCPTool } from '@/lib/webmcp-telemetry';
import { LegalLinks } from '@/components/legal-page';
import { playerLevel, rankName, xpGoal } from '@/lib/rpg';
import { Map as MapIcon, Sword } from 'lucide-react';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Shinobi - Idle Chronicles | L’aventure commence' },
    { name: 'description', content: 'Formez votre équipe de ninjas, maîtrisez le chakra et explorez la forêt dans Shinobi - Idle Chronicles, un jeu idle inspiré des animés.' },
    { property: 'og:title', content: 'Shinobi - Idle Chronicles | L’aventure commence' },
    { property: 'og:description', content: 'Une aventure ninja : combats automatiques, invocations et équipe à améliorer.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
const tabs = [ { id: 'adventure', label: 'Aventure', icon: Swords }, { id: 'campagne', label: 'Campagne', icon: Flag }, { id: 'ninjas', label: 'Ninjas', icon: Users }, { id: 'summons', label: 'Invocation', icon: Sparkles }, { id: 'village', label: 'Village', icon: MapIcon }, { id: 'hero', label: 'Héros', icon: Sword }, { id: 'missions', label: 'Missions', icon: ScrollText }, { id: 'hub', label: 'Espace', icon: UserRound } ];
const fmt = (n: number) => n.toLocaleString('fr-FR');
function Index() {
  const [view, setView] = useState('adventure');
  useEffect(() => { if (new URLSearchParams(window.location.search).get('checkout') === 'success') setView('hub'); }, []);
  const { state, runtime, act, ready, busy, userId, status: saveStatus, sync } = useGameProgress();
  const auto = runtime.auto;
  const sound = useGameSound();
  const [marketPower, setMarketPower] = useState(0);
  const [vipActive, setVipActive] = useState(false);
  useEffect(() => {
    let active = true;
    setMarketPower(0);
    setVipActive(false);
    const refreshPower = async () => {
      if (!userId) return;
      const environment = getPaymentEnvironment();
      const [{ data, error }, subscriptions] = await Promise.all([
        supabase.rpc('market_equipment_power', { check_env: environment }),
        supabase.from('subscriptions').select('status,current_period_end').eq('user_id', userId).eq('environment', environment),
      ]);
      if (active && !error) setMarketPower(data ?? 0);
      if (active && !subscriptions.error) setVipActive(subscriptions.data?.some(sub => subscriptionActive(sub)) ?? false);
    };
    void refreshPower();
    window.addEventListener('market-equipment-changed', refreshPower);
    window.addEventListener('focus', refreshPower);
    window.addEventListener('vip-account-changed', refreshPower);
    return () => { active = false; window.removeEventListener('market-equipment-changed', refreshPower); window.removeEventListener('focus', refreshPower); window.removeEventListener('vip-account-changed', refreshPower); };
  }, [userId, view]);
  const speed = runtime.speed;
  const [selected, setSelected] = useState<number | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [notice, setNotice] = useState('');
  const [ultimateReady, setUltimateReady] = useState(true);
  const [manualReady, setManualReady] = useState(true);
  const [hitSequence, setHitSequence] = useState(0);
  const level = playerLevel(state.rpg.xp);
  const rank = rankName(level);
  const [summoned, setSummoned] = useState<Ninja | null>(null);
  const [rareReveal, setRareReveal] = useState(false);
  const totalPower = teamPower(state, marketPower);
  const ninja = state.ninjas.find(n => n.id === selected);
  useEffect(() => { if (manualReady) return; const timer = setTimeout(() => setManualReady(true), MANUAL_ATTACK_COOLDOWN); return () => clearTimeout(timer); }, [manualReady]);
  async function strike() {
    if (!ready || !manualReady || busy) return;
    setManualReady(false); setHitSequence(v => v + 1); sound.play('attack');
    const result = await act({ type: 'attack' });
    if (result?.message) setNotice(result.message);
  }
  async function ultimate() {
    if (!ready || !ultimateReady || busy) return;
    sound.play('ultimate');
    const result = await act({ type: 'ultimate' });
    if (result && !result.message) { setUltimateReady(false); setNotice('Rasengan ! Une vague de chakra frappe l’ennemi.'); }
    else setNotice(result?.message ?? 'Action non confirmée. Réessayez.');
  }
  async function combatSettings(enabled: boolean, nextSpeed: 1 | 2 | 3) {
    await act({ type: 'auto', enabled, speed: nextSpeed });
  }
  const [orb, setOrb] = useState<{ id: number; left: number; top: number } | null>(null);
  useEffect(() => { if (orb) return; const spawn = setTimeout(() => setOrb({ id: Date.now(), left: 12 + Math.random() * 64, top: 20 + Math.random() * 38 }), 20000 + Math.random() * 10000); return () => clearTimeout(spawn); }, [orb]);
  useEffect(() => { if (!orb) return; const fade = setTimeout(() => setOrb(null), 7000); return () => clearTimeout(fade); }, [orb]);
  async function grabOrb() {
    if (!ready || busy || !orb) return;
    setOrb(null);
    sound.play('attack');
    const result = await act({ type: 'orb' });
    if (result?.message) {
      setNotice(result.message);
      if (result.message.includes('ultime')) setUltimateReady(true);
    }
  }
  const [skillReady, setSkillReady] = useState(true);
  const teamSkills = Object.entries(SKILLS).filter(([element, def]) => state.ninjas.slice(0, 4).some(n => n.element === element && n.level >= def.minLevel)).map(([element, def]) => ({ element, def })).slice(0, 3);
  useEffect(() => { if (skillReady) return; const timer = setTimeout(() => setSkillReady(true), 12000); return () => clearTimeout(timer); }, [skillReady]);
  const isSkillElement = (e: string): e is 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu' => ['Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'].includes(e);
  async function castSkill(element: string) {
    if (!ready || !skillReady || busy) return;
    const def = SKILLS[element];
    if (!def || state.chakra < def.cost) return;
    const before = state.chakra;
    if (!isSkillElement(element)) return;
    sound.play('skill');
    const result = await act({ type: 'skill', element });
    if (result && result.state.chakra < before) { setSkillReady(false); setNotice(`${def.kanji} ${def.name} !`); }
    else if (result?.message) setNotice(result.message);
  }
  useEffect(() => { if (!hitSequence) return; const timer = setTimeout(() => setHitSequence(0), 450); return () => clearTimeout(timer); }, [hitSequence]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => { if (ultimateReady) return; const timer = setTimeout(() => setUltimateReady(true), 8000); return () => clearTimeout(timer); }, [ultimateReady]);
  useWebMCP({ name: 'get_game_status', description: 'Read the player resources, stage, wins and active team shown on screen.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true }, execute: () => runWebMCPTool('get_game_status', () => `Étape ${state.stage}, ${state.gold} ryō, ${state.gems} gemmes, ${state.chakra} chakra, ${state.wins} victoires. Équipe : ${state.ninjas.slice(0, 4).map(n => `${n.name} niv. ${n.level}`).join(', ')}.`) });
  useWebMCP({ name: 'open_game_tab', description: 'Switch the game to another tab.', inputSchema: { type: 'object', properties: { tab: { type: 'string', enum: tabs.map(t => t.id), description: 'Tab to open.' } }, required: ['tab'], additionalProperties: false }, execute: ({ tab }: { tab: string }) => runWebMCPTool('open_game_tab', () => { if (!tabs.some(t => t.id === tab)) throw new Error('Onglet inconnu.'); setView(tab); return `Onglet ${tab} ouvert.`; }) });
  function chooseTab(id: string) { if (id === 'intro') { setShowIntro(true); return; } setView(id); }
  async function fightNode(id: number) {
    const result = await act({ type: 'campaign-node', id });
    if (result?.message) setNotice(result.message);
  }
  async function consumeItem(item: 'potion' | 'scroll' | 'rareScroll') {
    sound.play(item === 'rareScroll' ? 'reveal' : 'upgrade');
    const result = await act({ type: 'use-item', item });
    if (item === 'rareScroll' && result && (result.state.items?.rareScroll ?? 0) < (state.items?.rareScroll ?? 0)) setRareReveal(true);
    if (result?.message) setNotice(result.message);
  }
  async function changeTalent(talentId?: TalentNodeId) {
    if (!ninja || busy || !ready) return;
    sound.play('upgrade');
    const result = await act(talentId ? { type: 'unlock-talent', id: ninja.id, talentId } : { type: 'reset-talents', id: ninja.id });
    if (result?.message) setNotice(result.message);
  }
  async function evolve() {
    if (!ninja) return;
    const result = await act({ type: 'evolve', id: ninja.id });
    setNotice(result?.message || (result ? `${ninja.name} s’éveille !` : 'Action non confirmée. Réessayez.'));
  }
  async function claimAchievement(id: string) {
    const result = await act({ type: 'achievement', id });
    if (result?.message) setNotice(result.message);
  }
  async function upgrade() {
    if (!ninja) return;
    const result = await act({ type: 'upgrade', id: ninja.id });
    setNotice(result?.message || (result ? `${ninja.name} amélioré !` : 'Action non confirmée. Réessayez.'));
  }
  async function trainNinja() {
    if (!ninja) return;
    const result = await act({ type: 'train-ninja', id: ninja.id });
    setNotice(result?.message || (result ? `${ninja.name} s’entraîne !` : 'Action non confirmée. Réessayez.'));
  }

  async function summon(pool: SummonPoolId) {
    if (busy) return;
    // Audio must start in the touch gesture, before awaiting the server.
    sound.play('summon');
    const result = await act({ type: 'summon', pool });
    if (!result || result.message) { sound.stop(); setNotice(result?.message ?? 'Invocation non confirmée. Réessayez.'); return; }
    setSummoned(result.state.ninjas.at(-1) ?? null);
  }
  async function claim() {
    const result = await act({ type: 'loot' });
    setNotice(result ? 'Butin récupéré !' : 'Action non confirmée. Réessayez.');
  }
  const missions = [ { label: 'Remporter 3 combats', progress: Math.min(state.rpg.dailyWins, 3), target: 3, icon: Swords }, { label: 'Améliorer un ninja', progress: Math.min(state.rpg.dailyUpgrades, 1), target: 1, icon: Users }, { label: 'Récupérer les gains idle', progress: state.rpg.dailyLoot ? 1 : 0, target: 1, icon: Gift } ];
  const done = missions.filter(m => m.progress >= m.target).length;
  function MissionList() { return <div className="missions"><div className="missions-header"><h2>Missions quotidiennes</h2><span>{done}/3 terminées</span></div>{missions.map(m => <div className="mission-item" key={m.label}><div className="mission-icon"><m.icon /></div><div className="mission-info"><strong>{m.label}</strong><small>{m.progress}/{m.target} · 50 gemmes</small></div>{m.progress >= m.target ? <Check className="mission-check" /> : <span className="text-xs text-muted-foreground">{m.progress}/{m.target}</span>}</div>)}<Button variant="secondary" className="claim-button mt-4" disabled={done !== 3 || state.missionClaimed} onClick={async () => { const result = await act({ type: 'daily' }); setNotice(result?.message || (result ? '+150 gemmes · Missions accomplies !' : 'Action non confirmée.')); }}>{state.missionClaimed ? 'Récompense récupérée' : 'Récupérer les 150 gemmes'}<Gem /></Button></div>; }
  function NinjaCard({ item }: { item: Ninja }) { return <Button variant="ghost" className="ninja-card" onClick={() => setSelected(item.id)} aria-label={`Voir ${item.name} niveau ${item.level}`}><Portrait ninja={item} /><div className="ninja-info"><div className="ninja-name">{item.name}{item.grade ? <em className="grade-chip">ÉVE {item.grade}</em> : null}<small>Niv. {item.level}</small></div><div className="ninja-role">{item.role} · {rankName(item.level)}</div><div className="ninja-power"><Zap />{fmt(ninjaPower(item))}</div></div></Button>; }
  return <div className="game-shell">
    <header className="topbar"><div className="brand"><Wind className="brand-mark" /><div><div className="brand-title">SHINOBI</div><div className="brand-subtitle">Idle Chronicles</div></div></div><nav className="desktop-nav" aria-label="Navigation principale">{tabs.map(t => <Button key={t.id} variant="ghost" className="nav-button" data-active={view === t.id} onClick={() => chooseTab(t.id)}><t.icon />{t.label}</Button>)}</nav><div className="wallet"><span className="wallet-unit text-primary"><Coins />{fmt(state.gold)}</span><span className="wallet-unit text-chakra"><Gem />{fmt(state.gems)}</span><span className="wallet-unit wallet-chakra"><Flame />{fmt(state.chakra)}</span><GameAccount userId={userId} sync={sync} /></div></header>
    <main className="game-content">
      <div className="player-strip"><div className="player-identity"><div className="player-rank"><Shield /><div><strong className="flex items-center gap-2">{state.profile.codename}{vipActive && <Crown size={14} className="text-primary" aria-label="Badge VIP" />}</strong><span>{rank} · Niveau {level}</span></div></div><SoundToggle enabled={sound.enabled} onToggle={sound.toggle} /></div><div className="player-xp"><div><span>Expérience</span><strong>{fmt(state.rpg.xp)} / {fmt(xpGoal(level))} XP</strong></div><progress value={state.rpg.xp - (level - 1) ** 2 * 100} max={xpGoal(level) - (level - 1) ** 2 * 100} aria-label="Expérience du joueur" /></div></div>
      <div className="welcome-row"><div><div className="eyebrow">Le village caché de la feuille</div><h1 className="page-heading">{view === 'adventure' ? 'Shinobi · Idle Chronicles' : view === 'ninjas' ? 'Vos shinobis.' : view === 'summons' ? 'Le lien du destin.' : view === 'village' ? 'Konoha vous attend.' : view === 'campagne' ? 'La route du shinobi.' : view === 'hero' ? 'Forgez votre légende.' : view === 'hub' ? `Bienvenue, ${state.profile.codename}.` : 'La voie du ninja.'}</h1><p className="welcome-sub">{view === 'adventure' ? 'Chaque combat vous rapproche du sommet.' : view === 'ninjas' ? `${state.ninjas.length} ninjas · Une seule volonté du feu.` : view === 'summons' ? 'Un nouveau compagnon vous attend.' : view === 'hub' ? 'Personnalisez votre identité, entraînez-vous et rejoignez une guilde.' : 'Une nouvelle journée. De nouveaux défis.'}</p></div><div className="power-chip"><Shield /><div>Puissance d’équipe<strong>{fmt(totalPower)}</strong></div></div></div>
      {view === 'adventure' && <><div className="game-grid"><div><section className="battle" aria-label="Combat en cours"><img className="battle-art" src={forest} alt="Deux shinobis face à face dans une forêt traversée par le chakra" width={1536} height={1024} />{hitSequence > 0 && <ClickImpact key={hitSequence} />}
{orb && <button type="button" className="chakra-orb" style={{ left: `${orb.left}%`, top: `${orb.top}%` }} onClick={() => void grabOrb()} aria-label="Ramasser l’orbe de chakra"><Flame /></button>}<div className="battle-top"><div><div className="chapter-label">Chapitre {Math.ceil(state.stage / 10)} · La volonté du feu</div><h2 className="battle-title">La forêt des épreuves</h2><span className="battle-location">Étape {Math.ceil(state.stage / 10)}-{(state.stage - 1) % 10 + 1} · Forêt de Konoha</span></div><div className="auto-badge"><span className="live-dot" />{auto ? 'COMBAT AUTO' : 'EN PAUSE'}</div></div><div className="enemy-status"><strong>Shinobi renégat · Niv. {state.stage + 4}</strong><div className="health-track"><div className="health-value" style={{ width: `${state.health / enemyHealth(state.stage) * 100}%` }} /></div></div>{(auto || hitSequence > 0) && <span className={`damage-number ${!auto ? 'manual-damage' : ''}`}>−{battleDamage(totalPower)}</span>}<div className="battle-bottom"><div className="battle-progress"><span>Progression du chapitre</span><div className="stage-dots">{Array.from({ length: 10 }, (_, i) => <span key={i} className={`stage-dot ${i <= (state.stage - 1) % 10 ? 'done' : ''}`} />)}</div><span>{(state.stage - 1) % 10 + 1}/10</span></div><div className="battle-controls"><Button variant="secondary" className="manual-strike" disabled={!manualReady || !ready || busy} onClick={strike} aria-label="Attaque manuelle"><Swords />{manualReady ? 'Frapper' : '0,3 s…'}</Button>{teamSkills.map(({ element, def }) => <Button key={element} variant="secondary" className="skill-button" disabled={!ready || !skillReady || busy || state.chakra < def.cost} onClick={() => void castSkill(element)} aria-label={`${def.kanji} ${def.name}`}>{def.kanji}·{def.cost}</Button>)}<Button className="battle-action" disabled={!ultimateReady || !ready || busy} onClick={ultimate}><Flame />{ultimateReady ? 'Libérer le Rasengan' : 'Chakra en recharge…'}</Button><Button variant="secondary" className="speed-button" onClick={() => void combatSettings(auto, speed === 1 ? 2 : speed === 2 ? 3 : 1)} aria-label="Vitesse du combat">×{speed}</Button><Button variant="secondary" size="icon" className="speed-button" onClick={() => void combatSettings(!auto, speed as 1 | 2 | 3)} aria-label={auto ? 'Mettre le combat en pause' : 'Reprendre le combat'}>{auto ? <Pause /> : <Play />}</Button></div></div></section><div className="section-heading"><h2>Votre équipe</h2><Button variant="link" className="h-auto p-0 text-xs" onClick={() => setView('ninjas')}>Gérer l’équipe <ChevronRight /></Button></div><div className="team-grid">{state.ninjas.slice(0, 4).map(item => <NinjaCard key={item.id} item={item} />)}</div></div><aside className="sidebar"><section className="reward-card"><h2 className="panel-heading"><Gift />Le butin de vos ninjas</h2><p className="panel-sub">La volonté du feu ne s’éteint jamais.</p><div className="idle-clock"><span className="flex items-center gap-1"><Clock size={12} />Temps d’exploration</span><strong>{String(Math.floor(state.seconds / 3600)).padStart(2, '0')}:{String(Math.floor(state.seconds / 60) % 60).padStart(2, '0')}:{String(state.seconds % 60).padStart(2, '0')}</strong></div><div className="loot-row"><div className="loot-item text-primary"><Coins /><span>{fmt(state.idleGold)}</span><small>RYŌ</small></div><div className="loot-item text-chakra"><Flame /><span>{fmt(state.idleChakra)}</span><small>CHAKRA</small></div><div className="loot-item text-success"><ScrollText /><span>{state.wins}</span><small>VICTOIRES</small></div></div><Button className="claim-button" onClick={claim} disabled={state.idleGold === 0}><Gift />Récupérer le butin</Button></section><MissionList /></aside></div><section className="summon-banner"><img src={introPoster.url} alt="Chakra d’un shinobi" loading="lazy" /><div><span className="chapter-label">Invocation de shinobis</span><h3>Le destin rassemble les légendes.</h3><p>Un nouveau ninja. Mille possibilités.</p></div><Button variant="outline" onClick={() => setView('summons')}>Invoquer<Sparkles /></Button></section></>}
      {view === 'ninjas' && <><div className="collection-grid">{state.ninjas.map(item => <NinjaCard key={item.id} item={item} />)}</div><NinjaCodex ownedNinjas={state.ninjas} /></>}
      {view === 'campagne' && <div className="max-w-3xl w-full"><div className="section-heading"><h2>La route du shinobi</h2><span>{state.campaign?.progress ?? 0}/{CAMPAIGN.length} missions accomplies</span></div><div className="section-heading"><h2>Équipe d’assaut</h2><span>Ajustez vos postes avant la mission</span></div><div className="team-grid">{state.ninjas.slice(0, 4).map(item => <NinjaCard key={item.id} item={item} />)}</div><div className="campaign-list">{CAMPAIGN.map(node => { const progress = state.campaign?.progress ?? 0; const cleared = node.id <= progress; const current = node.id === progress + 1; return <div key={node.id} className={`campaign-node ${cleared ? 'cleared' : current ? 'current' : 'locked'}`}><div className="campaign-node-main"><strong>{node.boss ? 'BOSS · ' : ''}{node.name}</strong><small>Chapitre {node.chapter} · Puissance requise {fmt(node.need)}{node.challenge ? ' · Défi : ' + challengeText(node) : ''}</small></div><div className="campaign-node-rewards"><span>{fmt(node.gold)} ryō</span><span>+{node.gems} gemmes</span>{node.items?.medal ? <span>+{node.items.medal} médailles</span> : null}{node.items?.potion ? <span>+{node.items.potion} potions</span> : null}{node.items?.scroll ? <span>+{node.items.scroll} parchemins</span> : null}</div>{current ? <Button onClick={() => void fightNode(node.id)}>Tenter</Button> : cleared ? <Check /> : <Lock />}</div>; })}</div><BagPanel items={state.items} chakra={state.chakra} busy={busy || !ready} onUseItem={item => void consumeItem(item)} onCraft={() => void (async () => { sound.play('upgrade'); const result = await act({ type: 'craft-rare-scroll' }); if (result?.message) setNotice(result.message); })()} /></div>}
      {view === 'summons' && <SummonShrines gems={state.gems} pity={state.pity ?? 0} onSummon={summon} />}
      {view === 'missions' && <div className="max-w-xl"><MissionList /><SeasonalEvent state={state} /><div className="stat-row"><span>Combats remportés</span><strong>{state.wins}</strong></div><div className="stat-row"><span>Invocations réalisées</span><strong>{state.summons}</strong></div><div className="section-heading"><h2>Exploits</h2><span>{state.achievements?.length ?? 0}/{ACHIEVEMENTS.length} réclamés</span></div>{ACHIEVEMENTS.map(a => { const progress = Math.min(achievementProgress(state, a), a.target); const claimed = state.achievements?.includes(a.id) ?? false; return <div className="mission-item" key={a.id}><div className="mission-icon"><Gift /></div><div className="mission-info"><strong>{a.name}</strong><small>{progress}/{a.target} · {a.gems} gemmes</small></div>{claimed ? <Check className="mission-check" /> : <Button variant="secondary" disabled={progress < a.target} onClick={() => void claimAchievement(a.id)}>Réclamer</Button>}</div>; })}</div>}
      {view === 'village' && <><VillagePanel state={state} act={act} busy={busy} notify={setNotice} onMarket={() => document.getElementById('player-market')?.scrollIntoView({ behavior: 'smooth' })} /><VillageShop gold={state.gold} busy={busy} act={act} notify={setNotice} /><div id="player-market"><VipPanel market /></div></>}
      {view === 'hero' && <><CharacterPanel state={state} act={act} busy={busy} notify={setNotice} /><div className="section-heading"><h2>Duel d’entraînement</h2><span>Pratique sans impact sur la progression idle</span></div><DojoDuel name={state.profile.codename} onSound={sound.play} /><div className="section-heading"><h2>Défis du dojo</h2></div><div className="minigame-grid"><ExtraMinigames state={state} act={act} busy={busy} notify={setNotice} /></div></>}
      {view === 'hub' && <NinjaHub state={state} act={act} busy={busy} userId={userId} notify={setNotice} />}
      {view === 'hub' && <VipPanel />}
      {view === 'hub' && <AdminPanel userId={userId} />}
      <footer className="footer"><span><span className="live-dot" />{ready ? saveStatus : 'Restauration de votre aventure…'}</span><Button variant="link" className="h-auto p-0 text-[9px] text-muted-foreground" onClick={() => setShowIntro(true)}><Volume2 size={12} />Voir l’introduction</Button><LegalLinks /><span>SHINOBI · IDLE CHRONICLES</span></footer>
    </main>
    <nav className="mobile-nav" aria-label="Navigation mobile">{tabs.map(t => <Button key={t.id} variant="ghost" className="nav-button" data-active={view === t.id} onClick={() => chooseTab(t.id)}><t.icon />{t.label}</Button>)}</nav>
    <Dialog open={Boolean(ninja)} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="game-modal max-h-[calc(100dvh-2rem)] overflow-y-auto">{ninja && <><DialogHeader><DialogTitle className="modal-title">{ninja.name}</DialogTitle><DialogDescription>{ninja.rarity} · {ninja.role} · {ninja.element}</DialogDescription></DialogHeader><Portrait ninja={ninja} className="modal-portrait" /><TalentTree ninja={ninja} gold={state.gold} busy={busy || !ready} onUpgradeTalent={id => void changeTalent(id)} onResetTalents={() => void changeTalent()} /><div><div className="stat-row"><span>Niveau · Rang</span><strong>{ninja.level} · {rankName(ninja.level)}</strong></div><div className="stat-row"><span>Puissance</span><strong className="text-primary">{fmt(ninjaPower(ninja))}</strong></div></div><Button onClick={upgrade}><Zap />Améliorer · {fmt(upgradeCost(ninja.level))} ryō</Button>
              <Button variant="secondary" disabled={busy || state.chakra < TRAIN_CHAKRA_COST} onClick={trainNinja}><Wind />Entraînement · {TRAIN_CHAKRA_COST} chakra</Button>
            {evolutionPath(ninja) && <Button variant="secondary" onClick={evolve} disabled={Math.max(state.items?.medal ?? 0, ninja.grade ?? 0) < evolutionPath(ninja)!.medals || ninja.level < evolutionPath(ninja)!.level}><Sparkles />Éveiller en {evolutionPath(ninja)!.rarity} · {evolutionPath(ninja)!.medals} médailles ou paliers d’éveil</Button>}{state.ninjas.indexOf(ninja) >= 4 && <Button variant="secondary" onClick={async () => { const result = await act({ type: 'team', id: ninja.id }); if (result) { setNotice(`${ninja.name} rejoint l’équipe active !`); setSelected(null); } }}>Intégrer à l’équipe</Button>}{state.ninjas.indexOf(ninja) >= 4 && <div className="flex gap-2 flex-wrap">{[1, 2, 3].map(slot => <Button key={slot} variant="secondary" onClick={async () => { const result = await act({ type: 'team', id: ninja.id, slot }); if (result) { setNotice(`${ninja.name} prend le poste ${slot + 1} !`); setSelected(null); } }}>Poste {slot + 1}</Button>)}</div>}{state.ninjas.indexOf(ninja) >= 0 && state.ninjas.indexOf(ninja) < 4 && state.ninjas.length > 4 && <div className="flex gap-2 flex-wrap">{[0, 1, 2, 3].filter(slot => slot !== state.ninjas.indexOf(ninja)).map(slot => <Button key={slot} variant="secondary" onClick={async () => { const result = await act({ type: 'team', id: ninja.id, slot }); if (result) { setNotice(`${ninja.name} échange son poste avec le poste ${slot + 1} !`); setSelected(null); } }}>Échanger · Poste {slot + 1}</Button>)}</div>}</>}</DialogContent></Dialog>
    <Dialog open={showIntro} onOpenChange={setShowIntro}><DialogContent className="game-modal intro-modal"><DialogHeader><DialogTitle className="modal-title">Shinobi — Idle Chronicles</DialogTitle><DialogDescription>La volonté du feu · Votre introduction</DialogDescription></DialogHeader>{showIntro && <video className="intro-video" controls autoPlay playsInline poster={introPoster.url} src={intro.url} />}</DialogContent></Dialog>
    <Dialog open={rareReveal} onOpenChange={setRareReveal}><DialogContent className="game-modal scroll-reveal"><DialogHeader><DialogTitle>Le sceau révèle sa puissance</DialogTitle><DialogDescription>Votre parchemin rare a été consommé. Les gains ont été ajoutés à votre progression.</DialogDescription></DialogHeader><div className="grid gap-3 rounded-lg border border-primary bg-card p-4 text-primary"><ScrollText aria-hidden="true" /><strong>+750 XP · +120 chakra</strong><span>+1 médaille d’éveil</span></div><Button onClick={() => setRareReveal(false)}>Continuer l’aventure</Button></DialogContent></Dialog>
    <Dialog open={Boolean(summoned)} onOpenChange={open => { if (!open) setSummoned(null); }}><DialogContent className="game-modal">{summoned && <><DialogHeader><DialogTitle className="modal-title">Un nouveau lien !</DialogTitle><DialogDescription>{summoned.name} a rejoint votre collection.</DialogDescription></DialogHeader><div className="summon-reveal" data-rarity={summoned.rarity} key={summoned.id}><Portrait ninja={summoned} className="modal-portrait" /></div><Button onClick={() => { setSummoned(null); setView('ninjas'); }}>Voir mes ninjas<Users /></Button></>}</DialogContent></Dialog>
    {notice && <div className="notice" role="status">{notice}</div>}
  </div>;
}
