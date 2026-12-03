import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createGameState } from '@/lib/game';
import { initialActionResult } from '@/lib/game-actions';
const cloud=vi.hoisted(()=>({invoke:vi.fn(),subscribe:vi.fn(),session:vi.fn()}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock('@/utils/game.functions',()=>({gameAction:cloud.invoke}));
vi.mock('@/lib/payments',()=>({getPaymentEnvironment:()=> 'sandbox'}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{getSession:cloud.session,onAuthStateChange:cloud.subscribe}}}));
import { useGameProgress } from './use-game-progress';
describe('Server-owned connected progress and device-only guests',()=>{
 beforeEach(()=>{
  localStorage.clear();cloud.invoke.mockReset().mockResolvedValue(initialActionResult(Date.now()));
  cloud.session.mockReset().mockResolvedValue({data:{session:{user:{id:'player'}}}});
  cloud.subscribe.mockReset().mockReturnValue({data:{subscription:{unsubscribe:vi.fn()}}});
 });
 it('never imports a fabricated local or guest balance to a connected account',async()=>{
  const forged={version:1,savedAt:Date.now(),state:{...createGameState(),gold:200000}};
  localStorage.setItem('shinobi-progress-v1:guest',JSON.stringify(forged));localStorage.setItem('shinobi-progress-v1:player',JSON.stringify(forged));
  const hook=renderHook(()=>useGameProgress());await waitFor(()=>expect(hook.result.current.ready).toBe(true));
  expect(hook.result.current.state.gold).toBe(12480);
  expect(cloud.invoke.mock.calls[0]?.[0].data.action).toEqual({type:'sync'});
  expect(cloud.invoke.mock.calls[0]?.[0].data).not.toHaveProperty('state');hook.unmount();
 });
 it('sends an action, not a chosen resulting balance',async()=>{
  const hook=renderHook(()=>useGameProgress());await waitFor(()=>expect(hook.result.current.ready).toBe(true));
  await act(()=>hook.result.current.act({type:'summon',pool:'leaf'}));
  expect(cloud.invoke.mock.calls[1]?.[0].data.action).toEqual({type:'summon',pool:'leaf'});hook.unmount();
 });
 it('retries an uncertain response with the same request identifier',async()=>{
  const hook=renderHook(()=>useGameProgress());await waitFor(()=>expect(hook.result.current.ready).toBe(true));
  cloud.invoke.mockRejectedValueOnce(new Error('offline'));await act(()=>hook.result.current.act({type:'attack'}));
  expect(cloud.invoke.mock.calls[1]?.[0].data.requestId).toBe(cloud.invoke.mock.calls[2]?.[0].data.requestId);hook.unmount();
 });
 it('does not grant local connected rewards when Cloud is unavailable',async()=>{
  const hook=renderHook(()=>useGameProgress());await waitFor(()=>expect(hook.result.current.ready).toBe(true));
  cloud.invoke.mockRejectedValue(new Error('offline'));await act(()=>hook.result.current.act({type:'loot'}));
  expect(hook.result.current.state.gold).toBe(12480);expect(localStorage.getItem('shinobi-progress-v1:player')).toBeNull();hook.unmount();
 });
 it('keeps guest actions on the device without calling the server',async()=>{
  cloud.session.mockResolvedValue({data:{session:null}});const hook=renderHook(()=>useGameProgress());
  await waitFor(()=>expect(hook.result.current.ready).toBe(true));await act(()=>hook.result.current.act({type:'summon',pool:'leaf'}));
  expect(hook.result.current.state.gems).toBe(700);expect(cloud.invoke).not.toHaveBeenCalled();
  expect(JSON.parse(localStorage.getItem('shinobi-progress-v1:guest')??'{}').state.gems).toBe(700);hook.unmount();
 });
 it('clears the previous account before a failed account restoration',async()=>{
  cloud.invoke.mockResolvedValue({...initialActionResult(Date.now()),state:{...createGameState(),profile:{...createGameState().profile,codename:'Private A'}}});
  const hook=renderHook(()=>useGameProgress());await waitFor(()=>expect(hook.result.current.state.profile.codename).toBe('Private A'));
  cloud.invoke.mockRejectedValue(new Error('offline'));const listener=cloud.subscribe.mock.calls[0]?.[0];
  await act(async()=>listener('SIGNED_IN',{user:{id:'other-player'}}));
  await waitFor(()=>expect(hook.result.current.userId).toBe('other-player'));expect(hook.result.current.state.profile.codename).toBe('Shinobi');
  expect(hook.result.current.ready).toBe(false);hook.unmount();
 });
});
