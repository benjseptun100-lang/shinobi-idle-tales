import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Gem, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PITY_THRESHOLD, ninjaCatalog, summonPools, type SummonPoolId } from '@/lib/game';
import { NinjaPortrait, ninjaPortraits } from './ninja-portrait';

export interface SummonShrinesProps extends ComponentPropsWithoutRef<'div'> { gems: number; pity?: number; onSummon: (pool: SummonPoolId) => void }
export const SummonShrines = forwardRef<HTMLDivElement, SummonShrinesProps>(function SummonShrines({ gems, pity = 0, onSummon, className = '', ...props }, ref) {
  return <div {...props} ref={ref} className={`summon-shrines ${className}`}>{summonPools.map(pool => <section className={`summon-shrine shrine-${pool.id}`} key={pool.id}>
    {pool.id === 'legends' ? <div className="shrine-art"><NinjaPortrait className="h-full" ninja={ninjaCatalog.find(n => n.portrait === pool.featured)!} /></div> : <img className="shrine-art" src={ninjaPortraits[pool.featured]} alt={ninjaCatalog.find(n => n.portrait === pool.featured)?.name} loading="lazy" decoding="async" />}
    <div className="shrine-content"><span className="eyebrow">Parchemin · {pool.portraits.length} shinobis</span><h2>{pool.name}</h2><p>{pool.subtitle}</p>
      <div className="summon-candidates">{pool.portraits.map(id => id >= ninjaPortraits.length ? <NinjaPortrait className="w-12 shrink-0" key={id} ninja={ninjaCatalog.find(n => n.portrait === id)!} /> : <img key={id} src={ninjaPortraits[id]} alt={ninjaCatalog.find(n => n.portrait === id)?.name} title={ninjaCatalog.find(n => n.portrait === id)?.name} loading="lazy" decoding="async" />)}</div>
      <Button disabled={gems < 150} onClick={() => onSummon(pool.id)}><Sparkles />Invoquer · 150 <Gem /></Button>
      <small>Pitié : {pity}/{PITY_THRESHOLD}</small>
      <small>Chances égales : {(100 / pool.portraits.length).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} % par ninja</small>
    </div>
  </section>)}</div>;
});
