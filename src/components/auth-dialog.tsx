import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Cloud,
  Download,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Input } from '@/src/components/ui/input';
import { PROVIDER_META, type SocialProviderId } from '@/src/lib/firebase';
import { useAuth } from './auth-provider';

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.18-2.07H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.3 13.75a6 6 0 0 1 0-3.5V7.61H2.89a10 10 0 0 0 0 8.78l3.41-2.64z"
      />
      <path
        fill="#4285F4"
        d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.99 14.75 2 12 2A10 10 0 0 0 2.89 7.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
      />
    </svg>
  );
}

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M16.36 12.7c.02 2.2 1.93 2.93 1.95 2.94-.02.05-.3 1.04-1 2.06-.6.88-1.23 1.76-2.21 1.78-.97.02-1.28-.57-2.39-.57-1.11 0-1.46.55-2.37.59-.95.04-1.67-.95-2.28-1.83-1.24-1.8-2.19-5.08-.92-7.3.63-1.1 1.76-1.8 2.99-1.82.93-.02 1.81.63 2.38.63.57 0 1.64-.78 2.76-.66.47.02 1.79.19 2.64 1.43-.07.04-1.58.92-1.55 2.75zM14.56 6.9c.5-.61.84-1.46.75-2.3-.72.03-1.6.48-2.12 1.09-.46.54-.87 1.4-.76 2.23.81.06 1.63-.41 2.13-1.02z" />
    </svg>
  );
}

function GitHubGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.34 9.34 0 0 1 12 6.82c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function MicrosoftGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <rect x="3" y="3" width="8.5" height="8.5" fill="#F25022" />
      <rect x="12.5" y="3" width="8.5" height="8.5" fill="#7FBA00" />
      <rect x="3" y="12.5" width="8.5" height="8.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="8.5" height="8.5" fill="#FFB900" />
    </svg>
  );
}

const SOCIAL_PROVIDERS: Array<{ id: SocialProviderId; icon: () => React.ReactElement }> = [
  { id: 'google', icon: GoogleGlyph },
  { id: 'apple', icon: AppleGlyph },
  { id: 'github', icon: GitHubGlyph },
  { id: 'microsoft', icon: MicrosoftGlyph },
];

export function AuthDialog({
  open,
  onOpenChange,
  onSyncNow,
  onExportLocal,
  syncStatus,
  syncError,
  isSyncing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSyncNow?: () => void;
  onExportLocal?: () => void;
  syncStatus?: string;
  syncError?: string;
  isSyncing?: boolean;
}) {
  const {
    user,
    providerLabels,
    busyProvider,
    authError,
    authInfo,
    clearMessages,
    loginSocial,
    linkSocial,
    loginEmail,
    signupEmail,
    resetPassword,
    resendVerification,
    checkVerification,
    logout,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showMoreProviders, setShowMoreProviders] = useState(false);

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    if (mode === 'login') {
      const ok = await loginEmail(email, password);
      if (ok) {
        setPassword('');
        onOpenChange(false);
      }
    } else {
      const ok = await signupEmail(email, password, displayName);
      if (ok) {
        setPassword('');
      }
    }
  }

  async function handleSocial(id: SocialProviderId) {
    const ok = await loginSocial(id);
    if (ok) onOpenChange(false);
  }

  const linkedIds = new Set(user?.providerData.map((p) => p.providerId) ?? []);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) clearMessages();
        onOpenChange(next);
      }}
    >
      <DialogContent className="game-modal auth-modal">
        <DialogHeader>
          <DialogTitle className="modal-title flex items-center gap-2">
            <Cloud className="w-5 h-5 text-primary" />
            {user ? 'Compte Shinobi connecté' : 'Connexion & sauvegarde cloud'}
          </DialogTitle>
          <DialogDescription>
            {user
              ? 'Synchronisez votre progression, vos guildes et votre classement sur tous vos appareils.'
              : 'Retrouvez vos ninjas et votre progression partout via Google, Apple ID, GitHub, Microsoft ou e-mail.'}
          </DialogDescription>
        </DialogHeader>

        {authError && (
          <div className="auth-feedback error" role="alert">
            {authError}
          </div>
        )}
        {authInfo && (
          <div className="auth-feedback info" role="status">
            {authInfo}
          </div>
        )}

        {user ? (
          <div className="grid gap-4">
            <div className="auth-account-card">
              <div className="auth-account-head">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="auth-account-avatar"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="auth-account-avatar is-fallback" aria-hidden="true">
                    {(user.displayName || user.email || 'S').charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="auth-account-meta">
                  <strong>{user.displayName || 'Shinobi'}</strong>
                  <span>{user.email || 'Compte connecté'}</span>
                </div>
              </div>
              <div className="auth-provider-badges">
                {providerLabels.map((label) => (
                  <span key={label} className="auth-badge">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {label}
                  </span>
                ))}
              </div>
              {syncStatus && (
                <small className={`auth-sync-note ${syncError ? 'is-error' : isSyncing ? 'is-syncing' : 'is-ok'}`}>
                  {syncStatus}
                </small>
              )}
              {syncError && (
                <div className="auth-feedback error text-xs mt-1" role="alert">
                  {syncError}
                </div>
              )}
            </div>

            {!user.emailVerified && (
              <div className="auth-verify-box">
                <p>
                  Vérifiez votre adresse e-mail pour activer la sauvegarde cloud sécurisée et le
                  classement.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={Boolean(busyProvider)}
                    onClick={() => void resendVerification()}
                  >
                    <Mail className="w-4 h-4" />
                    Renvoyer l’e-mail
                  </Button>
                  <Button
                    size="sm"
                    disabled={Boolean(busyProvider)}
                    onClick={() => void checkVerification()}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    J’ai vérifié
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {user.emailVerified && onSyncNow && (
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={onSyncNow}
                  disabled={Boolean(busyProvider) || Boolean(isSyncing)}
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Synchronisation…' : 'Synchroniser'}
                </Button>
              )}
              {onExportLocal && (
                <Button
                  variant="outline"
                  onClick={onExportLocal}
                  disabled={Boolean(busyProvider)}
                  title="Télécharger une copie JSON de votre sauvegarde"
                >
                  <Download className="w-4 h-4" />
                  Exporter
                </Button>
              )}
            </div>

            <div className="grid gap-2">
              <button
                type="button"
                className="auth-more-toggle"
                aria-expanded={showMoreProviders}
                onClick={() => setShowMoreProviders((v) => !v)}
              >
                <span>Lier d’autres moyens de connexion</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showMoreProviders ? 'rotate-180' : ''}`} />
              </button>
              {showMoreProviders && (
                <div className="auth-social-grid">
                  {SOCIAL_PROVIDERS.map(({ id, icon: Icon }) => {
                    const meta = PROVIDER_META[id];
                    const already = linkedIds.has(meta.firebaseId);
                    return (
                      <Button
                        key={id}
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={already || Boolean(busyProvider)}
                        onClick={() => void linkSocial(id)}
                        className="auth-social-btn"
                      >
                        {busyProvider === `link-${id}` ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Icon />
                        )}
                        <span>{already ? `${meta.label} lié` : `Lier ${meta.label}`}</span>
                        {!already && <Link2 className="w-3.5 h-3.5 ml-auto opacity-60" />}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>

            <Button
              variant="destructive"
              onClick={() => void logout()}
              disabled={Boolean(busyProvider)}
            >
              <LogOut className="w-4 h-4" />
              Se déconnecter
            </Button>
          </div>
        ) : (
          <div className="grid gap-3.5">
            <Button
              type="button"
              variant="default"
              disabled={Boolean(busyProvider)}
              onClick={() => void handleSocial('google')}
              className="auth-social-btn auth-google-primary"
            >
              {busyProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GoogleGlyph />
              )}
              <span>Continuer avec Google</span>
            </Button>

            <button
              type="button"
              className="auth-more-toggle"
              aria-expanded={showMoreProviders}
              onClick={() => setShowMoreProviders((v) => !v)}
            >
              <span>Autres méthodes (Apple, GitHub, Microsoft)</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showMoreProviders ? 'rotate-180' : ''}`} />
            </button>

            {showMoreProviders && (
              <div className="auth-social-grid">
                {SOCIAL_PROVIDERS.filter((p) => p.id !== 'google').map(({ id, icon: Icon }) => {
                  const meta = PROVIDER_META[id];
                  return (
                    <Button
                      key={id}
                      type="button"
                      variant={id === 'apple' ? 'secondary' : 'outline'}
                      disabled={Boolean(busyProvider)}
                      onClick={() => void handleSocial(id)}
                      className={`auth-social-btn ${id === 'apple' ? 'auth-apple-btn' : ''}`}
                    >
                      {busyProvider === id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Icon />
                      )}
                      <span>{meta.label}</span>
                    </Button>
                  );
                })}
              </div>
            )}

            <div className="auth-divider">
              <span>ou par e-mail</span>
            </div>

            <div className="auth-mode-switch" role="tablist">
              <Button
                type="button"
                size="sm"
                variant={mode === 'login' ? 'default' : 'ghost'}
                onClick={() => {
                  clearMessages();
                  setMode('login');
                }}
              >
                Se connecter
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === 'signup' ? 'default' : 'ghost'}
                onClick={() => {
                  clearMessages();
                  setMode('signup');
                }}
              >
                Créer un compte
              </Button>
            </div>

            <form className="grid gap-2.5" onSubmit={(e) => void handleEmailSubmit(e)}>
              {mode === 'signup' && (
                <Input
                  type="text"
                  placeholder="Nom de shinobi (optionnel)"
                  maxLength={24}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoComplete="nickname"
                />
              )}
              <Input
                type="email"
                placeholder="Adresse e-mail"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              <Input
                type="password"
                placeholder="Mot de passe (6 car. min.)"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <Button type="submit" disabled={Boolean(busyProvider)} className="mt-1">
                {busyProvider === 'email' || busyProvider === 'email-signup' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                {mode === 'login' ? 'Se connecter par e-mail' : 'Créer mon compte'}
              </Button>
              {mode === 'login' && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs justify-self-end"
                  disabled={Boolean(busyProvider)}
                  onClick={() => void resetPassword(email)}
                >
                  Mot de passe oublié ?
                </Button>
              )}
            </form>

            <p className="text-[11px] text-muted-foreground leading-relaxed m-0">
              Google fonctionne immédiatement. La sauvegarde locale reste toujours active même hors
              connexion.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
