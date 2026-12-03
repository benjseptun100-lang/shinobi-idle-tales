import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ account: vi.fn(), price: vi.fn(), portal: vi.fn(), open: vi.fn(), init: vi.fn(), rpc: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock('@/utils/payments.functions', () => ({ getVipAccount: mocks.account, resolveVipPrice: mocks.price, customerPortal: mocks.portal }));
vi.mock('@/lib/payments', async () => ({ ...(await vi.importActual('@/lib/payment-rules')), getPaymentEnvironment: () => 'sandbox', initializePayments: mocks.init }));
vi.mock('./game-account', () => ({ GameAccount: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: {
 getSession: async () => ({ data: { session: { user: { id: 'player-a' } } } }),
 onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
}, rpc: mocks.rpc } }));
import { VipPanel } from './vip-panel';
const empty = { subscription: null, balance: null, items: [], listings: [], canClaim: false, paid: false };
describe('VIP purchase controls', () => {
 beforeEach(() => {
  cleanup(); mocks.account.mockReset().mockResolvedValue(empty); mocks.price.mockReset().mockResolvedValue({ priceId: 'pri_vip', userId: 'player-a' });
  mocks.open.mockReset(); mocks.init.mockReset().mockResolvedValue(undefined);
  window.Paddle = { Environment: { set: vi.fn() }, Initialize: vi.fn(), Checkout: { open: mocks.open } };
 });
 it('attributes checkout to the authenticated account and includes a same-origin success URL', async () => {
  render(<VipPanel />);
  await waitFor(() => expect(screen.getByRole('button', { name: 'S’abonner au VIP' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: 'S’abonner au VIP' }));
  await waitFor(() => expect(mocks.open).toHaveBeenCalledTimes(1));
  expect(mocks.open.mock.calls[0]?.[0]).toMatchObject({ items: [{ priceId: 'pri_vip', quantity: 1 }], customData: { userId: 'player-a' }, settings: { successUrl: `${window.location.origin}/?checkout=success`, allowLogout: false } });
 });
 it('does not open checkout when the returned account differs from the current player', async () => {
  mocks.price.mockResolvedValue({ priceId: 'pri_vip', userId: 'player-b' });
  render(<VipPanel />); await waitFor(() => expect(screen.getByRole('button', { name: 'S’abonner au VIP' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: 'S’abonner au VIP' }));
  await waitFor(() => expect(mocks.price).toHaveBeenCalledTimes(1));
  expect(mocks.open).not.toHaveBeenCalled();
 });
 it('does not grant a monthly chest just because a browser checkout says completed', async () => {
  render(<VipPanel />); await waitFor(() => expect(screen.getByRole('button', { name: 'S’abonner au VIP' })).toBeEnabled());
  fireEvent(window, new CustomEvent('payment-event', { detail: 'checkout.completed' }));
  await waitFor(() => expect(mocks.account).toHaveBeenCalledTimes(2));
  expect(screen.getByRole('button', { name: 'Récupérer le coffre mensuel' })).toBeDisabled();
 });
});