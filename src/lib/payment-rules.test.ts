import { describe, expect, it } from 'vitest';
import { safeReturnPath, subscriptionActive, vipPriceSchema } from './payment-rules';

const price = { id: 'pri_test', status: 'active', import_meta: { external_id: 'shinobi_vip_monthly' }, billing_cycle: { interval: 'month', frequency: 1 }, unit_price: { amount: '699', currency_code: 'EUR' }, quantity: { minimum: 1, maximum: 1 } };
describe('VIP offer and access rules', () => {
 it('accepts exactly the €6.99 monthly VIP price', () => {
  expect(vipPriceSchema.safeParse(price).success).toBe(true);
  expect(vipPriceSchema.safeParse({ ...price, unit_price: { amount: '799', currency_code: 'EUR' } }).success).toBe(false);
 });
 it('rejects a different currency and annual billing', () => {
  expect(vipPriceSchema.safeParse({ ...price, unit_price: { amount: '699', currency_code: 'USD' } }).success).toBe(false);
  expect(vipPriceSchema.safeParse({ ...price, billing_cycle: { interval: 'year', frequency: 1 } }).success).toBe(false);
 });
 it('keeps canceled access only through the paid period end', () => {
  const now = Date.parse('2026-12-03T09:00:00Z');
  expect(subscriptionActive({ status: 'canceled', current_period_end: '2026-12-04T09:00:00Z' }, now)).toBe(true);
  expect(subscriptionActive({ status: 'canceled', current_period_end: '2026-12-03T09:00:00Z' }, now)).toBe(false);
 });
 it('does not invent indefinite access when a billing date is missing', () => {
  expect(subscriptionActive({ status: 'active', current_period_end: null })).toBe(false);
 });
 it('keeps past-due access until the existing period ends but denies paused access', () => {
  const now = Date.parse('2026-12-03T09:00:00Z');
  expect(subscriptionActive({ status: 'past_due', current_period_end: '2026-12-04T09:00:00Z' }, now)).toBe(true);
  expect(subscriptionActive({ status: 'paused', current_period_end: '2026-12-04T09:00:00Z' }, now)).toBe(false);
 });
 it('restricts account return links to this site', () => {
  expect(safeReturnPath('/.lovable/oauth/consent?request=1')).toBe('/.lovable/oauth/consent?request=1');
  expect(safeReturnPath('//attacker.example')).toBe('/');
  expect(safeReturnPath('https://attacker.example')).toBe('/');
  expect(safeReturnPath('/\\attacker.example')).toBe('/');
 });
});