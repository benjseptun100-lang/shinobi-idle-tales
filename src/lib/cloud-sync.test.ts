import { beforeEach, expect, it, vi } from 'vitest';
import { createGameState } from './game';
import { loadCloudSave } from './cloud-sync';

const mocks = vi.hoisted(() => ({ getDoc: vi.fn() }));
vi.mock('firebase/firestore', () => ({
  getDoc: mocks.getDoc, doc: vi.fn(), collection: vi.fn(), deleteDoc: vi.fn(),
  getDocs: vi.fn(), limit: vi.fn(), query: vi.fn(), serverTimestamp: vi.fn(),
  setDoc: vi.fn(), where: vi.fn(),
}));
vi.mock('./firebase', () => ({
  db: {}, OperationType: { GET: 'get' },
  handleFirestoreError: (error: unknown) => { throw error; },
}));

beforeEach(() => vi.clearAllMocks());
it('distinguishes a missing cloud document from an incompatible document', async () => {
  mocks.getDoc.mockResolvedValueOnce({ exists: () => false });
  expect(await loadCloudSave('test-player')).toBeNull();
  mocks.getDoc.mockResolvedValueOnce({ exists: () => true, data: () => ({ version: 1, savedAt: 100, state: {} }) });
  await expect(loadCloudSave('test-player')).rejects.toThrow('Sauvegarde cloud incompatible');
});
it.each([12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23])('loads historical portrait %s from the cloud without losing progress', async portrait => {
  const state = createGameState();
  state.wins = 900;
  state.ninjas.push({ ...state.ninjas[0], id: portrait + 1, portrait });
  mocks.getDoc.mockResolvedValue({ exists: () => true, data: () => ({ version: 1, savedAt: 100, state }) });
  const save = await loadCloudSave('test-player');
  expect(save?.state.wins).toBe(900);
  expect(save?.state.ninjas.at(-1)?.portrait).toBe(portrait);
});