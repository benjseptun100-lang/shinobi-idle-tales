import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  Flame,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Sword,
  Swords,
  Zap,
} from 'lucide-react';
import forest from '@/src/assets/forest-battle-refined.png';
import twilightArena from '@/src/assets/images/battle_arena_twilight_1798250658506.jpg';
import moonlitBridge from '@/src/assets/images/arena_moonlit_bridge_1798252152636.jpg';
import arenaVolcanicShrineAsset from "@/src/assets/images/arena_volcanic_shrine_1798824888171.jpg.asset.json";
const arenaVolcanicShrine = arenaVolcanicShrineAsset.url;
import arenaFrozenPeakAsset from "@/src/assets/images/arena_frozen_peak_1798824888785.jpg.asset.json";
const arenaFrozenPeak = arenaFrozenPeakAsset.url;
import arenaSkyCitadelAsset from "@/src/assets/images/arena_sky_citadel_1798919352255.jpg.asset.json";
const arenaSkyCitadel = arenaSkyCitadelAsset.url;
import bossCrimsonKitsuneAsset from "@/src/assets/images/boss_crimson_kitsune_1798919352978.jpg.asset.json";
const bossCrimsonKitsune = bossCrimsonKitsuneAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import bossSusanooWarlordAsset from "@/src/assets/images/boss_susanoo_warlord_1798919352312.jpg.asset.json";
const bossSusanooWarlord = bossSusanooWarlordAsset.url;
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import {
  buildCampaignEncounter,
  getNextEnemyIntent,
  intentMeta,
  teamMatchesWeakness,
  type EnemyIntent,
  type StrategyOption,
  type TacticalActionId,
} from '@/src/lib/campaign-battles';
import { challengeMet, challengeText, type CampaignNode, type Ninja } from '@/src/lib/game';
import type { SoundKind } from '@/src/lib/game-sound';
import { ninjaPortraits } from './ninja-portrait';
import { PixelShinobi } from './pixel-shinobi';
import { ClickImpact, FloatingDamageLayer, UltimateCutIn, type FloatingHit, type ImpactVariant } from './combat-effects';
import {
  CHAKRA_FX_META,
  ChakraParticleCanvas,
  nextChakraFxMode,
  type ChakraFxMode,
  type ChakraParticleCanvasHandle,
  type ChakraThemePalette,
} from './chakra-particle-canvas';
import { ScrollFrame } from './scroll-reveal';

type BattlePhase = 'briefing' | 'combat' | 'victory' | 'defeat';

type CombatPopup = {
  id: number;
  side: 'enemy' | 'player';
  text: string;
  tone: 'dmg' | 'crit' | 'block' | 'break' | 'heal' | 'stun';
};

export function CampaignBattle({
  node,
  team,
  teamPower,
  alreadyCleared,
  onClose,
  onVictory,
  onNextNode,
  onSound,
  chakraFxMode = 'sparks',
  onChangeChakraFxMode,
  themeId = 'gold',
}: {
  node: CampaignNode | null;
  team: Ninja[];
  teamPower: number;
  alreadyCleared: boolean;
  onClose: () => void;
  onVictory: (nodeId: number, tacticalWin: boolean) => Promise<string | undefined>;
  onNextNode?: (nextId: number) => void;
  onSound?: (kind: SoundKind) => void;
  chakraFxMode?: ChakraFxMode;
  onChangeChakraFxMode?: (mode: ChakraFxMode) => void;
  themeId?: ChakraThemePalette;
}) {
  const encounter = useMemo(() => (node ? buildCampaignEncounter(node) : null), [node]);
  const [phase, setPhase] = useState<BattlePhase>('briefing');
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyOption | null>(null);

  const [turn, setTurn] = useState(1);
  const [enemyHp, setEnemyHp] = useState(100);
  const [enemyGhostHp, setEnemyGhostHp] = useState(100);
  const [enemyShield, setEnemyShield] = useState(0);
  const [enemyStunned, setEnemyStunned] = useState(false);
  const [bossPhase2, setBossPhase2] = useState(false);
  const [intent, setIntent] = useState<EnemyIntent>('strike');

  const [playerHp, setPlayerHp] = useState(100);
  const [playerMaxHp, setPlayerMaxHp] = useState(100);
  const [playerShield, setPlayerShield] = useState(0);
  const [chakra, setChakra] = useState(35);

  const [dmgMult, setDmgMult] = useState(1);
  const [critBonus, setCritBonus] = useState(0);
  const [log, setLog] = useState<string>('');
  const [defeatReason, setDefeatReason] = useState('');
  const [rewardMsg, setRewardMsg] = useState('');

  const [shakeEnemy, setShakeEnemy] = useState(false);
  const [shakePlayer, setShakePlayer] = useState(false);
  const [impactKey, setImpactKey] = useState(0);
  const [impactVariant, setImpactVariant] = useState<ImpactVariant>('normal');
  const [cbCutIn, setCbCutIn] = useState<{
    id: number;
    name: string;
    portraitSrc?: string;
    technique: string;
    kanji: string;
    variant: ImpactVariant;
    isUR?: boolean;
  } | null>(null);
  const [floatingHits, setFloatingHits] = useState<FloatingHit[]>([]);
  const [popup, setPopup] = useState<CombatPopup | null>(null);
  const [acting, setActing] = useState(false);
  const hitIdRef = useRef(1);
  const claimedRef = useRef(false);
  const cbParticlesRef = useRef<ChakraParticleCanvasHandle | null>(null);
  const cbDraggingRef = useRef(false);

  const hasWeaknessNinja = encounter ? teamMatchesWeakness(team, encounter.weakness) : false;
  const challengeOk = node?.challenge ? challengeMet(team, node.challenge) : true;
  const tacticalGapOk = encounter ? teamPower >= Math.round(encounter.node.need * 0.78) : false;

  // Reset state whenever a new stage opens
  useEffect(() => {
    if (!encounter) return;
    setPhase('briefing');
    setSelectedStrategy(null);
    setTurn(1);
    setEnemyHp(encounter.enemyMaxHp);
    setEnemyGhostHp(encounter.enemyMaxHp);
    setEnemyShield(encounter.enemyShield);
    setEnemyStunned(false);
    setBossPhase2(false);
    setIntent(getNextEnemyIntent(encounter, 1, encounter.enemyShield, false));
    const maxHp = Math.round(140 + encounter.node.chapter * 22 + Math.min(80, (teamPower / Math.max(1, encounter.node.need)) * 55));
    setPlayerMaxHp(maxHp);
    setPlayerHp(maxHp);
    setPlayerShield(0);
    setChakra(35);
    setDmgMult(1);
    setCritBonus(0);
    setLog('');
    setDefeatReason('');
    setRewardMsg('');
    setFloatingHits([]);
    setPopup(null);
    setActing(false);
    claimedRef.current = false;
  }, [encounter, teamPower]);

  // Smooth ghost HP trail decay
  useEffect(() => {
    if (enemyGhostHp <= enemyHp) {
      setEnemyGhostHp(enemyHp);
      return;
    }
    const timer = setTimeout(() => setEnemyGhostHp(enemyHp), 420);
    return () => clearTimeout(timer);
  }, [enemyHp, enemyGhostHp]);

  // Clear short animations
  useEffect(() => {
    if (!shakeEnemy) return;
    const t = setTimeout(() => setShakeEnemy(false), 380);
    return () => clearTimeout(t);
  }, [shakeEnemy]);

  useEffect(() => {
    if (!shakePlayer) return;
    const t = setTimeout(() => setShakePlayer(false), 380);
    return () => clearTimeout(t);
  }, [shakePlayer]);

  useEffect(() => {
    if (!impactKey) return;
    const t = setTimeout(() => setImpactKey(0), 460);
    return () => clearTimeout(t);
  }, [impactKey]);

  useEffect(() => {
    if (!cbCutIn) return;
    const t = setTimeout(() => setCbCutIn(null), cbCutIn.isUR ? 1150 : 740);
    return () => clearTimeout(t);
  }, [cbCutIn]);

  useEffect(() => {
    if (!popup) return;
    const t = setTimeout(() => setPopup(null), 900);
    return () => clearTimeout(t);
  }, [popup]);

  const spawnFloatingHit = useCallback(
    (amount: number, variant: ImpactVariant, crit?: boolean, label?: string) => {
      const id = hitIdRef.current++;
      const x = 56 + (Math.random() - 0.5) * 20;
      const y = 34 + (Math.random() - 0.5) * 14;
      setFloatingHits((prev) => [...prev.slice(-4), { id, amount, variant, crit, label, x, y }]);
      setTimeout(() => {
        setFloatingHits((prev) => prev.filter((h) => h.id !== id));
      }, 900);
    },
    []
  );

  function startBattle() {
    if (!encounter || !selectedStrategy) return;
    const b = selectedStrategy.bonus;
    let nextEnemyHp = encounter.enemyMaxHp;
    let nextShield = encounter.enemyShield;
    if (b.enemyHpPct) {
      nextEnemyHp = Math.max(1, Math.round(nextEnemyHp * (1 - b.enemyHpPct)));
    }
    if (b.breakShield) nextShield = 0;

    setEnemyHp(nextEnemyHp);
    setEnemyGhostHp(nextEnemyHp);
    setEnemyShield(nextShield);
    setPlayerShield(b.playerShield ?? 0);
    setChakra(Math.min(100, 35 + (b.startChakra ?? 0)));
    setDmgMult((b.dmgMult ?? 1) * (hasWeaknessNinja ? 1.18 : 1));
    setCritBonus(b.critBonus ?? 0);
    setIntent(getNextEnemyIntent(encounter, 1, nextShield, false));
    setLog(selectedStrategy.outcome);
    setPhase('combat');
    onSound?.('ui');
  }

  const executeTurn = useCallback(
    async (action: TacticalActionId) => {
      if (!encounter || phase !== 'combat' || acting) return;
      if (action === 'jutsu' && chakra < 30) return;
      if (action === 'brise' && chakra < 20) return;
      if (action === 'contre' && chakra < 15) return;

      setActing(true);
      const powerRatio = Math.max(0.55, Math.min(2.4, teamPower / Math.max(1, encounter.node.need)));
      const baseDmg = Math.round(encounter.enemyMaxHp * 0.16 * powerRatio * dmgMult);
      const critChance = Math.min(0.65, 0.12 + critBonus);
      const isCrit = Math.random() < critChance;
      const critMult = isCrit ? 1.55 : 1;

      let nextEnemyHp = enemyHp;
      let nextEnemyShield = enemyShield;
      let nextEnemyStunned = enemyStunned;
      let nextPlayerHp = playerHp;
      let nextPlayerShield = playerShield;
      let nextChakra = chakra;
      let summary = '';
      let interrupted = false;

      // 1. Player Action Resolution
      if (action === 'assaut') {
        let dmg = Math.round(baseDmg * critMult);
        if (nextEnemyShield > 0) dmg = Math.round(dmg * 0.55);
        nextEnemyHp = Math.max(0, nextEnemyHp - dmg);
        nextChakra = Math.min(100, nextChakra + 22);
        setImpactVariant('Taijutsu');
        setImpactKey((k) => k + 1);
        setShakeEnemy(true);
        cbParticlesRef.current?.spawnAtPercent(72, 48, 'Taijutsu', isCrit ? 1.45 : 1);
        spawnFloatingHit(dmg, 'Taijutsu', isCrit, isCrit ? 'CRITIQUE !' : undefined);
        onSound?.('attack');
        summary = `Assaut : −${dmg} PV (+22 chakra).`;
      } else if (action === 'jutsu') {
        nextChakra = Math.max(0, nextChakra - 30);
        const elemBonus = hasWeaknessNinja ? 1.38 : 1.15;
        let dmg = Math.round(baseDmg * 1.58 * elemBonus * critMult);
        if (nextEnemyShield > 0) dmg = Math.round(dmg * 0.72);
        nextEnemyHp = Math.max(0, nextEnemyHp - dmg);
        if (intent === 'ritual') {
          interrupted = true;
          nextEnemyStunned = true;
          summary = `Jutsu ${encounter.weakness} ! Rituel interrompu (−${dmg} PV, ennemi étourdi) !`;
        } else {
          summary = `Jutsu ${encounter.weakness} : −${dmg} PV${hasWeaknessNinja ? ' (Super efficace !)' : ''}.`;
        }
        setImpactVariant(encounter.weakness);
        setImpactKey((k) => k + 1);
        const caster = team.find((n) => n.element === encounter.weakness) ?? team[0];
        const elemKanji: Record<string, string> = {
          Feu: '炎',
          Foudre: '雷',
          Terre: '岩',
          Vent: '風',
          Taijutsu: '拳',
        };
        const isCasterUR = caster?.rarity === 'UR';
        const urTechniques: Record<number, { technique: string; kanji: string }> = {
          11: { technique: 'FOUDRE CÉLESTE', kanji: '雷' },
          14: { technique: 'HIRAISHIN · ÉCLAIR', kanji: '閃' },
          15: { technique: 'TENGAI SHINSEI', kanji: '天' },
          16: { technique: 'MOKUTON · COLOSSE', kanji: '木' },
          17: { technique: 'KAMUI · VORTEX', kanji: '虚' },
          18: { technique: 'SHINRA TENSEI', kanji: '神' },
          21: { technique: 'YAGAI · DRAGON ROUGE', kanji: '龍' },
        };
        const urMeta = caster ? urTechniques[caster.portrait] : undefined;
        setCbCutIn({
          id: Date.now(),
          name: caster ? caster.name : 'Escouade',
          ...(caster ? { portraitSrc: ninjaPortraits[caster.portrait] } : {}),
          technique: isCasterUR && urMeta ? urMeta.technique : `JUTSU ${encounter.weakness.toUpperCase()}`,
          kanji: isCasterUR && urMeta ? urMeta.kanji : (elemKanji[encounter.weakness] ?? '忍'),
          variant: isCasterUR ? 'ultimate' : encounter.weakness,
          ...(isCasterUR ? { isUR: true } : {}),
        });
        setShakeEnemy(true);
        cbParticlesRef.current?.spawnAtPercent(72, 48, encounter.weakness, 1.55);
        spawnFloatingHit(
          dmg,
          encounter.weakness,
          isCrit || hasWeaknessNinja,
          interrupted ? 'INTERROMPU !' : hasWeaknessNinja ? 'SUPER EFFICACE !' : undefined
        );
        onSound?.('skill');
      } else if (action === 'brise') {
        nextChakra = Math.max(0, nextChakra - 20);
        const broke = nextEnemyShield > 0;
        nextEnemyShield = 0;
        const dmg = Math.round(baseDmg * (broke ? 0.95 : 0.6));
        nextEnemyHp = Math.max(0, nextEnemyHp - dmg);
        if (intent === 'ritual' || broke) {
          interrupted = intent === 'ritual';
          nextEnemyStunned = true;
        }
        setImpactVariant('Terre');
        setImpactKey((k) => k + 1);
        setShakeEnemy(true);
        cbParticlesRef.current?.spawnAtPercent(72, 48, 'Terre', broke ? 1.65 : 1.15);
        spawnFloatingHit(dmg, 'Terre', broke || interrupted, broke ? 'GARDE BRISÉE !' : interrupted ? 'INTERROMPU !' : undefined);
        onSound?.('ultimate');
        summary = broke
          ? `Brise-Sceau : barrière détruite, ennemi étourdi (−${dmg} PV) !`
          : interrupted
            ? `Brise-Sceau : rituel brisé (−${dmg} PV) !`
            : `Brise-Sceau : −${dmg} PV (aucun bouclier actif).`;
      } else if (action === 'parade') {
        const gainShield = Math.round(playerMaxHp * 0.28);
        nextPlayerShield = Math.min(playerMaxHp, nextPlayerShield + gainShield);
        nextChakra = Math.min(100, nextChakra + 28);
        setPopup({ id: Date.now(), side: 'player', text: `+${gainShield} garde`, tone: 'block' });
        onSound?.('upgrade');
        summary = `Parade : +${gainShield} bouclier et +28 chakra.`;
      } else if (action === 'contre') {
        nextChakra = Math.max(0, nextChakra - 15);
        if (intent === 'heavy' || intent === 'strike' || intent === 'drain') {
          const reflectDmg = Math.round(baseDmg * 1.45 * critMult);
          nextEnemyHp = Math.max(0, nextEnemyHp - reflectDmg);
          nextEnemyStunned = true;
          setImpactVariant('Foudre');
          setImpactKey((k) => k + 1);
          setShakeEnemy(true);
          cbParticlesRef.current?.spawnAtPercent(72, 48, 'Foudre', 1.65);
          spawnFloatingHit(reflectDmg, 'Foudre', true, 'CONTRÉ !');
          onSound?.('ultimate');
          summary = `Contre parfait ! −${reflectDmg} PV et l’ennemi est étourdi !`;
        } else {
          setPopup({ id: Date.now(), side: 'player', text: 'Contre manqué', tone: 'block' });
          onSound?.('ui');
          summary = 'Contre anticipé trop tôt : l’ennemi n’attaquait pas.';
        }
      }

      // Check victory immediately after player action
      if (nextEnemyHp <= 0) {
        setEnemyHp(0);
        setEnemyShield(nextEnemyShield);
        setChakra(nextChakra);
        setLog(`${summary} Victoire !`);
        setPhase('victory');
        onSound?.('victory');
        if (!claimedRef.current) {
          claimedRef.current = true;
          const msg = await onVictory(encounter.node.id, true);
          setRewardMsg(msg ?? 'Mission accomplie !');
        }
        setActing(false);
        return;
      }

      // Boss Phase 2 check
      let nextPhase2 = bossPhase2;
      if (encounter.node.boss && !nextPhase2 && nextEnemyHp <= encounter.enemyMaxHp * 0.5) {
        nextPhase2 = true;
        setBossPhase2(true);
        summary += ' ⚠ Phase 2 : le boss déchaîne son aura !';
      }

      // 2. Enemy Turn Resolution (unless stunned!)
      if (nextEnemyStunned) {
        nextEnemyStunned = false;
        setPopup({ id: Date.now() + 1, side: 'enemy', text: 'Étourdi !', tone: 'stun' });
        summary += ' L’ennemi perd son tour.';
      } else {
        const phaseMult = nextPhase2 ? 1.22 : 1;
        let incomingDmg = 0;
        if (intent === 'strike') {
          incomingDmg = Math.round(encounter.enemyAttack * phaseMult);
        } else if (intent === 'heavy') {
          incomingDmg = Math.round(encounter.enemyAttack * 1.65 * phaseMult);
        } else if (intent === 'ritual') {
          incomingDmg = Math.round(encounter.enemyAttack * 1.9 * phaseMult);
          const heal = Math.round(encounter.enemyMaxHp * 0.08);
          nextEnemyHp = Math.min(encounter.enemyMaxHp, nextEnemyHp + heal);
          summary += ` Rituel exécuté (+${heal} PV ennemi).`;
        } else if (intent === 'drain') {
          incomingDmg = Math.round(encounter.enemyAttack * 0.9 * phaseMult);
          nextChakra = Math.max(0, nextChakra - 18);
          summary += ' −18 chakra siphonné.';
        } else if (intent === 'guard') {
          nextEnemyShield = Math.round(encounter.enemyMaxHp * 0.22);
          summary += ' L’ennemi lève un bouclier de chakra !';
        }

        if (incomingDmg > 0) {
          if (action === 'parade') incomingDmg = Math.round(incomingDmg * 0.35);
          const absorbed = Math.min(nextPlayerShield, incomingDmg);
          nextPlayerShield -= absorbed;
          const hpLoss = Math.max(0, incomingDmg - absorbed);
          nextPlayerHp = Math.max(0, nextPlayerHp - hpLoss);
          if (hpLoss > 0) {
            setShakePlayer(true);
            setPopup({ id: Date.now() + 2, side: 'player', text: `−${hpLoss}`, tone: 'dmg' });
            onSound?.('hurt');
            summary += ` Riposte : −${hpLoss} PV${absorbed > 0 ? ` (${absorbed} paré)` : ''}.`;
          } else {
            setPopup({ id: Date.now() + 2, side: 'player', text: 'Bloqué !', tone: 'block' });
            summary += ' Riposte intégralement absorbée !';
          }
        }
      }

      setEnemyHp(nextEnemyHp);
      setEnemyShield(nextEnemyShield);
      setEnemyStunned(nextEnemyStunned);
      setPlayerHp(nextPlayerHp);
      setPlayerShield(nextPlayerShield);
      setChakra(nextChakra);
      setLog(summary);

      const nextTurn = turn + 1;
      if (nextPlayerHp <= 0) {
        setDefeatReason(
          intent === 'ritual'
            ? 'Le rituel interdit n’a pas été interrompu à temps. Utilisez Jutsu ou Brise-Sceau.'
            : intent === 'heavy'
              ? 'La frappe lourde a percé votre ligne. Utilisez Contre ou Parade quand elle est annoncée.'
              : 'Vos PV sont tombés à zéro. Tentez une meilleure stratégie initiale ou renforcez votre équipe.'
        );
        setPhase('defeat');
        setActing(false);
        return;
      }

      if (nextTurn > encounter.maxTurns) {
        setDefeatReason(
          `Limite de ${encounter.maxTurns} tours atteinte. Exploitez l’affinité ${encounter.weakness} et brisez vite les boucliers.`
        );
        setPhase('defeat');
        setActing(false);
        return;
      }

      setTurn(nextTurn);
      setIntent(getNextEnemyIntent(encounter, nextTurn, nextEnemyShield, nextPhase2));
      setActing(false);
    },
    [
      acting,
      bossPhase2,
      chakra,
      critBonus,
      dmgMult,
      encounter,
      enemyHp,
      enemyShield,
      enemyStunned,
      hasWeaknessNinja,
      intent,
      onSound,
      onVictory,
      phase,
      playerHp,
      playerMaxHp,
      playerShield,
      spawnFloatingHit,
      teamPower,
      turn,
    ]
  );

  // Keyboard shortcuts 1–5 during combat
  useEffect(() => {
    if (phase !== 'combat') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') void executeTurn('assaut');
      else if (e.key === '2') void executeTurn('jutsu');
      else if (e.key === '3') void executeTurn('brise');
      else if (e.key === '4') void executeTurn('parade');
      else if (e.key === '5') void executeTurn('contre');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [executeTurn, phase]);

  if (!encounter) return null;
  const meta = intentMeta(intent);

  return (
    <Dialog open={Boolean(node)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="game-modal campaign-battle-modal">
        <DialogHeader>
          <DialogTitle className="modal-title flex items-center gap-2 flex-wrap">
            <span className="cb-chapter-pill">
              Chap. {encounter.node.chapter} · Étape {encounter.node.id}
            </span>
            {encounter.node.boss ? <span className="cb-boss-pill">BOSS</span> : null}
            <span>{encounter.node.name}</span>
          </DialogTitle>
          <DialogDescription>
            {encounter.enemyTitle} · Élément {encounter.element} · Faiblesse :{' '}
            <strong className="text-primary">{encounter.weakness}</strong>
          </DialogDescription>
        </DialogHeader>

        {phase === 'briefing' && (
          <div className="cb-briefing">
            <div className="cb-modifier-bar">
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <div>
                <strong>{encounter.modifierTitle}</strong>
                <span>{encounter.modifierDesc}</span>
              </div>
            </div>

            <div className="cb-briefing-stats">
              <div>
                <small>Puissance d’équipe</small>
                <strong className={tacticalGapOk ? 'text-success' : 'text-destructive'}>
                  {teamPower.toLocaleString('fr-FR')}
                </strong>
              </div>
              <div>
                <small>Recommandée</small>
                <strong>{encounter.node.need.toLocaleString('fr-FR')}</strong>
              </div>
              <div>
                <small>Affinité {encounter.weakness}</small>
                <strong className={hasWeaknessNinja ? 'text-success' : 'text-muted-foreground'}>
                  {hasWeaknessNinja ? 'Active (+18 %)' : 'Absente'}
                </strong>
              </div>
            </div>

            {encounter.node.challenge && !challengeOk && (
              <div className="auth-feedback error">
                Défi requis pour valider la récompense : {challengeText(encounter.node)}.
              </div>
            )}

            <ScrollFrame accent="gold" kanji="策">
              <div className="cb-dilemma-box">
                <div className="cb-dilemma-head">
                  <Brain className="w-4 h-4 text-primary" />
                  <span>Stratégie d’ouverture</span>
                </div>
                <p>{encounter.briefingPrompt}</p>
                <div className="cb-strategy-grid">
                  {encounter.strategies.map((opt) => {
                    const active = selectedStrategy?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cb-strategy-card ${active ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedStrategy(opt);
                          onSound?.('ui');
                        }}
                      >
                        <strong>{opt.label}</strong>
                        <small>{opt.hint}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            </ScrollFrame>

            <div className="cb-actions-footer">
              <Button variant="ghost" onClick={onClose}>
                Retour
              </Button>
              <Button
                disabled={!selectedStrategy}
                onClick={startBattle}
              >
                <Swords className="w-4 h-4" />
                Engager le combat
              </Button>
            </div>
          </div>
        )}

        {phase === 'combat' && (
          <div className="cb-combat">
            <div
              className={`cb-arena element-tint-${encounter.element.toLowerCase()} ${bossPhase2 ? 'phase-two' : ''} ${chakraFxMode !== 'off' ? 'is-interactive-fx' : ''}`}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                cbDraggingRef.current = true;
                cbParticlesRef.current?.spawnAtClient(e.clientX, e.clientY, encounter.weakness);
              }}
              onPointerMove={(e) => {
                if (!cbDraggingRef.current) return;
                if ((e.target as HTMLElement).closest('button')) return;
                cbParticlesRef.current?.spawnTrail(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                cbDraggingRef.current = false;
              }}
              onPointerLeave={() => {
                cbDraggingRef.current = false;
              }}
              onPointerCancel={() => {
                cbDraggingRef.current = false;
              }}
            >
              <img
                className="cb-arena-bg"
                src={
                  [
                    forest,
                    twilightArena,
                    moonlitBridge,
                    arenaVolcanicShrine,
                    arenaFrozenPeak,
                    arenaSkyCitadel,
                  ][(Math.max(1, encounter.node.chapter) - 1) % 6]
                }
                alt=""
                aria-hidden="true"
              />
              <div className="battle-mist" aria-hidden="true" />
              <ChakraParticleCanvas
                ref={cbParticlesRef}
                mode={chakraFxMode}
                theme={themeId}
              />
              {impactKey > 0 && <ClickImpact key={`cb-impact-${impactKey}`} variant={impactVariant} />}
              {cbCutIn && (
                <UltimateCutIn
                  key={`cb-cutin-${cbCutIn.id}`}
                  {...(cbCutIn.portraitSrc ? { portraitSrc: cbCutIn.portraitSrc } : {})}
                  name={cbCutIn.name}
                  technique={cbCutIn.technique}
                  kanji={cbCutIn.kanji}
                  variant={cbCutIn.variant}
                  {...(cbCutIn.isUR ? { isUR: true } : {})}
                />
              )}
              <FloatingDamageLayer hits={floatingHits} />

              <div className="cb-hud-top">
                <span className="cb-turn-pill">
                  Tour {turn}/{encounter.maxTurns}
                </span>
                <div className={`cb-intent-pill tone-${meta.tone}`}>
                  {meta.tone === 'ritual' || meta.tone === 'danger' ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  <strong>{meta.label}</strong>
                  <span>· {meta.advice}</span>
                </div>
                {onChangeChakraFxMode && (
                  <button
                    type="button"
                    className={`cb-fx-chip mode-${chakraFxMode}`}
                    onClick={() => {
                      const next = nextChakraFxMode(chakraFxMode);
                      onChangeChakraFxMode(next);
                      onSound?.('ui');
                    }}
                    aria-label={`Particules de chakra : ${CHAKRA_FX_META[chakraFxMode].label}`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{CHAKRA_FX_META[chakraFxMode].shortLabel}</span>
                  </button>
                )}
              </div>

              <div
                className={`battle-chakra-pulse ${chakra >= 30 ? 'is-charged' : ''} ${bossPhase2 ? 'is-frenzy' : ''}`}
                aria-hidden="true"
              />
              <div className="cb-fighters">
                {/* Player Squad */}
                <div className={`cb-fighter player ${shakePlayer ? 'fighter-shake' : ''} ${impactKey > 0 ? 'fighter-lunge' : ''}`}>
                  <div className="cb-avatar-stack">
                    {team.slice(0, 3).map((n, idx) => (
                      <img
                        key={n.id}
                        src={ninjaPortraits[n.portrait]}
                        alt={n.name}
                        className={`cb-squad-avatar idx-${idx}`}
                      />
                    ))}
                  </div>
                  <div className="cb-bar-box">
                    <div className="cb-bar-head">
                      <strong>Votre équipe</strong>
                      <span>
                        {playerHp}/{playerMaxHp}
                        {playerShield > 0 ? ` (+${playerShield})` : ''}
                      </span>
                    </div>
                    <div className="cb-hp-track">
                      <div
                        className={`cb-hp-fill player ${playerHp / Math.max(1, playerMaxHp) <= 0.3 ? 'is-low-hp' : ''}`}
                        style={{ width: `${(playerHp / Math.max(1, playerMaxHp)) * 100}%` }}
                      />
                    </div>
                    <div className={`cb-chakra-row ${chakra >= 30 ? 'is-charged' : ''}`}>
                      <Flame className="w-3 h-3 text-chakra" />
                      <div className="cb-chakra-track">
                        <div className="cb-chakra-fill" style={{ width: `${chakra}%` }} />
                      </div>
                      <small>{chakra}/100</small>
                    </div>
                  </div>
                  {popup?.side === 'player' && (
                    <span className={`cb-popup tone-${popup.tone}`}>{popup.text}</span>
                  )}
                </div>

                {/* Enemy */}
                <div className={`cb-fighter enemy ${encounter.node.boss ? 'is-chapter-boss' : ''} ${shakeEnemy ? 'fighter-shake fighter-hit-flash' : ''}`}>
                  <div className={`cb-enemy-portrait ${encounter.node.boss ? 'is-boss-frame' : ''}`}>
                    <span className="cb-enemy-sprite-aura" aria-hidden="true">
                      <PixelShinobi rival />
                    </span>
                    <img
                      src={
                        encounter.node.boss
                          ? encounter.node.chapter <= 2
                            ? bossCrimsonKitsune
                            : encounter.node.chapter <= 4
                              ? enemyBossArt
                              : bossSusanooWarlord
                          : ninjaPortraits[encounter.portraitIndex]
                      }
                      alt={encounter.enemyTitle}
                    />
                    <span className="cb-enemy-kanji">{encounter.kanji}</span>
                    {enemyStunned && <em className="cb-stun-badge">ÉTOURDI</em>}
                  </div>
                  <div className="cb-bar-box">
                    <div className="cb-bar-head">
                      <strong>{encounter.enemyTitle}</strong>
                      <span>
                        {enemyHp}/{encounter.enemyMaxHp}
                        {enemyShield > 0 ? ` [${enemyShield}]` : ''}
                      </span>
                    </div>
                    <div className="cb-hp-track">
                      <div
                        className="cb-hp-ghost"
                        style={{ width: `${(enemyGhostHp / Math.max(1, encounter.enemyMaxHp)) * 100}%` }}
                      />
                      <div
                        className={`cb-hp-fill enemy ${enemyHp / Math.max(1, encounter.enemyMaxHp) <= 0.3 ? 'is-low-hp' : ''}`}
                        style={{ width: `${(enemyHp / Math.max(1, encounter.enemyMaxHp)) * 100}%` }}
                      />
                    </div>
                    {enemyShield > 0 && (
                      <small className="cb-shield-note">
                        <Shield className="w-3 h-3" /> Barrière active · {enemyShield}
                      </small>
                    )}
                  </div>
                  {popup?.side === 'enemy' && (
                    <span className={`cb-popup tone-${popup.tone}`}>{popup.text}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="cb-log" role="status" aria-live="polite">
              {log}
            </div>

            <div className="cb-tactical-dock">
              <Button variant="secondary" disabled={acting} onClick={() => void executeTurn('assaut')}>
                <Sword className="w-4 h-4" />
                <span>Assaut</span>
                <small>+22 chakra [1]</small>
              </Button>
              <Button
                className={intent === 'ritual' && chakra >= 30 ? 'cb-btn-suggested' : ''}
                disabled={acting || chakra < 30}
                onClick={() => void executeTurn('jutsu')}
              >
                <Flame className="w-4 h-4" />
                <span>Jutsu {encounter.weakness}</span>
                <small>{intent === 'ritual' ? 'Interrompt ! [2]' : '30 chakra [2]'}</small>
              </Button>
              <Button
                variant="secondary"
                className={(enemyShield > 0 || intent === 'ritual') && chakra >= 20 ? 'cb-btn-suggested' : ''}
                disabled={acting || chakra < 20}
                onClick={() => void executeTurn('brise')}
              >
                <Zap className="w-4 h-4" />
                <span>Brise-Sceau</span>
                <small>{enemyShield > 0 ? 'Brise garde ! [3]' : '20 chakra [3]'}</small>
              </Button>
              <Button
                variant="outline"
                className={intent === 'heavy' ? 'cb-btn-suggested' : ''}
                disabled={acting}
                onClick={() => void executeTurn('parade')}
              >
                <Shield className="w-4 h-4" />
                <span>Parade</span>
                <small>+28 chakra [4]</small>
              </Button>
              <Button
                variant="outline"
                className={(intent === 'heavy' || intent === 'strike') && chakra >= 15 ? 'cb-btn-suggested' : ''}
                disabled={acting || chakra < 15}
                onClick={() => void executeTurn('contre')}
              >
                <Swords className="w-4 h-4" />
                <span>Contre</span>
                <small>15 chakra [5]</small>
              </Button>
            </div>
          </div>
        )}

        {(phase === 'victory' || phase === 'defeat') && (
          <div className="cb-result">
            {phase === 'victory' ? (
              <ScrollFrame accent="epic" kanji="勝" className="w-full">
                <div className="cb-victory-scroll-inner">
                  <CheckCircle2 className="w-12 h-12 text-success" />
                  <h3>Victoire tactique !</h3>
                  <p>{rewardMsg || `Vous avez triomphé de ${encounter.node.name} !`}</p>
                  <div className="cb-reward-row">
                    <span>
                      +{(alreadyCleared ? Math.round(encounter.node.gold * 0.2) : encounter.node.gold).toLocaleString('fr-FR')} ryō
                    </span>
                    {!alreadyCleared && <span>+{encounter.node.gems} gemmes</span>}
                    {!alreadyCleared && encounter.node.items?.medal ? (
                      <span>+{encounter.node.items.medal} médailles</span>
                    ) : null}
                    {!alreadyCleared && encounter.node.items?.potion ? (
                      <span>+{encounter.node.items.potion} potions</span>
                    ) : null}
                    {!alreadyCleared && encounter.node.items?.scroll ? (
                      <span>+{encounter.node.items.scroll} parchemins</span>
                    ) : null}
                  </div>
                  {selectedStrategy?.quality === 'optimal' && (
                    <small className="text-success font-semibold">
                      Bonus de réflexion : meilleure approche stratégique choisie !
                    </small>
                  )}
                  <div className="cb-actions-footer">
                    <Button variant="outline" onClick={onClose}>
                      Carte de campagne
                    </Button>
                    {onNextNode && encounter.node.id < 30 && (
                      <Button onClick={() => onNextNode(encounter.node.id + 1)}>
                        Étape suivante
                      </Button>
                    )}
                  </div>
                </div>
              </ScrollFrame>
            ) : (
              <>
                <AlertTriangle className="w-12 h-12 text-destructive" />
                <h3>Défaite à {encounter.node.name}</h3>
                <p>{defeatReason}</p>
                <div className="cb-actions-footer">
                  <Button variant="outline" onClick={onClose}>
                    Renforcer mon équipe
                  </Button>
                  <Button
                    onClick={() => {
                      setPhase('briefing');
                      setSelectedStrategy(null);
                    }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Revoir ma tactique
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
