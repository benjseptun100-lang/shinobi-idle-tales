export type PaymentEnv = 'sandbox' | 'live';
export function paymentEnv(value: unknown): PaymentEnv { if (value !== 'sandbox' && value !== 'live') throw new Error('Environnement invalide'); return value; }
export async function paymentFetch(env: PaymentEnv, path: string, init?: RequestInit) {
 const key = env === 'sandbox' ? process.env['PADDLE_SANDBOX_API_KEY'] : process.env['PADDLE_LIVE_API_KEY'];
 const projectKey = process.env['LOVABLE_API_KEY'];
 if (!key || !projectKey) throw new Error('Paiements indisponibles');
 return fetch(`https://connector-gateway.lovable.dev/paddle${path}`, { ...init, headers: { 'Content-Type': 'application/json', 'X-Connection-Api-Key': key, 'Lovable-API-Key': projectKey, ...init?.headers } });
}
export async function verifyPayment(request: Request, env: PaymentEnv): Promise<unknown> {
 const signature = request.headers.get('paddle-signature');
 const secret = env === 'sandbox' ? process.env['PAYMENTS_SANDBOX_WEBHOOK_SECRET'] : process.env['PAYMENTS_LIVE_WEBHOOK_SECRET'];
 if (!signature || !secret) throw new Error('Invalid signature');
 const parts = signature.split(';').map(p => p.trim().split('=')); const timestamp = parts.find(p => p[0] === 'ts')?.[1];
 const hashes = parts.filter(p => p[0] === 'h1').map(p => p[1]);
 if (!timestamp || !Number.isFinite(Number(timestamp)) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) throw new Error('Expired signature');
 const body = await request.text(); const encoder = new TextEncoder();
 const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
 let verified = false;
 for (const hash of hashes) { if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) continue; const bytes = Uint8Array.from(hash.match(/.{2}/g) ?? [], b => parseInt(b, 16)); if (await crypto.subtle.verify('HMAC', key, bytes, encoder.encode(`${timestamp}:${body}`))) verified = true; }
 if (!verified) throw new Error('Invalid signature');
 return JSON.parse(body);
}
