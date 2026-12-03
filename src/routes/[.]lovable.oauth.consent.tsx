import { createFileRoute, type ErrorComponentProps } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameAccount } from '@/components/game-account';
import { supabase } from '@/integrations/supabase/client';

type Details = { client?: { name?: string; uri?: string } | null; redirect_uri?: string; scope?: string; redirect_url?: string; redirect_to?: string } | null;
type OAuthApi = {
  getAuthorizationDetails: (id: string) => Promise<{ data: Details; error: { message: string } | null }>;
  approveAuthorization: (id: string) => Promise<{ data: { redirect_url?: string; redirect_to?: string } | null; error: { message: string } | null }>;
  denyAuthorization: (id: string) => Promise<{ data: { redirect_url?: string; redirect_to?: string } | null; error: { message: string } | null }>;
};
const oauth = () => (supabase.auth as unknown as { oauth: OAuthApi }).oauth;

export const Route = createFileRoute('/.lovable/oauth/consent')({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ authorization_id: typeof s['authorization_id'] === 'string' ? s['authorization_id'] : '' }),
  head: () => ({ meta: [{ title: 'Connexion d’une application · Shinobi' }, { name: 'description', content: 'Autorisez un assistant à consulter votre progression Shinobi.' }, { property: 'og:title', content: 'Connexion d’un assistant · Shinobi' }, { property: 'og:description', content: 'Contrôlez l’accès d’un assistant à votre partie.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  component: Consent,
  errorComponent: ({ error }: ErrorComponentProps) => <main className="consent-page"><div className="consent-card"><p>Impossible de charger cette demande : {error instanceof Error ? error.message : 'erreur inconnue'}</p></div></main>,
});

const scopeLabel = (s: string) => s === 'openid' ? 'Confirmer votre identité' : s === 'email' ? 'Partager votre adresse e-mail' : s === 'profile' ? 'Partager votre profil de base' : `Autorisation supplémentaire : ${s}`;

function Consent() {
  const { authorization_id: id } = Route.useSearch();
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined);
  const [details, setDetails] = useState<Details>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const returnPath = `/.lovable/oauth/consent?authorization_id=${encodeURIComponent(id)}`;

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session ? { email: data.session.user.email ?? '' } : null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s ? { email: s.user.email ?? '' } : null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session || !id) return;
    void oauth().getAuthorizationDetails(id).then(({ data, error }) => {
      if (error) { setError('Cette demande a expiré ou n’est pas valide. Relancez la connexion depuis votre assistant.'); return; }
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) { window.location.href = immediate; return; }
      setDetails(data);
    }).catch(() => setError('Service de connexion indisponible. Réessayez.'));
  }, [session, id]);

  async function decide(approve: boolean) {
    setBusy(true); setError('');
    try {
      const { data, error } = approve ? await oauth().approveAuthorization(id) : await oauth().denyAuthorization(id);
      const target = data?.redirect_url ?? data?.redirect_to;
      if (error || !target) { setError(approve ? 'L’autorisation a échoué. Réessayez.' : 'L’annulation a échoué. Réessayez.'); setBusy(false); return; }
      window.location.href = target;
    } catch { setError('Service de connexion indisponible. Réessayez.'); setBusy(false); }
  }

  const client = details?.client?.name ?? 'Une application';
  return <main className="consent-page"><div className="consent-card">
    <div className="brand"><Wind className="brand-mark" /><div><div className="brand-title">SHINOBI</div><div className="brand-subtitle">Idle Chronicles</div></div></div>
    {!id ? <p>Demande de connexion invalide.</p>
    : session === undefined ? <p>Chargement…</p>
    : session === null ? <><h1>Connectez-vous pour continuer</h1><p>Une application demande l’accès à votre compte Shinobi.</p><GameAccount userId={null} sync={async () => {}} returnPath={returnPath} defaultOpen /></>
    : error ? <p role="alert">{error}</p>
    : !details ? <p>Chargement de la demande…</p>
    : <><h1>Connecter {client} à Shinobi Idle Tales</h1>
      <p>{client} pourra consulter votre progression et votre guilde en votre nom.</p>
      <p className="text-sm text-muted-foreground">Compte : {session.email}{details.redirect_uri ? <> · Retour vers {new URL(details.redirect_uri).host}</> : null}</p>
      <ul>{(details.scope ?? 'openid email profile').split(' ').filter(Boolean).map(s => <li key={s}>{scopeLabel(s)}</li>)}</ul>
      <p className="text-xs text-muted-foreground">Cela ne contourne pas les règles d’accès du jeu.</p>
      <div className="consent-actions"><Button disabled={busy} onClick={() => void decide(true)}>Autoriser</Button><Button variant="secondary" disabled={busy} onClick={() => void decide(false)}>Annuler la connexion</Button></div></>}
  </div></main>;
}
