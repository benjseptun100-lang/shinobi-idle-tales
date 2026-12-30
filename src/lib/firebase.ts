import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  linkWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type AuthProvider,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '@/firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

export const firebaseProjectId = firebaseConfig.projectId;
export const firebaseAuthDomain = firebaseConfig.authDomain;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null | undefined;
    email?: string | null | undefined;
    emailVerified?: boolean | null | undefined;
    isAnonymous?: boolean | null | undefined;
    tenantId?: string | null | undefined;
    providerInfo?: {
      providerId?: string | null | undefined;
      email?: string | null | undefined;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    const code =
      typeof error === 'object' && error && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    if (code === 'unavailable' || code === 'failed-precondition') {
      return false;
    }
    return true;
  }
}

export type SocialProviderId = 'google' | 'apple' | 'github' | 'microsoft';

function buildProvider(id: SocialProviderId): AuthProvider {
  if (id === 'google') {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return provider;
  }
  if (id === 'apple') {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    return provider;
  }
  if (id === 'github') {
    const provider = new OAuthProvider('github.com');
    provider.addScope('read:user');
    provider.addScope('user:email');
    return provider;
  }
  const provider = new OAuthProvider('microsoft.com');
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export const PROVIDER_META: Record<
  SocialProviderId,
  { label: string; firebaseId: string; consoleHint: string }
> = {
  google: {
    label: 'Google',
    firebaseId: 'google.com',
    consoleHint: 'Google',
  },
  apple: {
    label: 'Apple ID',
    firebaseId: 'apple.com',
    consoleHint: 'Apple',
  },
  github: {
    label: 'GitHub',
    firebaseId: 'github.com',
    consoleHint: 'GitHub',
  },
  microsoft: {
    label: 'Microsoft',
    firebaseId: 'microsoft.com',
    consoleHint: 'Microsoft',
  },
};

export function formatAuthError(error: unknown, providerLabel?: string): string {
  const code =
    typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Fenêtre de connexion fermée avant la fin.';
    case 'auth/cancelled-popup-request':
      return 'Connexion annulée par une nouvelle demande.';
    case 'auth/popup-blocked':
      return 'La fenêtre pop-up a été bloquée par le navigateur. Autorisez les pop-ups pour ce site.';
    case 'auth/unauthorized-domain':
      return 'Ce domaine doit être autorisé dans Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return providerLabel
        ? `Le fournisseur ${providerLabel} n’est pas encore activé dans Firebase Console → Authentication → Sign-in method.`
        : 'Cette méthode de connexion n’est pas encore activée dans Firebase Console → Authentication → Sign-in method.';
    case 'auth/account-exists-with-different-credential':
      return 'Un compte existe déjà avec cette adresse e-mail via un autre fournisseur. Connectez-vous d’abord avec celui-ci pour lier vos comptes.';
    case 'auth/credential-already-in-use':
      return 'Ce compte est déjà lié à un autre profil shinobi.';
    case 'auth/provider-already-linked':
      return 'Ce fournisseur est déjà lié à votre compte.';
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/missing-password':
      return 'Veuillez saisir un mot de passe.';
    case 'auth/weak-password':
      return 'Mot de passe trop faible (6 caractères minimum).';
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail est déjà utilisée. Essayez de vous connecter.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Identifiants incorrects. Vérifiez votre e-mail et mot de passe.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Patientez quelques instants avant de réessayer.';
    case 'auth/network-request-failed':
      return 'Connexion réseau impossible. Vérifiez votre accès Internet.';
    default:
      return error instanceof Error
        ? error.message
        : 'Connexion impossible. Veuillez réessayer.';
  }
}

export async function signInWithSocial(id: SocialProviderId): Promise<User> {
  const provider = buildProvider(id);
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function linkSocialProvider(id: SocialProviderId): Promise<User> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vous devez être connecté pour lier un compte.');
  const provider = buildProvider(id);
  const credential = await linkWithPopup(user, provider);
  return credential.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName?.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim().slice(0, 24) });
  }
  await sendEmailVerification(credential.user);
  return credential.user;
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) throw new Error('Aucun compte connecté.');
  await sendEmailVerification(auth.currentUser);
}

export async function refreshAuthUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function getProviderLabels(user: User): string[] {
  const map: Record<string, string> = {
    'google.com': 'Google',
    'apple.com': 'Apple ID',
    'github.com': 'GitHub',
    'microsoft.com': 'Microsoft',
    [EmailAuthProvider.PROVIDER_ID]: 'E-mail',
  };
  return user.providerData.map((p) => map[p.providerId] ?? p.providerId);
}
