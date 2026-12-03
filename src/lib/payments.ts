export const getPaymentEnvironment = (): 'sandbox' | 'live' => import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']?.startsWith('test_') ? 'sandbox' : 'live';
type PaddleClient = { Environment: { set: (env:string)=>void }; Initialize:(options:{token:string; eventCallback?: (event: { name: string }) => void})=>void; Checkout:{open:(options:{items:{priceId:string;quantity:number}[];customData:{userId:string};customer?:{email:string};settings:{displayMode:'overlay';successUrl:string;allowLogout:boolean;variant:'one-page'}})=>void} };
declare global { interface Window { Paddle?: PaddleClient } }
let initializing: Promise<void> | null = null;
export async function initializePayments() {
 if (initializing) return initializing;
 initializing = new Promise<void>((resolve,reject) => {
  const token = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  if (!token) { reject(new Error('Paiements indisponibles')); return; }
  const script = document.createElement('script'); script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  script.onload = () => { if (!window.Paddle) { reject(new Error('Paiements indisponibles')); return; } window.Paddle.Environment.set(getPaymentEnvironment() === 'sandbox' ? 'sandbox' : 'production'); window.Paddle.Initialize({ token, eventCallback: event => { window.dispatchEvent(new CustomEvent('payment-event', { detail: event.name })); } }); resolve(); };
  script.onerror = () => reject(new Error('Impossible de charger les paiements')); document.head.appendChild(script);
 }).catch(error => { initializing = null; throw error; });
 return initializing;
}
export { subscriptionActive } from './payment-rules';
