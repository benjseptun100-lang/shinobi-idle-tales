import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Crown, Gift, RefreshCw, ExternalLink, Coins, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { customerPortal, getVipAccount, resolveVipPrice } from '@/utils/payments.functions';
import { getPaymentEnvironment, initializePayments, subscriptionActive } from '@/lib/payments';
import { getItem } from '@/lib/rpg';
import { GameAccount } from './game-account';

export function VipPanel({ market = false }: { market?: boolean }) {
 const [userId, setUserId] = useState<string | null>(null);
 const [account, setAccount] = useState<Awaited<ReturnType<typeof getVipAccount>> | null>(null);
 const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
 const [prices, setPrices] = useState<Record<string, string>>({});
 const [waiting, setWaiting] = useState(false);
 const owner = useRef<string | null>(null);
 const load = useServerFn(getVipAccount); const resolve = useServerFn(resolveVipPrice); const portal = useServerFn(customerPortal);
 const environment = getPaymentEnvironment();
 async function refresh(id = owner.current) {
  if (!id) return;
  try { const data = await load({ data: { environment } }); if (owner.current === id) { setAccount(data); window.dispatchEvent(new Event('vip-account-changed')); if (subscriptionActive(data.subscription)) setWaiting(false); } }
  catch { if (owner.current === id) setMessage('Impossible de charger votre compte. Réessayez.'); }
 }
 useEffect(() => {
  void supabase.auth.getSession().then(({ data }) => { owner.current = data.session?.user.id ?? null; setUserId(owner.current); });
  const { data } = supabase.auth.onAuthStateChange((_event, session) => { const id = session?.user.id ?? null; if (owner.current !== id) { owner.current = id; setUserId(id); setAccount(null); setMessage(''); setWaiting(false); } });
  return () => data.subscription.unsubscribe();
 }, []);
 useEffect(() => { if (userId) { if (new URLSearchParams(window.location.search).get('checkout') === 'success') setWaiting(true); void refresh(userId); } }, [userId]);
 useEffect(() => {
  const event = (e: Event) => { const name = (e as CustomEvent<string>).detail; if (name === 'checkout.completed') { setWaiting(true); setMessage('Paiement reçu. Vérification des avantages en cours…'); void refresh(); } if (name === 'checkout.error') setMessage('Le paiement n’a pas abouti. Aucun avantage n’a été activé.'); };
  const focus = () => void refresh();
  window.addEventListener('payment-event', event); window.addEventListener('focus', focus);
  return () => { window.removeEventListener('payment-event', event); window.removeEventListener('focus', focus); };
 }, []);
 useEffect(() => { if (!waiting) return; const timer = setInterval(() => void refresh(), 15000); return () => clearInterval(timer); }, [waiting]);
 async function action(work: () => Promise<void>) { if (busy) return; setBusy(true); setMessage(''); try { await work(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Action indisponible. Réessayez.'); } finally { setBusy(false); } }
 async function checkout() {
  const id = owner.current; if (!id) return;
  await action(async () => {
   const resolved = await resolve({ data: { environment } });
   if (owner.current !== id || resolved.userId !== id) return;
   await initializePayments();
   if (!window.Paddle || owner.current !== id) return;
   window.Paddle.Checkout.open({ items: [{ priceId: resolved.priceId, quantity: 1 }], customData: { userId: id }, settings: { displayMode: 'overlay', successUrl: `${window.location.origin}/?checkout=success`, allowLogout: false, variant: 'one-page' } });
  });
 }
 async function manage() {
  const tab = window.open('about:blank', '_blank');
  if (!tab) { setMessage('Autorisez l’ouverture de la fenêtre de gestion.'); return; }
  const id = owner.current;
  await action(async () => { try { const url = await portal({ data: { environment } }); if (owner.current !== id) { tab.close(); return; } const target = new URL(url); if (target.protocol !== 'https:') throw new Error('Lien de gestion invalide.'); tab.opener = null; tab.location.href = url; } catch (error) { tab.close(); throw error; } });
 }
 async function trade(kind: 'buy' | 'sell' | 'cancel', id: string) {
  await action(async () => {
   const price = Number(prices[id] ?? '400');
   const { error } = await supabase.rpc('market_action_v2', { action: kind, check_env: environment, item: id, ...(kind === 'sell' ? { asking_price: price } : {}) });
   if (error) throw new Error('Transaction impossible : vérifiez le prix, le solde et la disponibilité de l’objet.');
   await refresh(); setMessage('Transaction enregistrée.');
  });
 }
 const active = subscriptionActive(account?.subscription ?? null);
 const date = (value: string | null | undefined) => value ? new Date(value).toLocaleDateString('fr-FR') : 'En attente';
 return <section className="space-y-4 border-t border-border py-6" aria-label={market ? 'Marché entre joueurs' : 'Abonnement VIP'}>
  {environment === 'sandbox' && <p className="border-b border-border pb-3 text-sm text-primary" role="note">Paiements de test · Aucun débit réel. Les pièces et objets de test sont séparés du jeu en ligne.</p>}
  <h2 className="flex items-center gap-2 text-xl font-semibold">{market ? <ShoppingBag /> : <Crown />}{market ? 'Marché entre joueurs' : 'VIP · 6,99 € / mois TTC'}</h2>
  {!userId ? <div className="flex items-center gap-3"><p>Connectez votre compte pour continuer.</p><GameAccount userId={null} sync={async () => {}} /></div> : <>
   {!account ? <p role="status">Chargement de votre compte…</p> : !market ? <>
    <p>Coffre mensuel : 1 000 pièces de marché, un Miroir des Anciens par mois payé et badge VIP.</p>
    <p className="flex items-center gap-2">{active && <Crown className="text-primary" />}{active ? 'VIP actif' : 'Pas d’accès VIP actif'}{account.subscription?.status === 'past_due' ? ' · Paiement à régulariser' : ''}</p>
    {waiting && <p role="status" className="text-sm text-muted-foreground">Confirmation du paiement en attente. Vous pouvez actualiser votre compte.</p>}
    {account.subscription && <dl className="grid grid-cols-2 gap-2 text-sm"><dt>Début de période</dt><dd>{date(account.subscription.current_period_start)}</dd><dt>{account.subscription.cancel_at_period_end || account.subscription.status === 'canceled' ? 'Fin de l’accès' : 'Prochaine échéance'}</dt><dd>{date(account.subscription.current_period_end)}</dd></dl>}
    <div className="flex flex-wrap gap-2">{!active && <Button disabled={busy || !account} onClick={() => void checkout()}><Crown />S’abonner au VIP</Button>}{account.subscription && <Button variant="secondary" disabled={busy} onClick={() => void manage()}><ExternalLink />Gérer l’abonnement</Button>}<Button variant="outline" disabled={busy || !account.canClaim} onClick={() => void action(async () => { const { error } = await supabase.rpc('claim_vip_chest', { check_env: environment }); if (error) throw new Error('Coffre indisponible ou déjà récupéré pour cette période payée.'); await refresh(); setMessage('Coffre récupéré : +1 000 pièces et Miroir des Anciens dans le marché.'); })}><Gift />Récupérer le coffre mensuel</Button><Button size="icon" variant="ghost" aria-label="Actualiser le compte VIP" title="Actualiser" disabled={busy} onClick={() => void refresh()}><RefreshCw /></Button></div>
    {active && !account.paid && <p className="text-sm text-muted-foreground">Coffre en attente de confirmation du paiement de cette période.</p>}
   </> : <>
    <p className="flex items-center gap-2"><Coins />{account.balance ?? 0} pièces de marché · aucune conversion en argent</p>
    {account.balance === null && <Button disabled={busy} onClick={() => void action(async () => { const { error } = await supabase.rpc('market_initialize_v2', { check_env: environment }); if (error) throw new Error('Portefeuille indisponible.'); await refresh(); })}>Ouvrir mon portefeuille</Button>}
    <h3 className="font-semibold">Mes objets</h3><div className="grid gap-3 sm:grid-cols-2">{account.items.map(item => { const listed = account.listings.some(l => l.item_id === item.id && l.status === 'open'); return <article key={item.id} className="space-y-2 rounded-md border border-border p-3"><strong>{getItem(item.item_key)?.name ?? item.item_key}</strong>{listed ? <p>En vente</p> : <><Button variant="outline" disabled={busy || item.equipped} onClick={() => void action(async () => { const { error } = await supabase.rpc('equip_market_item', { item: item.id, check_env: environment }); if (error) throw new Error('Objet indisponible ou niveau requis non atteint.'); await refresh(); window.dispatchEvent(new Event('market-equipment-changed')); setMessage('Objet équipé.'); })}>{item.equipped ? 'Équipé' : `Équiper · Niv. ${getItem(item.item_key)?.level ?? 1}`}</Button><div className="flex gap-2"><Input type="number" min={1} max={1000000} aria-label={`Prix ${item.id}`} value={prices[item.id] ?? '400'} onChange={e => setPrices(old => ({ ...old, [item.id]: e.target.value }))} /><Button disabled={busy} variant="secondary" onClick={() => void trade('sell', item.id)}>Vendre</Button></div></>}</article>; })}</div>
    <h3 className="font-semibold">Annonces</h3>{!account.listings.some(l => l.status === 'open') && <p className="text-sm text-muted-foreground">Aucune annonce ouverte.</p>}<div className="grid gap-3 sm:grid-cols-2">{account.listings.filter(l => l.status === 'open').map(l => <article key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"><div><strong>{getItem(l.item_key)?.name ?? l.item_key}</strong><p className="text-sm">{l.price} pièces · {l.seller_name}</p></div><Button disabled={busy || (l.seller_id !== userId && (account.balance ?? 0) < l.price)} onClick={() => void trade(l.seller_id === userId ? 'cancel' : 'buy', l.id)}>{l.seller_id === userId ? 'Retirer' : 'Acheter'}</Button></article>)}</div>
   </>}
  </>}
  {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
 </section>;
}