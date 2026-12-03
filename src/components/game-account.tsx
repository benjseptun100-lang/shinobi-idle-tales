import { useState, type FormEvent } from 'react';
import { Cloud, LogOut, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';

export function GameAccount({ userId, sync, returnPath, defaultOpen = false }: { userId: string | null; sync: () => Promise<void>; returnPath?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const returnUrl = () => new URL(returnPath ?? '/', window.location.origin).href;
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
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
  return <><Button variant="ghost" size="icon" aria-label="Ma sauvegarde" title="Ma sauvegarde" onClick={() => setOpen(true)}><Cloud className={userId ? 'text-success' : 'text-muted-foreground'} /></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="game-modal"><DialogHeader><DialogTitle className="modal-title">Votre aventure, préservée.</DialogTitle><DialogDescription>{userId ? 'Votre compte conserve vos ninjas et vos ressources dans le Cloud.' : 'Votre progression est déjà enregistrée sur cet appareil. Connectez-vous pour la retrouver sur un autre appareil.'}</DialogDescription></DialogHeader>{userId ? <><Button onClick={async () => { await sync(); setMessage('Synchronisation demandée.'); }}><Cloud />Synchroniser maintenant</Button><Button variant="secondary" onClick={async () => { await sync(); await supabase.auth.signOut(); setOpen(false); }}><LogOut />Se déconnecter</Button></> : <><Button variant="outline" disabled={busy} onClick={google}>Continuer avec Google</Button><div className="account-separator">ou par e-mail</div><form onSubmit={submit} className="account-form"><label htmlFor="game-email">E-mail</label><Input id="game-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /><label htmlFor="game-password">Mot de passe</label><Input id="game-password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={6} value={password} onChange={e => setPassword(e.target.value)} required /><Button disabled={busy} type="submit"><Mail />{busy ? 'Connexion…' : signup ? 'Créer mon compte' : 'Se connecter'}</Button></form><Button variant="link" onClick={() => { setSignup(s => !s); setMessage(''); }}>{signup ? 'J’ai déjà un compte' : 'Créer un compte'}</Button></>}{message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}</DialogContent></Dialog></>;
}