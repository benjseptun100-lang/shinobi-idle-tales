import { useEffect, useState } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { isAdmin, listRefusedSaves, type RefusedSave } from '@/utils/admin.functions';
import { DatabaseMonitoring } from '@/components/database-monitoring';

export function AdminPanel({ userId }: { userId: string | null }) {
  const checkAdmin = useServerFn(isAdmin); const load = useServerFn(listRefusedSaves);
  const [admin, setAdmin] = useState(false); const [rows, setRows] = useState<RefusedSave[] | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useEffect(() => { let active = true; setAdmin(false); setRows(null); if (!userId) return; void checkAdmin().then(value => { if (active) setAdmin(value); }).catch(() => { if (active) setAdmin(false); }); return () => { active = false; }; }, [userId]);
  async function refresh() { setBusy(true); setError(''); try { setRows(await load()); } catch { setError('Impossible de charger les sauvegardes refusées.'); } finally { setBusy(false); } }
  useEffect(() => { if (admin) void refresh(); }, [admin]);
  if (!admin) return null;
  return <section className="admin-panel"><div className="section-heading"><h2><ShieldAlert size={16} /> Administration · Sauvegardes refusées</h2><Button size="sm" variant="secondary" onClick={() => void refresh()} disabled={busy}><RefreshCw />{busy ? 'Analyse…' : 'Actualiser'}</Button></div>
    {error && <p className="text-destructive text-sm">{error}</p>}
    {rows?.length === 0 && <p className="text-muted-foreground text-sm">Aucune sauvegarde refusée pour l’instant.</p>}
    <div className="admin-list">{rows?.map(r => <article key={r.id} className="admin-item"><div><span className="eyebrow">{new Date(r.created_at).toLocaleString('fr-FR')} · Joueur {r.user_id.slice(0, 8)}</span><p>{r.ai_summary ?? 'Résumé en cours…'}</p></div><code>{r.reason}</code></article>)}</div><DatabaseMonitoring key={userId} /></section>;
}
