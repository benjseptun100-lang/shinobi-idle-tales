import { webcrypto } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyPayment } from './payments.server';

async function signed(body: string, timestamp: string, secret: string) {
 const encoder = new TextEncoder();
 const key = await webcrypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
 const digest = await webcrypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}:${body}`));
 return `ts=${timestamp};h1=${Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')}`;
}
describe('Verified payment notifications', () => {
 afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
 it('accepts a signed raw event only with its own environment secret', async () => {
  vi.stubGlobal('crypto', webcrypto);
  vi.stubEnv('PAYMENTS_SANDBOX_WEBHOOK_SECRET', 'test-secret');
  vi.stubEnv('PAYMENTS_LIVE_WEBHOOK_SECRET', 'different-secret');
  const body = JSON.stringify({ event_id: 'evt_test', event_type: 'transaction.completed' });
  const signature = await signed(body, String(Math.floor(Date.now() / 1000)), 'test-secret');
  expect(await verifyPayment(new Request('https://example.test', { method: 'POST', body, headers: { 'paddle-signature': signature } }), 'sandbox')).toEqual(JSON.parse(body));
  await expect(verifyPayment(new Request('https://example.test', { method: 'POST', body, headers: { 'paddle-signature': signature } }), 'live')).rejects.toThrow('Invalid signature');
 });
 it('rejects tampered data and expired signatures', async () => {
  vi.stubGlobal('crypto', webcrypto); vi.stubEnv('PAYMENTS_SANDBOX_WEBHOOK_SECRET', 'test-secret');
  const body = '{"status":"completed"}';
  const signature = await signed(body, String(Math.floor(Date.now() / 1000)), 'test-secret');
  await expect(verifyPayment(new Request('https://example.test', { method: 'POST', body: '{"status":"changed"}', headers: { 'paddle-signature': signature } }), 'sandbox')).rejects.toThrow('Invalid signature');
  const expired = await signed(body, String(Math.floor(Date.now() / 1000) - 301), 'test-secret');
  await expect(verifyPayment(new Request('https://example.test', { method: 'POST', body, headers: { 'paddle-signature': expired } }), 'sandbox')).rejects.toThrow('Expired signature');
 });
});