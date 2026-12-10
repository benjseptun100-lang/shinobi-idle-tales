import { useEffect, useRef, useState } from 'react';
import { Check, Flame, Gamepad2, Leaf, Map, MessageCircle, Moon, ScrollText, Shield, Sparkles, Swords, Target, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { ACHIEVEMENTS, CAMPAIGN, ROGUES, SPIRITS, guildBossPower, ninjaCatalog } from '@/lib/game';
import { playerLevel, rankName } from '@/lib/rpg';
import { ChatPanel } from './chat-panel';
import { WorldMap } from './world-map';
import type { GamePanelProps } from './rpg-world';

type Guild = { id: string; name: string; motto: string; emblem: string; owner_id: string };
const emblems = { leaf: Leaf, flame: Flame, moon: Moon };
const titles = ['Genin prometteur', 'Maître du chakra', 'Héros du village', 'Ombre légendaire'] as const;
export function NinjaHub({ state, act, busy, userId, notify }: GamePanelProps & { userId: string | null }) {
  const [codenameDraft, setCodenameDraft] = useState<string | null>(null);
  const commitCodename = () => { const name = codenameDraft?.trim(); setCodenameDraft(null); if (name && name !== state.profile.codename) void act({ type: 'profile', profile: { ...state.profile, codename: name } }); };
  const [section, setSection] = useState<'profile' | 'games' | 'guild' | 'chat' | 'hunt' | 'map'>('profile');
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [guildName, setGuildName] = useState('');
  const [guildId, setGuildId] = useState<string | null>(null);
  const [chatChannel, setChatChannel] = useState<'global' | 'guild'>('global');
  const [reflex, setReflex] = useState<'idle' | 'waiting' | 'ready'>('idle');
  const [seal, setSeal] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { if (!userId || section !== 'guild') return; void loadGuilds(); }, [userId, section]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function loadGuilds() {
    const { data } = await supabase.from('guilds').select('id,name,motto,emblem,owner_id').order('created_at', { ascending: false }).limit(12);
    setGuilds(data ?? []);
    const { data: member } = await supabase.from('guild_members').select('guild_id').eq('user_id', userId ?? '').maybeSingle();
    setGuildId(member?.guild_id ?? null);
  }
  async function createGuild() {
    if (!userId || guildName.trim().length < 3) { notify('Connectez-vous et choisissez un nom de 3 lettres minimum.'); return; }
    if (guildId) { notify('Quittez votre guilde actuelle avant d’en créer une.'); return; }
    const { data, error } = await supabase.rpc('create_guild', { guild_name: guildName.trim(), guild_emblem: state.profile.emblem });
    if (error || !data) { notify(error?.message.includes('Already') ? 'Vous faites déjà partie d’une guilde.' : 'Cette guilde ne peut pas être créée pour le moment.'); return; }
    setGuildId(data); setGuildName(''); notify('Votre guilde est née !'); await loadGuilds();
  }
  async function join(id: string) {
    if (!userId) { notify('Connectez-vous pour rejoindre une guilde.'); return; }
    if (guildId) { notify('Vous faites déjà partie d’une guilde.'); return; }
    const { error } = await supabase.rpc('join_guild', { target_guild: id });
    if (error) { notify('Impossible de rejoindre cette guilde.'); return; }
    setGuildId(id); notify('Bienvenue dans votre nouvelle guilde !');
  }
  async function contribute() {
    if (!userId || !guildId || state.gold < 500) { notify('Il faut 500 ryō et une guilde pour contribuer.'); return; }
    const { error } = await supabase.rpc('contribute_guild', { target_guild: guildId });
    if (error) { notify(error.message.includes('Too fast') ? 'Patientez quelques secondes avant de contribuer à nouveau.' : 'Contribution impossible pour le moment.'); return; }
    await act({ type: 'sync' }); notify('+20 gemmes · Quête de guilde accomplie !');
  }
  async function raidBoss() {
    if (busy) return;
    const result = await act({ type: 'guild-boss' });
    notify(result?.message ?? 'Action non confirmée.');
  }
  async function hitReflex() {
    if (busy) return;
    if (reflex === 'idle') {
      const result = await act({ type: 'reflex-start' });
      if (!result || result.runtime.reflexAt === null) return;
      setReflex('waiting');
      timer.current = setTimeout(() => setReflex('ready'), Math.max(0, result.runtime.reflexAt - result.serverNow));
    } else {
      if (timer.current) clearTimeout(timer.current);
      const result = await act({ type: 'reflex-hit' }); setReflex('idle');
      notify(result?.message ?? 'Action non confirmée.');
    }
  }
  async function sealTap() {
    const result = await act({ type: 'seal' });
    if (!result) return;
    setSeal(result.runtime.seal);
    if (result.message) notify(result.message);
  }
  const Emblem = emblems[state.profile.emblem];
  return <section className={`hub-view accent-${state.profile.accent}`}><div className="hub-tabs"><Button variant={section === 'profile' ? 'default' : 'ghost'} onClick={() => setSection('profile')}><Shield />Mon shinobi</Button><Button variant={section === 'games' ? 'default' : 'ghost'} onClick={() => setSection('games')}><Gamepad2 />Mini-jeux</Button><Button variant={section === 'guild' ? 'default' : 'ghost'} onClick={() => setSection('guild')}><Users />Guilde</Button><Button variant={section === 'chat' ? 'default' : 'ghost'} onClick={() => setSection('chat')}><MessageCircle />Discussion</Button><Button variant={section === 'hunt' ? 'default' : 'ghost'} onClick={() => setSection('hunt')}><Target />Chasse</Button><Button variant={section === 'map' ? 'default' : 'ghost'} onClick={() => setSection('map')}><Map />Carte</Button></div>
    {section === 'profile' && <div className="hub-grid"><div className="identity-banner"><div className="profile-emblem"><Emblem /></div><div><span className="eyebrow">Carte de shinobi</span><h2>{state.profile.codename}</h2><p>{state.profile.title}</p></div><strong>{state.wins} victoires</strong></div><div className="customizer"><label htmlFor="codename">Nom de shinobi</label><Input id="codename" maxLength={24} value={codenameDraft ?? state.profile.codename} onFocus={() => setCodenameDraft(state.profile.codename)} onChange={e => setCodenameDraft(e.target.value)} onBlur={commitCodename} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} /><span>Votre titre</span><div className="choice-row">{titles.map(title => <Button key={title} variant={state.profile.title === title ? 'default' : 'outline'} onClick={() => void act({ type: 'profile', profile: { ...state.profile, title } })}>{title}</Button>)}</div><span>Emblème</span><div className="icon-choices">{(Object.keys(emblems) as Array<keyof typeof emblems>).map(key => { const Icon = emblems[key]; return <Button key={key} size="icon" variant={state.profile.emblem === key ? 'default' : 'outline'} aria-label={`Emblème ${key}`} onClick={() => void act({ type: 'profile', profile: { ...state.profile, emblem: key } })}><Icon /></Button>; })}</div><span>Couleur de chakra</span><div className="swatches">{(['gold','cyan','green'] as const).map(color => <Button key={color} variant="ghost" aria-label={`Chakra ${color}`} className={`swatch swatch-${color}`} data-active={state.profile.accent === color} onClick={() => void act({ type: 'profile', profile: { ...state.profile, accent: color } })} />)}</div></div><div className="customizer"><span>Trophées de progression</span><div className="stat-row"><span>Rang</span><strong>{rankName(playerLevel(state.rpg.xp))}</strong></div><div className="stat-row"><span>Exploits réclamés</span><strong>{state.achievements?.length ?? 0}/{ACHIEVEMENTS.length}</strong></div><div className="stat-row"><span>Route du shinobi</span><strong>{state.campaign?.progress ?? 0}/{CAMPAIGN.length}</strong></div><div className="stat-row"><span>Collection</span><strong>{state.ninjas.length}/{ninjaCatalog.length}</strong></div><div className="stat-row"><span>Paliers d’éveil</span><strong>{state.ninjas.reduce((sum, n) => sum + (n.grade ?? 0), 0)}</strong></div><div className="stat-row"><span>Boss de guilde</span><strong>Niveau {state.guildBosses ?? 0}</strong></div></div></div>}
    {section === 'games' && <div className="minigame-grid"><article className="minigame-card"><Target /><span className="eyebrow">Entraînement éclair</span><h2>Réflexe du shinobi</h2><p>Frappez uniquement lorsque le sceau s’illumine.</p><Button className={`reflex-target ${reflex}`} disabled={busy} onClick={hitReflex}>{reflex === 'idle' ? 'Commencer' : reflex === 'waiting' ? 'Patience…' : 'FRAPPE !'}</Button><small>Record : {state.minigames.reflexBest ? `${state.minigames.reflexBest} ms` : '—'}</small></article><article className="minigame-card"><ScrollText /><span className="eyebrow">Maîtrise du chakra</span><h2>Sceau du parchemin</h2><p>Enchaînez huit signes pour sceller le parchemin.</p><div className="seal-track">{Array.from({ length: 8 }, (_, i) => <span key={i} className={i < seal ? 'done' : ''} />)}</div><Button variant="secondary" disabled={busy} onClick={sealTap}><Sparkles />Composer le signe</Button><small>Parchemins : {state.minigames.scrollScore}</small></article></div>}
    {section === 'chat' && <div className="chat-layout">{guildId && <div className="chat-channel"><Button size="sm" variant={chatChannel === 'global' ? 'default' : 'outline'} onClick={() => setChatChannel('global')}>Général</Button><Button size="sm" variant={chatChannel === 'guild' ? 'default' : 'outline'} onClick={() => setChatChannel('guild')}>Ma guilde</Button></div>}<ChatPanel channel={chatChannel === 'guild' && guildId ? `guild:${guildId}` : 'global'} userId={userId} codename={state.profile.codename} notify={notify} /></div>}
    {section === 'guild' && <div className="guild-layout"><div className="guild-quest"><span className="eyebrow">Quête collective</span><h2>Reconstruire le dojo</h2><p>Contribuez 500 ryō et recevez 20 gemmes.</p><Button disabled={busy || !guildId || state.gold < 500} onClick={contribute}><Check />Contribuer 500 ryō</Button></div>{guildId && <div className="guild-quest"><span className="eyebrow">Raid quotidien</span><h2>Le boss de guilde</h2><p>Niveau {(state.guildBosses ?? 0) + 1} · Puissance requise {guildBossPower((state.guildBosses ?? 0) + 1).toLocaleString('fr-FR')} · Gemmes, médailles et XP à la clé.</p><Button variant="secondary" disabled={busy} onClick={raidBoss}><Swords />Affronter le boss</Button></div>}{!userId ? <div className="empty-guild"><Users /><h2>Connectez votre aventure</h2><p>Un compte est nécessaire pour créer ou rejoindre une guilde.</p></div> : <><div className="guild-create"><Input placeholder="Nom de votre guilde" value={guildName} onChange={e => setGuildName(e.target.value)} /><Button onClick={createGuild} disabled={Boolean(guildId)}>Créer</Button></div><div className="guild-list">{guilds.map(guild => { const Icon = emblems[guild.emblem as keyof typeof emblems] ?? Leaf; return <article key={guild.id} className={guild.id === guildId ? 'joined' : ''}><Icon /><div><h3>{guild.name}</h3><p>{guild.motto}</p></div><Button size="sm" variant={guild.id === guildId ? 'secondary' : 'outline'} disabled={Boolean(guildId)} onClick={() => join(guild.id)}>{guild.id === guildId ? 'Votre guilde' : 'Rejoindre'}</Button></article>; })}</div></>}</div>}
    {section === 'map' && <WorldMap state={state} />}
    {section === 'hunt' && <div className="hub-grid"><div className="customizer"><span className="eyebrow">Ordre de la chasse</span><h2>Esprits sauvages</h2><p>Scellez chaque esprit pour affaiblir toutes les proies suivantes de 6 %.</p>{SPIRITS.map(s => { const sealed = (state.hunts?.spirits ?? []).includes(s.id); return <div className="stat-row" key={s.id}><span>{s.kanji} {s.name} · Puissance {s.power.toLocaleString('fr-FR')}</span>{sealed ? <strong>Scellé</strong> : <Button size="sm" disabled={busy} onClick={() => void act({ type: 'hunt-spirit', id: s.id }).then(r => notify(r?.message ?? 'Action non confirmée.'))}>Sceller</Button>}</div>; })}</div>
<div className="customizer"><span className="eyebrow">Ordre de la chasse</span><h2>Réprouvés</h2><p>Chaque capture fait hériter la pupille héréditaire du déserteur à votre ordre.</p>{ROGUES.map(r => { const captured = (state.hunts?.rogues ?? []).includes(r.id); return <div className="stat-row" key={r.id}><span>{r.name} · {r.pupil}</span>{captured ? <strong>Capturé</strong> : <Button size="sm" disabled={busy} onClick={() => void act({ type: 'hunt-rogue', id: r.id }).then(x => notify(x?.message ?? 'Action non confirmée.'))}>Capturer</Button>}</div>; })}</div></div>}
  </section>;
}