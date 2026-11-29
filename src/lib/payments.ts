export const getPaymentEnvironment = (): 'sandbox' | 'live' => import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']?.startsWith('test_') ? 'sandbox' : 'live';
type PaddleClient = { Environment: { set: (env:string)=>void }; Initialize:(options:{token:string})=>void; Checkout:{open:(options:unknown)=>void} };
declare global { interface Window { Paddle?: PaddleClient } }
let initializing: Promise<void> | null = null;
export async function initializePayments() {
 if (initializing) return initializing;
 initializing = new Promise<void>((resolve,reject) => {
  const token = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  if (!token) { reject(new Error('Paiements indisponibles')); return; }
  const script = document.createElement('script'); script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  script.onload = () => { if (!window.Paddle) { reject(new Error('Paiements indisponibles')); return; } window.Paddle.Environment.set(getPaymentEnvironment() === 'sandbox' ? 'sandbox' : 'production'); window.Paddle.Initialize({ token }); resolve(); };
  script.onerror = () => reject(new Error('Impossible de charger les paiements')); document.head.appendChild(script);
 }).catch(error => { initializing = null; throw error; });
 return initializing;
}
export function subscriptionActive(sub: {status:string;current_period_end:string|null} | null, now=Date.now()) { if (!sub) return false; const future = sub.current_period_end === null || Date.parse(sub.current_period_end) > now; return ['active','trialing','past_due'].includes(sub.status) ? future : sub.status === 'canceled' && sub.current_period_end !== null && future; }
