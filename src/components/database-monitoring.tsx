import { useCallback, useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Database, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { listDatabaseActivity } from '@/utils/admin.functions';
import { activityInterval, type ActivitySample } from '@/lib/database-monitoring';

const number = (value: number, digits = 0) => value.toLocaleString('fr-FR', { maximumFractionDigits: digits });
const date = (value: string) => new Date(value).toLocaleString('fr-FR', { timeZone: 'UTC', dateStyle: 'short', timeStyle: 'short' });

export function DatabaseMonitoring() {
  const load = useServerFn(listDatabaseActivity);
  const [samples, setSamples] = useState<ActivitySample[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(false);
  const refresh = useCallback(async () => {
    setBusy(true); setError('');
    try { const result = await load(); if (mounted.current) setSamples(result); }
    catch { if (mounted.current) setError('Impossible de charger les relevés.'); }
    finally { if (mounted.current) setBusy(false); }
  }, [load]);
  useEffect(() => { mounted.current = true; void refresh(); return () => { mounted.current = false; }; }, [refresh]);
  const latest = samples[0];
  const interval = latest ? activityInterval(samples[1], latest) : null;
  return <section className="mt-8 min-w-0" aria-label="Suivi de la base">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2 className="flex items-center gap-2"><Database size={18} /> Suivi de la base</h2>
      <Button size="sm" variant="secondary" disabled={busy} onClick={() => void refresh()}><RefreshCw size={16} />{busy ? 'Chargement…' : 'Actualiser les relevés'}</Button>
    </div>
    {error && <p className="text-destructive text-sm" role="alert">{error}</p>}
    {!busy && !error && !latest && <p className="text-muted-foreground text-sm">Premier relevé en attente.</p>}
    {latest && <>
      <p className="text-muted-foreground text-sm mb-4">Dernier relevé : {date(latest.captured_at)} UTC · Collecte quotidienne à 02:00 UTC · Base commune au test et au jeu publié.</p>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4 border-y border-border py-4">
        <div><dt className="text-muted-foreground text-xs">Opérations de sauvegarde / h</dt><dd className="text-xl font-semibold">{interval ? number(interval.writesPerHour, 1) : '—'}</dd></div>
        <div><dt className="text-muted-foreground text-xs">Refus enregistrés sur l’intervalle</dt><dd className="text-xl font-semibold">{interval ? number(interval.refusals) : '—'}</dd></div>
        <div><dt className="text-muted-foreground text-xs">Taille de la base</dt><dd className="text-xl font-semibold">{number(latest.database_bytes / 1_048_576, 2)} Mo</dd></div>
        <div><dt className="text-muted-foreground text-xs">Connexions au relevé</dt><dd className="text-xl font-semibold">{number(latest.connections)}</dd></div>
      </dl>
      {!interval && <p className="text-muted-foreground text-sm mt-3">Comparaison en attente de deux relevés compatibles ; aucune économie calculée après une remise à zéro.</p>}
      <div className="overflow-x-auto mt-4">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <caption className="text-left text-muted-foreground mb-2">31 derniers relevés · heures réellement écoulées</caption>
          <thead className="border-b border-border"><tr>{['Date UTC', 'Durée (h)', 'Opérations', 'Par heure', 'Refus', 'Transactions', 'Cache (%)'].map(label => <th key={label} className="py-2 pr-5 font-medium">{label}</th>)}</tr></thead>
          <tbody>{samples.map((sample, index) => {
            const delta = activityInterval(samples[index + 1], sample);
            return <tr key={sample.sample_day} className="border-b border-border">
              <td className="py-3 pr-5">{date(sample.captured_at)}</td>
              <td className="pr-5">{delta ? number(delta.hours, 1) : '—'}</td>
              <td className="pr-5">{delta ? number(delta.writes) : '—'}</td>
              <td className="pr-5">{delta ? number(delta.writesPerHour, 1) : '—'}</td>
              <td className="pr-5">{delta ? number(delta.refusals) : '—'}</td>
              <td className="pr-5">{delta ? number(delta.transactions) : '—'}</td>
              <td className="pr-5">{delta?.cacheHitRate != null ? number(delta.cacheHitRate * 100, 1) : '—'}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <p className="text-muted-foreground text-xs mt-4">Statistiques indicatives : les opérations peuvent inclure des essais annulés ; elles ne comptent pas uniquement les sauvegardes acceptées. Les transactions incluent toute l’activité de la base. Les remises à zéro partielles peuvent limiter les comparaisons.</p>
      <p className="text-muted-foreground text-xs mt-2">Économies en crédits : non mesurées ici. Comparez les heures-instance et crédits de deux périodes complètes dans Paramètres → Plans et usage des crédits, à activité de jeu comparable. La taille ci-dessus n’est pas le stockage alloué facturé.</p>
    </>}
  </section>;
}