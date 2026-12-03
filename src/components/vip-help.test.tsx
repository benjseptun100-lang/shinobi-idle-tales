import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { VipHelp } from './vip-help';

Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, value: () => {} });

const mocks = vi.hoisted(() => ({ ask: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => mocks.ask }));
vi.mock('@/utils/vip-help.functions', () => ({ askVipHelp: vi.fn() }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children, to, onClick }: { children: React.ReactNode; to: string; onClick: () => void }) => <a href={to} onClick={onClick}>{children}</a> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: {
  getSession: async () => ({ data: { session: { user: { id: 'player-a' } } } }),
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
} } }));

const draft = { subject: 'Coffre VIP', body: 'Mon coffre mensuel manque.' };
async function ask(question: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Question VIP' }), { target: { value: question } });
  fireEvent.click(screen.getByRole('button', { name: 'Envoyer la question' }));
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Question VIP' })).toBeEnabled());
}
async function openHelp() {
  render(<VipHelp />);
  fireEvent.click(screen.getByRole('button', { name: 'Aide VIP' }));
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Question VIP' })).toBeEnabled());
}

describe('VIP contact handoff', () => {
  beforeEach(() => { cleanup(); mocks.ask.mockReset(); });
  it('removes the previous contact draft when the player withdraws the request', async () => {
    mocks.ask.mockResolvedValueOnce({ text: 'Brouillon', draft, error: '' }).mockResolvedValueOnce({ text: 'Aucun envoi', draft: null, error: '' });
    await openHelp();
    await ask('Prépare une demande à l’équipe pour mon coffre manquant.');
    expect(screen.getByRole('textbox', { name: 'Demande de contact' })).toHaveValue(draft.body);
    await ask('Finalement, je ne veux plus contacter l’équipe. Ne transmets rien.');
    expect(screen.queryByRole('textbox', { name: 'Demande de contact' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ouvrir mon e-mail' })).toBeNull();
  });
  it('never makes a failed draft available for transmission', async () => {
    mocks.ask.mockResolvedValue({ text: 'Partiel', draft, error: 'Indisponible' });
    await openHelp();
    await ask('Prépare une demande à l’équipe.');
    expect(screen.queryByRole('link', { name: 'Ouvrir mon e-mail' })).toBeNull();
  });
  it('hands off player-reviewed edits only to the configured contact address', async () => {
    mocks.ask.mockResolvedValue({ text: 'Brouillon', draft, error: '' });
    await openHelp();
    await ask('Prépare une demande à l’équipe.');
    fireEvent.change(screen.getByRole('textbox', { name: 'Objet du contact' }), { target: { value: 'VIP TEST-203' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Demande de contact' }), { target: { value: 'Ma demande corrigée & relue.' } });
    expect(screen.getByRole('link', { name: 'Ouvrir mon e-mail' }).getAttribute('href')).toBe('mailto:benjseptun100@gmail.com?subject=VIP%20TEST-203&body=Ma%20demande%20corrig%C3%A9e%20%26%20relue.');
  });
});