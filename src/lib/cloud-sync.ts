import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { effectiveTeamPower, type GameState } from './game';
import { parseSave, type GameSave } from './game-save';
import { playerLevel } from './rpg';
import { db, handleFirestoreError, OperationType } from './firebase';

export type CloudGuild = {
  id: string;
  ownerId: string;
  name: string;
  motto: string;
  emblem: 'leaf' | 'flame' | 'moon';
};

export type LeaderboardRow = {
  uid: string;
  codename: string;
  title: string;
  emblem: 'leaf' | 'flame' | 'moon';
  level: number;
  power: number;
  wins: number;
  stage: number;
};

/** Recursively strip undefined values because Firestore rejects undefined fields. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) out[k] = stripUndefined(v);
    }
    return out as T;
  }
  return value;
}

function sanitizeCodename(value: string): string {
  const clean = value.trim().slice(0, 24);
  return clean.length > 0 ? clean : 'Shinobi';
}

function sanitizeTitle(value: string): string {
  const clean = value.trim().slice(0, 40);
  return clean.length > 0 ? clean : 'Genin prometteur';
}

export async function loadCloudSave(uid: string): Promise<GameSave | null> {
  const path = `users/${uid}/saves/main`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'saves', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const save = parseSave({
      version: data.version,
      savedAt: data.savedAt,
      state: data.state,
    });
    if (!save) throw new Error("Sauvegarde cloud incompatible ; aucune écriture effectuée.");
    return save;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

const lastProfileSigByUid = new Map<string, string>();
const lastPrivateSigByUid = new Map<string, string>();

export function clearCloudSyncCache(uid?: string): void {
  if (uid) {
    lastProfileSigByUid.delete(uid);
    lastPrivateSigByUid.delete(uid);
  } else {
    lastProfileSigByUid.clear();
    lastPrivateSigByUid.clear();
  }
}

function normalizeEmblem(val: unknown): 'leaf' | 'flame' | 'moon' {
  return val === 'flame' || val === 'moon' || val === 'leaf' ? val : 'leaf';
}

function normalizeAccent(val: unknown): 'gold' | 'cyan' | 'green' {
  return val === 'cyan' || val === 'green' || val === 'gold' ? val : 'gold';
}

function normalizeStateForCloud(state: GameState): GameState {
  const cleaned = stripUndefined(state) as GameState;
  const ninjas = cleaned.ninjas;
  return {
    ...cleaned,
    ninjas,
    gold: Math.max(0, Math.floor(Number.isFinite(cleaned.gold) ? cleaned.gold : 0)),
    gems: Math.max(0, Math.floor(Number.isFinite(cleaned.gems) ? cleaned.gems : 0)),
    chakra: Math.max(0, Math.floor(Number.isFinite(cleaned.chakra) ? cleaned.chakra : 0)),
    stage: Math.max(1, Math.floor(Number.isFinite(cleaned.stage) ? cleaned.stage : 1)),
    health: Math.max(1, Number.isFinite(cleaned.health) ? cleaned.health : 1),
    wins: Math.max(0, Math.floor(Number.isFinite(cleaned.wins) ? cleaned.wins : 0)),
  };
}

export async function syncUserDocuments(
  user: User,
  save: GameSave,
  guildId: string
): Promise<void> {
  if (!user.emailVerified) return;

  const uid = user.uid;
  const profilePath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  const savePath = `users/${uid}/saves/main`;
  const leaderboardPath = `leaderboards/${uid}`;

  const safeProfile = {
    uid,
    codename: sanitizeCodename(save.state.profile.codename),
    title: sanitizeTitle(save.state.profile.title),
    emblem: normalizeEmblem(save.state.profile.emblem),
    accent: normalizeAccent(save.state.profile.accent),
    guildId: guildId.slice(0, 128),
  };

  const profileSig = JSON.stringify(safeProfile);
  if (lastProfileSigByUid.get(uid) !== profileSig) {
    try {
      const existingProfile = await getDoc(doc(db, 'users', uid));
      if (existingProfile.exists()) {
        await setDoc(
          doc(db, 'users', uid),
          {
            codename: safeProfile.codename,
            title: safeProfile.title,
            emblem: safeProfile.emblem,
            accent: safeProfile.accent,
            guildId: safeProfile.guildId,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } else {
        await setDoc(doc(db, 'users', uid), {
          ...safeProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      lastProfileSigByUid.set(uid, profileSig);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }

  const privatePayload = {
    uid,
    email: (user.email ?? '').slice(0, 254),
    providerIds: user.providerData.map((p) => p.providerId).slice(0, 10),
  };
  const privateSig = JSON.stringify(privatePayload);
  if (lastPrivateSigByUid.get(uid) !== privateSig) {
    try {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        ...privatePayload,
        updatedAt: serverTimestamp(),
      });
      lastPrivateSigByUid.set(uid, privateSig);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }

  const cleanState = normalizeStateForCloud(save.state);
  const safeSavedAt = Math.max(0, Math.floor(save.savedAt));
  try {
    await setDoc(doc(db, 'users', uid, 'saves', 'main'), {
      uid,
      version: 1,
      savedAt: safeSavedAt,
      state: cleanState,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, savePath);
  }

  const power = Math.min(1_000_000_000, Math.max(0, Math.floor(effectiveTeamPower(cleanState))));
  const level = Math.min(9999, Math.max(1, Math.floor(playerLevel(cleanState.rpg.xp))));
  const wins = Math.min(100_000_000, Math.max(0, Math.floor(cleanState.wins)));
  const stage = Math.min(1_000_000, Math.max(1, Math.floor(cleanState.stage)));

  try {
    await setDoc(doc(db, 'leaderboards', uid), {
      uid,
      codename: safeProfile.codename,
      title: safeProfile.title,
      emblem: safeProfile.emblem,
      level,
      power,
      wins,
      stage,
      visibility: 'public',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, leaderboardPath);
  }
}

export async function loadCloudGuilds(): Promise<CloudGuild[]> {
  const path = 'guilds';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'public'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const emblem =
        data.emblem === 'flame' || data.emblem === 'moon' || data.emblem === 'leaf'
          ? data.emblem
          : 'leaf';
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? ''),
        name: String(data.name ?? 'Guilde'),
        motto: String(data.motto ?? ''),
        emblem,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudGuild(
  user: User,
  name: string,
  motto: string,
  emblem: 'leaf' | 'flame' | 'moon'
): Promise<CloudGuild> {
  const cleanName = name.trim().slice(0, 40);
  const cleanMotto = motto.trim().slice(0, 140) || 'Chroniques forgées ensemble.';
  const safeId = `g-${Date.now()}-${user.uid.slice(0, 8)}`;
  const path = `guilds/${safeId}`;
  try {
    await setDoc(doc(db, 'guilds', safeId), {
      ownerId: user.uid,
      name: cleanName,
      motto: cleanMotto,
      emblem,
      visibility: 'public',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: safeId,
      ownerId: user.uid,
      name: cleanName,
      motto: cleanMotto,
      emblem,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudGuild(guildId: string): Promise<void> {
  const path = `guilds/${guildId}`;
  try {
    await deleteDoc(doc(db, 'guilds', guildId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadLeaderboard(): Promise<LeaderboardRow[]> {
  const path = 'leaderboards';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'public'), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const emblem =
          data.emblem === 'flame' || data.emblem === 'moon' || data.emblem === 'leaf'
            ? data.emblem
            : 'leaf';
        return {
          uid: String(data.uid ?? d.id),
          codename: String(data.codename ?? 'Shinobi'),
          title: String(data.title ?? 'Genin'),
          emblem,
          level: Number(data.level ?? 1),
          power: Number(data.power ?? 0),
          wins: Number(data.wins ?? 0),
          stage: Number(data.stage ?? 1),
        };
      })
      .sort((a, b) => b.power - a.power)
      .slice(0, 25);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
