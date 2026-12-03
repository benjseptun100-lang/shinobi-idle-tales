import { useEffect, useState, type FormEvent } from 'react';
import { Cloud, LogOut, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { safeReturnPath } from '@/lib/payment-rules';

export function GameAccount({ userId, sync, returnPath, defaultOpen = false }: { userId: string | null; sync: () => Promise<void>; returnPath?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const returnUrl = () => new URL(safeReturnPath(returnPath), window.location.origin).href;
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAccountEmail(session?.user.email ?? '');
      if (event === 'PASSWORD_RECOVERY') { setOpen(true); setMessage('Choisissez votre nouveau mot de passe.'); }
      if (event === 'SIGNED_OUT') { setNewEmail(''); setNewPassword(''); setPassword(''); setMessage(''); }
    });
    void supabase.auth.getSession().then(({ data }) => setAccountEmail(data.session?.user.email ?? ''));
    return () => data.subscription.unsubscribe();
  }, []);
  async function recover() {
    if (!email.trim()) { setMessage('Saisissez votre adresse e-mail.'); return; }
    setBusy(true);
    try { const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/` }); if (error) throw error; setMessage('Si ce compte existe, un lien de récupération vous sera envoyé.'); }
    catch { setMessage('Récupération indisponible. Réessayez plus tard.'); }
    finally { setBusy(false); }
  }
  async function updateAccount(event: FormEvent) {
    event.preventDefault(); if (!userId || busy) return; setBusy(true); setMessage('');
    try {
      if (!newEmail.trim() && !newPassword) { setMessage('Renseignez un nouvel e-mail ou mot de passe.'); return; }
      const { error } = await supabase.auth.updateUser({ ...(newEmail.trim() ? { email: newEmail.trim() } : {}), ...(newPassword ? { password: newPassword } : {}) }, { emailRedirectTo: `${window.location.origin}/` });
      if (error) throw error;
      setMessage(newEmail.trim() ? 'Confirmez le changement avec les liens reçus par e-mail. Votre progression reste liée au même compte.' : 'Mot de passe modifié.'); setNewEmail(''); setNewPassword('');
    } catch { setMessage('Modification impossible. Reconnectez-vous et réessayez.'); }
    finally { setBusy(false); }
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: returnUrl() } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) { setMessage(signup ? 'Création impossible. Vérifiez vos informations et réessayez.' : 'Connexion impossible. Vérifiez votre e-mail et votre mot de passe.'); return; }
      if (data.session) { setOpen(false); setPassword(''); }
      else setMessage('Vérifiez votre e-mail pour confirmer votre compte, puis connectez-vous.');
    } catch { setMessage('Connexion indisponible. Votre sauvegarde reste sur cet appareil.'); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setMessage('');
    try {
      const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: returnUrl() });
      if (result.error) setMessage('Connexion Google indisponible. Réessayez.');
      else if (!result.redirected) setOpen(false);
    } catch { setMessage('Connexion Google indisponible. Réessayez.'); }
    finally { setBusy(false); }
  }
  return <><Button variant="ghost" size="icon" aria-label="Ma sauvegarde" title="Ma sauvegarde" onClick={() => setOpen(true)}><Cloud className={userId ? 'text-success' : 'text-muted-foreground'} /></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="game-modal max-h-[calc(100dvh-2rem)] overflow-y-auto"><DialogHeader><DialogTitle className="modal-title">Votre aventure, préservée.</DialogTitle><DialogDescription>{userId ? 'Votre compte conserve vos ninjas et vos ressources dans le Cloud.' : 'Votre progression est déjà enregistrée sur cet appareil. Connectez-vous pour la retrouver sur un autre appareil.'}</DialogDescription></DialogHeader>{userId ? <><p className="break-all text-sm">{accountEmail}</p><form onSubmit={updateAccount} className="account-form"><label htmlFor="new-account-email">Nouvel e-mail</label><Input id="new-account-email" type="email" autoComplete="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} /><label htmlFor="new-account-password">Nouveau mot de passe</label><Input id="new-account-password" type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><Button disabled={busy || (!newEmail.trim() && !newPassword)} type="submit">Mettre à jour mon compte</Button></form><Button disabled={busy} onClick={async () => { await sync(); setMessage('Synchronisation demandée.'); }}><Cloud />Synchroniser maintenant</Button><Button variant="secondary" disabled={busy} onClick={async () => { setBusy(true); try { await sync(); const { error } = await supabase.auth.signOut(); if (error) setMessage('Déconnexion impossible. Réessayez.'); else setOpen(false); } finally { setBusy(false); } }}><LogOut />Se déconnecter</Button></> : <><Button variant="outline" disabled={busy} onClick={google}>Continuer avec Google</Button><div className="account-separator">ou par e-mail</div><form onSubmit={submit} className="account-form"><label htmlFor="game-email">E-mail</label><Input id="game-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /><label htmlFor="game-password">Mot de passe</label><Input id="game-password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={6} value={password} onChange={e => setPassword(e.target.value)} required /><Button disabled={busy} type="submit"><Mail />{busy ? 'Connexion…' : signup ? 'Créer mon compte' : 'Se connecter'}</Button></form><Button variant="link" disabled={busy} onClick={() => void recover()}>Mot de passe oublié</Button><Button variant="link" onClick={() => { setSignup(s => !s); setMessage(''); }}>{signup ? 'J’ai déjà un compte' : 'Créer un compte'}</Button></>}{message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}</DialogContent></Dialog></>;
}