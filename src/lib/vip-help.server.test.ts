import { beforeEach, describe, expect, it, vi } from 'vitest';

const gateway = vi.hoisted(() => ({ stream: vi.fn() }));
vi.mock('@lovable.dev/ai-gateway', () => ({ streamResponse: gateway.stream, GatewayError: class extends Error {} }));
import { answerVipQuestion } from './vip-help.server';

describe('VIP help server', () => {
  beforeEach(() => gateway.stream.mockReset());
  it('forwards only player-authored conversation turns to AI Gateway', async () => {
    gateway.stream.mockResolvedValue((async function* () { yield { type: 'response.output_text.delta', delta: 'Réponse' }; yield { type: 'response.completed' }; })());
    const messages = [{ role: 'user' as const, content: 'VIP ?' }, { role: 'assistant' as const, content: 'Mensuel' }, { role: 'user' as const, content: 'Et la résiliation ?' }];
    await answerVipQuestion('player-a', messages);
    expect(gateway.stream.mock.calls[0]?.[0].input).toEqual([
      { role: 'user', content: 'VIP ?' },
      { role: 'user', content: 'Et la résiliation ?' },
    ]);
    expect(gateway.stream.mock.calls[0]?.[0].model).toBe('openai/gpt-6.1-sol');
  });
  it('executes the contact preparation tool without sending an email', async () => {
    const draft = { subject: 'VIP', body: 'Mon coffre manque' };
    gateway.stream.mockResolvedValue((async function* () { yield { type: 'response.output_item.done', item: { type: 'function_call', name: 'prepare_contact_request', arguments: JSON.stringify(draft) } }; yield { type: 'response.completed' }; })());
    const result = await answerVipQuestion('player-a', [{ role: 'user', content: 'Je souhaite contacter l’équipe.' }]);
    expect(result.draft).toEqual(draft);
    expect(gateway.stream).toHaveBeenCalledTimes(1);
  });
  it('preserves partial output and does not replay a failed stream', async () => {
    gateway.stream.mockResolvedValue((async function* () { yield { type: 'response.output_text.delta', delta: 'Partiel' }; throw new Error('connection lost'); })());
    const result = await answerVipQuestion('player-a', [{ role: 'user', content: 'VIP ?' }]);
    expect(result.text).toBe('Partiel');
    expect(result.error).not.toBe('');
    expect(gateway.stream).toHaveBeenCalledTimes(1);
  });
  it('does not hand off a draft when generation fails after the tool call', async () => {
    gateway.stream.mockResolvedValue((async function* () {
      yield { type: 'response.output_item.done', item: { type: 'function_call', name: 'prepare_contact_request', arguments: JSON.stringify({ subject: 'VIP', body: 'Mon coffre manque' }) } };
      throw new Error('connection lost');
    })());
    const result = await answerVipQuestion('player-a', [{ role: 'user', content: 'Prépare une demande de contact.' }]);
    expect(result.draft).toBeNull();
    expect(result.error).not.toBe('');
    expect(gateway.stream).toHaveBeenCalledTimes(1);
  });
  it.each(['response.incomplete', 'truncated'])('rejects an unfinished generation (%s) without replay', async type => {
    gateway.stream.mockResolvedValue((async function* () {
      yield { type: 'response.output_text.delta', delta: 'Partiel' };
      if (type !== 'truncated') yield { type };
    })());
    const result = await answerVipQuestion('player-a', [{ role: 'user', content: 'VIP ?' }]);
    expect(result.text).toBe('Partiel');
    expect(result.draft).toBeNull();
    expect(result.error).not.toBe('');
    expect(gateway.stream).toHaveBeenCalledTimes(1);
  });
});