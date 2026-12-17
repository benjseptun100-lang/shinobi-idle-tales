import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';

import type { SupabaseClient } from '@supabase/supabase-js';

// Optional chat transport: the server may not yet have this table.
// Keep the existing unavailable-state fallback and caller-bound client.
type ChatRow = { id: string; channel: string; user_id: string; codename: string; content: string; created_at: string };
type ChatTransport = { public: { Tables: { chat_messages: { Row: ChatRow; Insert: Pick<ChatRow, 'channel' | 'user_id' | 'codename' | 'content'>; Update: Partial<ChatRow>; Relationships: [] } }; Views: {}; Functions: {} } };
const chatClient = supabase as unknown as SupabaseClient<ChatTransport>;
type ChatMessage = { id: string; codename: string; content: string; created_at: string; mine: boolean };
export function ChatPanel({ channel, userId, codename, notify }: { channel: string; userId: string | null; codename: string; notify: (message: string) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [available, setAvailable] = useState(true);
  const log = useRef<HTMLDivElement | null>(null);
  async function load() {
    const { data, error } = await chatClient.from('chat_messages').select('id,user_id,codename,content,created_at').eq('channel', channel).order('created_at', { ascending: false }).limit(40);
    if (error) { setAvailable(false); return; }
    setAvailable(true);
    setMessages((data ?? []).map((m: { id: string; user_id: string; codename: string; content: string; created_at: string }) => ({ id: m.id, codename: m.codename, content: m.content, created_at: m.created_at, mine: m.user_id === userId })).reverse());
  }
  useEffect(() => { void load(); const timer = setInterval(() => void load(), 5000); return () => clearInterval(timer); }, [channel, userId]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages]);
  async function send() {
    const content = draft.trim();
    if (!userId) { notify('Connectez-vous pour participer à la discussion.'); return; }
    if (!content) return;
    setDraft('');
    const { error } = await chatClient.from('chat_messages').insert({ channel, user_id: userId, codename, content: content.slice(0, 240) });
    if (error) { notify('Message non envoyé pour le moment.'); return; }
    await load();
  }
  if (!available) return <div className="chat-panel"><p className="chat-empty">La discussion n’est pas encore activée sur ce serveur.</p></div>;
  return <div className="chat-panel">
    <div className="chat-log" ref={log}>
      {messages.length === 0 && <p className="chat-empty">Soyez le premier à écrire un message d’encouragement !</p>}
      {messages.map(m => <div key={m.id} className={`chat-msg ${m.mine ? 'mine' : ''}`}><strong>{m.codename}</strong><span>{m.content}</span></div>)}
    </div>
    <div className="chat-form">
      <Input value={draft} maxLength={240} placeholder={userId ? 'Votre message…' : 'Connectez-vous pour discuter'} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') void send(); }} />
      <Button variant="secondary" disabled={!userId} onClick={() => void send()} aria-label="Envoyer"><Send /></Button>
    </div>
  </div>;
}
