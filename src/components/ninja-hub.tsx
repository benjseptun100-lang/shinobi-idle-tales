import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Check, Flame, Gamepad2, Leaf, Moon, ScrollText, Shield, Sparkles, Target, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import type { GameState } from '@/lib/game';

type Guild = { id: string; name: string; motto: string; emblem: string; owner_id: string };
const emblems = { leaf: Leaf, flame: Flame, moon: Moon };
const titles = ['Genin prometteur', 'Maître du chakra', 'Héros du village', 'Ombre légendaire'];
export function NinjaHub({ state, setState, userId, notify }: { state: GameState; setState: Dispatch<SetStateAction<GameState>>; userId: string | null; notify: (text: string) => void }) {
  const [section, setSection] = useState<'profile' | 'games' | 'guild'>('profile');
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [guildName, setGuildName] = useState('');
  const [guildId, setGuildId] = useState<string | null>(null);
  const [reflex, setReflex] = useState<'idle' | 'waiting' | 'ready'>('idle');
  const [seal, setSeal] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAt = useRef(0);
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
    const { data, error } = await supabase.from('guilds').insert({ owner_id: userId, name: guildName.trim(), motto: 'Ensemble, notre volonté ne faiblit jamais.', emblem: state.profile.emblem }).select('id').single();
    if (error || !data) { notify('Cette guilde ne peut pas être créée pour le moment.'); return; }
    await supabase.from('guild_members').insert({ guild_id: data.id, user_id: userId });
    setGuildId(data.id); setGuildName(''); notify('Votre guilde est née !'); await loadGuilds();
  }
  async function join(id: string) {
    if (!userId) { notify('Connectez-vous pour rejoindre une guilde.'); return; }
    if (guildId) { notify('Vous faites déjà partie d’une guilde.'); return; }
    const { error } = await supabase.from('guild_members').insert({ guild_id: id, user_id: userId });
    if (error) { notify('Impossible de rejoindre cette guilde.'); return; }
    setGuildId(id); notify('Bienvenue dans votre nouvelle guilde !');
  }
  async function contribute() {
    if (!userId || !guildId || state.gold < 500) { notify('Il faut 500 ryō et une guilde pour contribuer.'); return; }
    const { data } = await supabase.from('guild_members').select('contribution').eq('guild_id', guildId).eq('user_id', userId).single();
    const { error } = await supabase.from('guild_members').update({ contribution: (data?.contribution ?? 0) + 500 }).eq('guild_id', guildId).eq('user_id', userId);
    if (error) { notify('Contribution impossible pour le moment.'); return; }
    setState(s => ({ ...s, gold: s.gold - 500, gems: s.gems + 20 })); notify('+20 gemmes · Quête de guilde accomplie !');
  }
  function startReflex() {
    setReflex('waiting');
    timer.current = setTimeout(() => { startedAt.current = performance.now(); setReflex('ready'); }, 900 + Math.random() * 1700);
  }
  function hitReflex() {
    if (reflex === 'waiting') { if (timer.current) clearTimeout(timer.current); setReflex('idle'); notify('Trop tôt ! Attendez le signal.'); return; }
    if (reflex !== 'ready') { startReflex(); return; }
    const score = Math.round(performance.now() - startedAt.current);
    const best = state.minigames.reflexBest === 0 ? score : Math.min(state.minigames.reflexBest, score);
    setState(s => ({ ...s, gems: s.gems + 15, minigames: { ...s.minigames, reflexBest: best } })); setReflex('idle'); notify(`${score} ms · +15 gemmes !`);
  }
  function sealTap() {
    const next = seal + 1;
    if (next < 8) { setSeal(next); return; }
    setSeal(0); setState(s => ({ ...s, chakra: s.chakra + 80, minigames: { ...s.minigames, scrollScore: s.minigames.scrollScore + 1 } })); notify('Parchemin scellé · +80 chakra !');
  }
  const Emblem = emblems[state.profile.emblem];
  return <section className={`hub-view accent-${state.profile.accent}`}><div className="hub-tabs"><Button variant={section === 'profile' ? 'default' : 'ghost'} onClick={() => setSection('profile')}><Shield />Mon shinobi</Button><Button variant={section === 'games' ? 'default' : 'ghost'} onClick={() => setSection('games')}><Gamepad2 />Mini-jeux</Button><Button variant={section === 'guild' ? 'default' : 'ghost'} onClick={() => setSection('guild')}><Users />Guilde</Button></div>
    {section === 'profile' && <div className="hub-grid"><div className="identity-banner"><div className="profile-emblem"><Emblem /></div><div><span className="eyebrow">Carte de shinobi</span><h2>{state.profile.codename}</h2><p>{state.profile.title}</p></div><strong>{state.wins} victoires</strong></div><div className="customizer"><label htmlFor="codename">Nom de shinobi</label><Input id="codename" maxLength={24} value={state.profile.codename} onChange={e => setState(s => ({ ...s, profile: { ...s.profile, codename: e.target.value } }))} /><span>Votre titre</span><div className="choice-row">{titles.map(title => <Button key={title} variant={state.profile.title === title ? 'default' : 'outline'} onClick={() => setState(s => ({ ...s, profile: { ...s.profile, title } }))}>{title}</Button>)}</div><span>Emblème</span><div className="icon-choices">{(Object.keys(emblems) as Array<keyof typeof emblems>).map(key => { const Icon = emblems[key]; return <Button key={key} size="icon" variant={state.profile.emblem === key ? 'default' : 'outline'} aria-label={`Emblème ${key}`} onClick={() => setState(s => ({ ...s, profile: { ...s.profile, emblem: key } }))}><Icon /></Button>; })}</div><span>Couleur de chakra</span><div className="swatches">{(['gold','cyan','green'] as const).map(color => <Button key={color} variant="ghost" aria-label={`Chakra ${color}`} className={`swatch swatch-${color}`} data-active={state.profile.accent === color} onClick={() => setState(s => ({ ...s, profile: { ...s.profile, accent: color } }))} />)}</div></div></div>}
    {section === 'games' && <div className="minigame-grid"><article className="minigame-card"><Target /><span className="eyebrow">Entraînement éclair</span><h2>Réflexe du shinobi</h2><p>Frappez uniquement lorsque le sceau s’illumine.</p><Button className={`reflex-target ${reflex}`} onClick={hitReflex}>{reflex === 'idle' ? 'Commencer' : reflex === 'waiting' ? 'Patience…' : 'FRAPPE !'}</Button><small>Record : {state.minigames.reflexBest ? `${state.minigames.reflexBest} ms` : '—'}</small></article><article className="minigame-card"><ScrollText /><span className="eyebrow">Maîtrise du chakra</span><h2>Sceau du parchemin</h2><p>Enchaînez huit signes pour sceller le parchemin.</p><div className="seal-track">{Array.from({ length: 8 }, (_, i) => <span key={i} className={i < seal ? 'done' : ''} />)}</div><Button variant="secondary" onClick={sealTap}><Sparkles />Composer le signe</Button><small>Parchemins : {state.minigames.scrollScore}</small></article></div>}
    {section === 'guild' && <div className="guild-layout"><div className="guild-quest"><span className="eyebrow">Quête collective</span><h2>Reconstruire le dojo</h2><p>Contribuez 500 ryō et recevez 20 gemmes.</p><Button disabled={!guildId || state.gold < 500} onClick={contribute}><Check />Contribuer 500 ryō</Button></div>{!userId ? <div className="empty-guild"><Users /><h2>Connectez votre aventure</h2><p>Un compte est nécessaire pour créer ou rejoindre une guilde.</p></div> : <><div className="guild-create"><Input placeholder="Nom de votre guilde" value={guildName} onChange={e => setGuildName(e.target.value)} /><Button onClick={createGuild} disabled={Boolean(guildId)}>Créer</Button></div><div className="guild-list">{guilds.map(guild => { const Icon = emblems[guild.emblem as keyof typeof emblems] ?? Leaf; return <article key={guild.id} className={guild.id === guildId ? 'joined' : ''}><Icon /><div><h3>{guild.name}</h3><p>{guild.motto}</p></div><Button size="sm" variant={guild.id === guildId ? 'secondary' : 'outline'} disabled={Boolean(guildId)} onClick={() => join(guild.id)}>{guild.id === guildId ? 'Votre guilde' : 'Rejoindre'}</Button></article>; })}</div></>}</div>}
  </section>;
}