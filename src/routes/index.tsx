import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Swords, Users, Sparkles, ScrollText, Play, Coins, Gem, Zap, Wind, Mountain, Gift, Clock, ChevronRight, Check, Shield, Pause, Flame, Volume2, UserRound, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import forest from '@/assets/gba-forest.asset.json';
import brandPortrait from '@/assets/shinobi-brand-pixel.asset.json';
import { PixelShinobi } from '@/components/pixel-shinobi';
import { DojoDuel } from '@/components/dojo-duel';
import { NinjaPortrait as Portrait } from '@/components/ninja-portrait';
import { SummonShrines } from '@/components/summon-shrines';
import { ClickImpact, SoundToggle } from '@/components/combat-effects';
import { useGameSound } from '@/hooks/use-game-sound';
import intro from '@/assets/shinobi-intro.webm.asset.json';
import introPoster from '@/assets/shinobi-intro.jpg.asset.json';
import { battleDamage, enemyHealth, upgradeCost, type Ninja, type SummonPoolId } from '@/lib/game';
import { useGameProgress } from '@/hooks/use-game-progress';
import { GameAccount } from '@/components/game-account';
import { VipPanel } from '@/components/vip-panel';
import { supabase } from '@/integrations/supabase/client';
import { getPaymentEnvironment, subscriptionActive } from '@/lib/payments';
import { NinjaHub } from '@/components/ninja-hub';
import { CharacterPanel, VillagePanel } from '@/components/rpg-world';
import { ExtraMinigames } from '@/components/extra-minigames';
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
const tabs = [ { id: 'adventure', label: 'Aventure', icon: Swords }, { id: 'ninjas', label: 'Ninjas', icon: Users }, { id: 'summons', label: 'Invocation', icon: Sparkles }, { id: 'village', label: 'Village', icon: MapIcon }, { id: 'hero', label: 'Héros', icon: Sword }, { id: 'missions', label: 'Missions', icon: ScrollText }, { id: 'hub', label: 'Espace', icon: UserRound } ];
const fmt = (n: number) => n.toLocaleString('fr-FR');
function Index() {
  const [view, setView] = useState('adventure');
  const [combatMode, setCombatMode] = useState<'idle' | 'duel'>('idle');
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
  const totalPower = state.ninjas.slice(0, 4).reduce((sum, n) => sum + n.power, 0);
  const ninja = state.ninjas.find(n => n.id === selected);
  useEffect(() => { if (manualReady) return; const timer = setTimeout(() => setManualReady(true), 1000); return () => clearTimeout(timer); }, [manualReady]);
  async function strike() {
    if (!ready || !manualReady || busy) return;
    setManualReady(false); setHitSequence(v => v + 1); sound.play('attack');
    const result = await act({ type: 'attack' });
    if (result?.message) setNotice(result.message);
  }
  async function ultimate() {
    if (!ready || !ultimateReady || busy) return;
    const result = await act({ type: 'ultimate' });
    if (result && !result.message) { setUltimateReady(false); setNotice('Rasengan ! Une vague de chakra frappe l’ennemi.'); }
    else setNotice(result?.message ?? 'Action non confirmée. Réessayez.');
  }
  async function combatSettings(enabled: boolean, nextSpeed: 1 | 2) {
    await act({ type: 'auto', enabled, speed: nextSpeed });
  }
  useEffect(() => { if (!hitSequence) return; const timer = setTimeout(() => setHitSequence(0), 450); return () => clearTimeout(timer); }, [hitSequence]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => { if (ultimateReady) return; const timer = setTimeout(() => setUltimateReady(true), 8000); return () => clearTimeout(timer); }, [ultimateReady]);
  useWebMCP({ name: 'get_game_status', description: 'Read the player resources, stage, wins and active team shown on screen.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true }, execute: () => runWebMCPTool('get_game_status', () => `Étape ${state.stage}, ${state.gold} ryō, ${state.gems} gemmes, ${state.chakra} chakra, ${state.wins} victoires. Équipe : ${state.ninjas.slice(0, 4).map(n => `${n.name} niv. ${n.level}`).join(', ')}.`) });
  useWebMCP({ name: 'open_game_tab', description: 'Switch the game to another tab.', inputSchema: { type: 'object', properties: { tab: { type: 'string', enum: tabs.map(t => t.id), description: 'Tab to open.' } }, required: ['tab'], additionalProperties: false }, execute: ({ tab }: { tab: string }) => runWebMCPTool('open_game_tab', () => { if (!tabs.some(t => t.id === tab)) throw new Error('Onglet inconnu.'); setView(tab); return `Onglet ${tab} ouvert.`; }) });
  function chooseTab(id: string) { if (id === 'intro') { setShowIntro(true); return; } setView(id); }
  async function upgrade() {
    if (!ninja) return;
    const result = await act({ type: 'upgrade', id: ninja.id });
    setNotice(result?.message || (result ? `${ninja.name} amélioré !` : 'Action non confirmée. Réessayez.'));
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
  function NinjaCard({ item }: { item: Ninja }) { return <Button variant="ghost" className="ninja-card" onClick={() => setSelected(item.id)} aria-label={`Voir ${item.name} niveau ${item.level}`}><Portrait ninja={item} /><div className="ninja-info"><div className="ninja-name">{item.name}<small>Niv. {item.level}</small></div><div className="ninja-role">{item.role} · {rankName(item.level)}</div><div className="ninja-power"><Zap />{fmt(item.power)}</div></div></Button>; }
  return <div className="game-shell">
    <header className="topbar"><div className="brand"><img className="brand-mark brand-portrait" src={brandPortrait.url} alt="" width={48} height={48} /><div><div className="brand-title">SHINOBI</div><div className="brand-subtitle">Idle Chronicles</div></div></div><nav className="desktop-nav" aria-label="Navigation principale">{tabs.map(t => <Button key={t.id} variant="ghost" className="nav-button" data-active={view === t.id} onClick={() => chooseTab(t.id)}><t.icon />{t.label}</Button>)}</nav><div className="wallet"><span className="wallet-unit text-primary"><Coins />{fmt(state.gold)}</span><span className="wallet-unit text-chakra"><Gem />{fmt(state.gems)}</span><span className="wallet-unit wallet-chakra"><Flame />{fmt(state.chakra)}</span><GameAccount userId={userId} sync={sync} /></div></header>
    <main className="game-content">
      <div className="player-strip"><div className="player-identity"><div className="player-rank"><Shield /><div><strong className="flex items-center gap-2">{state.profile.codename}{vipActive && <Crown size={14} className="text-primary" aria-label="Badge VIP" />}</strong><span>{rank} · Niveau {level}</span></div></div><SoundToggle enabled={sound.enabled} onToggle={sound.toggle} /></div><div className="player-xp"><div><span>Expérience</span><strong>{fmt(state.rpg.xp)} / {fmt(xpGoal(level))} XP</strong></div><progress value={state.rpg.xp - (level - 1) ** 2 * 100} max={xpGoal(level) - (level - 1) ** 2 * 100} aria-label="Expérience du joueur" /></div></div>
      <div className="welcome-row"><div><div className="eyebrow">Le village caché de la feuille</div><h1 className="page-heading">{view === 'adventure' ? 'Shinobi · Idle Chronicles' : view === 'ninjas' ? 'Vos shinobis.' : view === 'summons' ? 'Le lien du destin.' : view === 'village' ? 'Konoha vous attend.' : view === 'hero' ? 'Forgez votre légende.' : view === 'hub' ? `Bienvenue, ${state.profile.codename}.` : 'La voie du ninja.'}</h1><p className="welcome-sub">{view === 'adventure' ? 'Chaque combat vous rapproche du sommet.' : view === 'ninjas' ? `${state.ninjas.length} ninjas · Une seule volonté du feu.` : view === 'summons' ? 'Un nouveau compagnon vous attend.' : view === 'hub' ? 'Personnalisez votre identité, entraînez-vous et rejoignez une guilde.' : 'Une nouvelle journée. De nouveaux défis.'}</p></div><div className="power-chip"><Shield /><div>Puissance d’équipe<strong>{fmt(totalPower)}</strong></div></div></div>
      {view === 'adventure' && <><div className="combat-mode" role="group" aria-label="Mode de combat"><Button variant={combatMode === 'idle' ? 'default' : 'secondary'} aria-pressed={combatMode === 'idle'} onClick={() => setCombatMode('idle')}><Clock />Exploration idle</Button><Button variant={combatMode === 'duel' ? 'default' : 'secondary'} aria-pressed={combatMode === 'duel'} onClick={() => setCombatMode('duel')}><Swords />Duel du dojo</Button></div>{combatMode === 'duel' && <DojoDuel name={state.ninjas[0]?.name ?? state.profile.codename} onSound={() => sound.play('attack')} />}<div className={`game-grid ${combatMode === 'duel' ? 'idle-background' : ''}`}><div><section className="battle" aria-label="Combat en cours"><img className="battle-art" src={forest.url} alt="Forêt des épreuves en pixel art" width={1536} height={1024} /><div className="idle-fighter hero-fighter" data-hit={hitSequence > 0}><PixelShinobi back /></div><div className="idle-fighter rival-fighter"><PixelShinobi rival /></div>{hitSequence > 0 && <ClickImpact key={hitSequence} />}<div className="battle-top"><div><div className="chapter-label">Chapitre {Math.ceil(state.stage / 10)} · La volonté du feu</div><h2 className="battle-title">La forêt des épreuves</h2><span className="battle-location">Étape {Math.ceil(state.stage / 10)}-{(state.stage - 1) % 10 + 1} · Forêt de Konoha</span></div><div className="auto-badge"><span className="live-dot" />{auto ? 'COMBAT AUTO' : 'EN PAUSE'}</div></div><div className="enemy-status"><strong>Shinobi renégat · Niv. {state.stage + 4}</strong><div className="health-track"><div className="health-value" style={{ width: `${state.health / enemyHealth(state.stage) * 100}%` }} /></div></div>{(auto || hitSequence > 0) && <span className={`damage-number ${!auto ? 'manual-damage' : ''}`} key={`${state.health}:${hitSequence}`}>−{battleDamage(totalPower)}</span>}<div className="battle-bottom"><div className="battle-progress"><span>Progression du chapitre</span><div className="stage-dots">{Array.from({ length: 10 }, (_, i) => <span key={i} className={`stage-dot ${i <= (state.stage - 1) % 10 ? 'done' : ''}`} />)}</div><span>{(state.stage - 1) % 10 + 1}/10</span></div><div className="battle-controls"><Button variant="secondary" className="manual-strike" disabled={!manualReady || !ready || busy} onClick={strike} aria-label="Attaque manuelle"><Swords />{manualReady ? 'Frapper' : '1 s…'}</Button><Button className="battle-action" disabled={!ultimateReady || !ready || busy} onClick={ultimate}><Flame />{ultimateReady ? 'Libérer le Rasengan' : 'Chakra en recharge…'}</Button><Button variant="secondary" className="speed-button" onClick={() => void combatSettings(auto, speed === 1 ? 2 : 1)} aria-label="Vitesse du combat">×{speed}</Button><Button variant="secondary" size="icon" className="speed-button" onClick={() => void combatSettings(!auto, speed as 1 | 2)} aria-label={auto ? 'Mettre le combat en pause' : 'Reprendre le combat'}>{auto ? <Pause /> : <Play />}</Button></div></div></section><div className="section-heading"><h2>Votre équipe</h2><Button variant="link" className="h-auto p-0 text-xs" onClick={() => setView('ninjas')}>Gérer l’équipe <ChevronRight /></Button></div><div className="team-grid">{state.ninjas.slice(0, 4).map(item => <NinjaCard key={item.id} item={item} />)}</div></div><aside className="sidebar"><section className="reward-card"><h2 className="panel-heading"><Gift />Le butin de vos ninjas</h2><p className="panel-sub">La volonté du feu ne s’éteint jamais.</p><div className="idle-clock"><span className="flex items-center gap-1"><Clock size={12} />Temps d’exploration</span><strong>{String(Math.floor(state.seconds / 3600)).padStart(2, '0')}:{String(Math.floor(state.seconds / 60) % 60).padStart(2, '0')}:{String(state.seconds % 60).padStart(2, '0')}</strong></div><div className="loot-row"><div className="loot-item text-primary"><Coins /><span>{fmt(state.idleGold)}</span><small>RYŌ</small></div><div className="loot-item text-chakra"><Flame /><span>{fmt(state.idleChakra)}</span><small>CHAKRA</small></div><div className="loot-item text-success"><ScrollText /><span>{state.wins}</span><small>VICTOIRES</small></div></div><Button className="claim-button" onClick={claim} disabled={state.idleGold === 0}><Gift />Récupérer le butin</Button></section><MissionList /></aside></div><section className="summon-banner"><img src={introPoster.url} alt="Chakra d’un shinobi" loading="lazy" /><div><span className="chapter-label">Invocation de shinobis</span><h3>Le destin rassemble les légendes.</h3><p>Un nouveau ninja. Mille possibilités.</p></div><Button variant="outline" onClick={() => setView('summons')}>Invoquer<Sparkles /></Button></section></>}
      {view === 'ninjas' && <div className="collection-grid">{state.ninjas.map(item => <NinjaCard key={item.id} item={item} />)}</div>}
      {view === 'summons' && <SummonShrines gems={state.gems} onSummon={summon} />}
      {view === 'missions' && <div className="max-w-xl"><MissionList /><div className="stat-row"><span>Combats remportés</span><strong>{state.wins}</strong></div><div className="stat-row"><span>Invocations réalisées</span><strong>{state.summons}</strong></div></div>}
      {view === 'village' && <><VillagePanel state={state} act={act} busy={busy} notify={setNotice} onMarket={() => document.getElementById('player-market')?.scrollIntoView({ behavior: 'smooth' })} /><div id="player-market"><VipPanel market /></div></>}
      {view === 'hero' && <><CharacterPanel state={state} act={act} busy={busy} notify={setNotice} /><div className="section-heading"><h2>Défis du dojo</h2></div><div className="minigame-grid"><ExtraMinigames state={state} act={act} busy={busy} notify={setNotice} /></div></>}
      {view === 'hub' && <NinjaHub state={state} act={act} busy={busy} userId={userId} notify={setNotice} />}
      {view === 'hub' && <VipPanel />}
      {view === 'hub' && <AdminPanel userId={userId} />}
      <footer className="footer"><span><span className="live-dot" />{ready ? saveStatus : 'Restauration de votre aventure…'}</span><Button variant="link" className="h-auto p-0 text-[9px] text-muted-foreground" onClick={() => setShowIntro(true)}><Volume2 size={12} />Voir l’introduction</Button><LegalLinks /><span>SHINOBI · IDLE CHRONICLES</span></footer>
    </main>
    <nav className="mobile-nav" aria-label="Navigation mobile">{tabs.map(t => <Button key={t.id} variant="ghost" className="nav-button" data-active={view === t.id} onClick={() => chooseTab(t.id)}><t.icon />{t.label}</Button>)}</nav>
    <Dialog open={Boolean(ninja)} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="game-modal">{ninja && <><DialogHeader><DialogTitle className="modal-title">{ninja.name}</DialogTitle><DialogDescription>{ninja.rarity} · {ninja.role} · {ninja.element}</DialogDescription></DialogHeader><Portrait ninja={ninja} className="modal-portrait" /><div><div className="stat-row"><span>Niveau · Rang</span><strong>{ninja.level} · {rankName(ninja.level)}</strong></div><div className="stat-row"><span>Puissance</span><strong className="text-primary">{fmt(ninja.power)}</strong></div></div><Button onClick={upgrade}><Zap />Améliorer · {fmt(upgradeCost(ninja.level))} ryō</Button>{state.ninjas.indexOf(ninja) >= 4 && <Button variant="secondary" onClick={async () => { const result = await act({ type: 'team', id: ninja.id }); if (result) { setNotice(`${ninja.name} rejoint l’équipe active !`); setSelected(null); } }}>Intégrer à l’équipe</Button>}</>}</DialogContent></Dialog>
    <Dialog open={showIntro} onOpenChange={setShowIntro}><DialogContent className="game-modal intro-modal"><DialogHeader><DialogTitle className="modal-title">Shinobi — Idle Chronicles</DialogTitle><DialogDescription>La volonté du feu · Votre introduction</DialogDescription></DialogHeader>{showIntro && <video className="intro-video" controls autoPlay playsInline poster={introPoster.url} src={intro.url} />}</DialogContent></Dialog>
    <Dialog open={Boolean(summoned)} onOpenChange={open => { if (!open) setSummoned(null); }}><DialogContent className="game-modal">{summoned && <><DialogHeader><DialogTitle className="modal-title">Un nouveau lien !</DialogTitle><DialogDescription>{summoned.name} a rejoint votre collection.</DialogDescription></DialogHeader><div className="summon-reveal" data-rarity={summoned.rarity} key={summoned.id}><Portrait ninja={summoned} className="modal-portrait" /></div><Button onClick={() => { setSummoned(null); setView('ninjas'); }}>Voir mes ninjas<Users /></Button></>}</DialogContent></Dialog>
    {notice && <div className="notice" role="status">{notice}</div>}
  </div>;
}
