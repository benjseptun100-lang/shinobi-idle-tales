import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import ReactMarkdown from 'react-markdown';
import { MessageCircleQuestion, Send, LoaderCircle, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { askVipHelp } from '@/utils/vip-help.functions';
import { contactHref, type ContactDraft, type VipMessage } from '@/lib/vip-help';

export function VipHelp() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [messages, setMessages] = useState<VipMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<ContactDraft | null>(null);
  const account = useRef<string | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askVipHelp);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { account.current = data.session?.user.id ?? null; setSignedIn(Boolean(data.session)); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextAccount = session?.user.id ?? null;
      if (nextAccount !== account.current) { setMessages([]); setDraft(null); setError(''); setQuestion(''); }
      account.current = nextAccount;
      setSignedIn(Boolean(session));
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { scroll.current?.scrollTo({ top: scroll.current.scrollHeight }); }, [messages, busy, draft]);
  async function submit() {
    if (!question.trim() || busy) return;
    const history: VipMessage[] = [...messages, { role: 'user', content: question.trim() }];
    const owner = account.current;
    setBusy(true); setError(''); setDraft(null); setMessages(history); setQuestion('');
    try {
      const result = await ask({ data: { messages: history } });
      if (account.current !== owner) return;
      const nextDraft = result.error ? null : result.draft;
      if (result.text) setMessages([...history, { role: 'assistant', content: nextDraft ? `${result.text}\n\n**Objet :** ${nextDraft.subject}\n\n${nextDraft.body}` : result.text }]);
      setDraft(nextDraft);
      if (result.error) { setError(result.error); setQuestion(history.at(-1)?.content ?? ''); }
    } catch { if (account.current === owner) { setError('Impossible de répondre. Vérifiez votre connexion au compte.'); setQuestion(history.at(-1)?.content ?? ''); } }
    finally { setBusy(false); }
  }
  const href = draft ? contactHref(draft) : null;
  return <>
    <Button variant="secondary" size="icon" className="fixed right-3 bottom-24 z-40 shadow-lg md:bottom-6 md:right-6" aria-label="Aide VIP" title="Aide VIP" onClick={() => setOpen(true)}><MessageCircleQuestion /></Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-lg flex-col gap-3 p-4">
      <DialogHeader><DialogTitle>Aide VIP</DialogTitle><DialogDescription>Shinobi · Help4us</DialogDescription></DialogHeader>
      <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-primary" aria-label="Sources de l’aide"><Link to="/pricing" onClick={() => setOpen(false)}>Tarifs</Link><Link to="/terms" onClick={() => setOpen(false)}>Conditions</Link><Link to="/refund" onClick={() => setOpen(false)}>Remboursement</Link><Link to="/privacy" onClick={() => setOpen(false)}>Confidentialité</Link></nav>
      <div ref={scroll} className="min-h-32 flex-1 space-y-4 overflow-y-auto" role="log" aria-label="Conversation VIP" aria-live="polite">
        {!signedIn ? <p className="text-sm text-muted-foreground">Connectez-vous à votre compte dans le jeu pour poser une question. Les tarifs et conditions restent accessibles ci-dessus.</p> : !messages.length ? <p className="text-sm text-muted-foreground">Bonjour ! Quelle est votre question sur le VIP ?</p> : null}
        {messages.map((message, index) => <div key={index} className={`break-words text-sm ${message.role === 'user' ? 'border-l-2 border-primary pl-3' : 'space-y-2 text-foreground'}`}><strong className="mb-1 block text-xs text-muted-foreground">{message.role === 'user' ? 'Vous' : 'Aide VIP · IA'}</strong><ReactMarkdown components={{ a: ({ children, href: link }) => <a className="text-primary underline" href={link} onClick={() => { if (link?.startsWith('/')) setOpen(false); }}>{children}</a> }}>{message.content}</ReactMarkdown></div>)}
        {busy && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 motion-safe:animate-spin" />Réponse en cours…</p>}
        {draft && <section className="space-y-2 border-t border-border pt-3"><h3 className="text-sm font-semibold">Demande de contact · Brouillon</h3><Input aria-label="Objet du contact" value={draft.subject} maxLength={150} onChange={e => setDraft({ ...draft, subject: e.target.value })} /><Textarea aria-label="Demande de contact" value={draft.body} maxLength={6000} onChange={e => setDraft({ ...draft, body: e.target.value })} />{href ? <Button asChild variant="secondary"><a href={href}><Mail />Ouvrir mon e-mail</a></Button> : <p className="text-xs text-muted-foreground">L’adresse de l’équipe n’est pas encore renseignée. Votre demande n’a pas été envoyée. Pour une commande, contactez <a href="https://paddle.net" className="text-primary underline">Paddle</a>.</p>}</section>}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <form className="flex items-end gap-2 border-t border-border pt-3" onSubmit={e => { e.preventDefault(); void submit(); }}><Textarea aria-label="Question VIP" placeholder="Votre question…" value={question} maxLength={6000} disabled={!signedIn || busy} onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void submit(); } }} /><Button type="submit" size="icon" aria-label="Envoyer la question" disabled={!signedIn || busy || !question.trim()}><Send /></Button></form>
    </DialogContent></Dialog>
  </>;
}