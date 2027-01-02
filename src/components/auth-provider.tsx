import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  formatAuthError,
  getProviderLabels,
  linkSocialProvider,
  PROVIDER_META,
  refreshAuthUser,
  registerWithEmail,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithSocial,
  signOutAccount,
  testFirestoreConnection,
  type SocialProviderId,
} from '@/src/lib/firebase';
import { clearCloudSyncCache } from '@/src/lib/cloud-sync';

type AuthContextValue = {
  user: User | null;
  authReady: boolean;
  providerLabels: string[];
  busyProvider: string | null;
  authError: string;
  authInfo: string;
  clearMessages: () => void;
  loginSocial: (id: SocialProviderId) => Promise<boolean>;
  linkSocial: (id: SocialProviderId) => Promise<boolean>;
  loginEmail: (email: string, password: string) => Promise<boolean>;
  signupEmail: (email: string, password: string, displayName?: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  resendVerification: () => Promise<boolean>;
  checkVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setRevision] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const clearMessages = useCallback(() => {
    setAuthError('');
    setAuthInfo('');
  }, []);

  const loginSocial = useCallback(async (id: SocialProviderId) => {
    setBusyProvider(id);
    setAuthError('');
    setAuthInfo('');
    try {
      const signedUser = await signInWithSocial(id);
      setUser(signedUser);
      setAuthInfo(`Connecté avec ${PROVIDER_META[id].label}.`);
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error, PROVIDER_META[id].label));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const linkSocial = useCallback(async (id: SocialProviderId) => {
    setBusyProvider(`link-${id}`);
    setAuthError('');
    setAuthInfo('');
    try {
      const updated = await linkSocialProvider(id);
      setUser(updated);
      setRevision((r) => r + 1);
      setAuthInfo(`${PROVIDER_META[id].label} a été lié à votre compte.`);
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error, PROVIDER_META[id].label));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const loginEmail = useCallback(async (email: string, password: string) => {
    setBusyProvider('email');
    setAuthError('');
    setAuthInfo('');
    try {
      const signedUser = await signInWithEmail(email, password);
      setUser(signedUser);
      setAuthInfo('Connexion réussie.');
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error, 'E-mail / Mot de passe'));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const signupEmail = useCallback(
    async (email: string, password: string, displayName?: string) => {
      setBusyProvider('email-signup');
      setAuthError('');
      setAuthInfo('');
      try {
        const created = await registerWithEmail(email, password, displayName);
        setUser(created);
        setAuthInfo(
          'Compte créé ! Un e-mail de vérification vous a été envoyé pour activer la sauvegarde cloud.'
        );
        return true;
      } catch (error) {
        setAuthError(formatAuthError(error, 'E-mail / Mot de passe'));
        return false;
      } finally {
        setBusyProvider(null);
      }
    },
    []
  );

  const resetPassword = useCallback(async (email: string) => {
    if (!email.trim()) {
      setAuthError('Saisissez d’abord votre adresse e-mail.');
      return false;
    }
    setBusyProvider('reset');
    setAuthError('');
    setAuthInfo('');
    try {
      await sendPasswordReset(email);
      setAuthInfo('E-mail de réinitialisation envoyé. Vérifiez votre boîte de réception.');
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error, 'E-mail'));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const resendVerification = useCallback(async () => {
    setBusyProvider('verify');
    setAuthError('');
    setAuthInfo('');
    try {
      await resendVerificationEmail();
      setAuthInfo('E-mail de vérification renvoyé.');
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const checkVerification = useCallback(async () => {
    setBusyProvider('verify-refresh');
    setAuthError('');
    setAuthInfo('');
    try {
      const refreshed = await refreshAuthUser();
      setUser(auth.currentUser ?? refreshed);
      setRevision((r) => r + 1);
      if (refreshed?.emailVerified) {
        // Force fresh ID token claim for Firestore rules
        await refreshed.getIdToken(true);
        setUser(auth.currentUser ?? refreshed);
        setRevision((r) => r + 1);
        setAuthInfo('Adresse vérifiée ! La sauvegarde cloud est désormais active.');
        return true;
      }
      setAuthInfo('Adresse pas encore vérifiée. Cliquez sur le lien reçu par e-mail.');
      return false;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return false;
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const logout = useCallback(async () => {
    setBusyProvider('logout');
    setAuthError('');
    setAuthInfo('');
    const prevUid = auth.currentUser?.uid;
    try {
      await signOutAccount();
      clearCloudSyncCache(prevUid);
      setUser(null);
      setRevision((r) => r + 1);
      setAuthInfo('Déconnecté. Votre jeu continue en mode local.');
    } catch (error) {
      setAuthError(formatAuthError(error));
    } finally {
      setBusyProvider(null);
    }
  }, []);

  const providerLabels = user ? getProviderLabels(user) : [];

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider.');
  return ctx;
}
