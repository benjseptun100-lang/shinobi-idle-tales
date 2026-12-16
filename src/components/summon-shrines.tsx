import { Gem, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PITY_THRESHOLD, ninjaCatalog, summonPools, type SummonPoolId } from '@/lib/game';
import { ninjaPortraits } from './ninja-portrait';

export function SummonShrines({ gems, pity = 0, onSummon }: { gems: number; pity?: number; onSummon: (pool: SummonPoolId) => void }) {
  return <div className="summon-shrines">{summonPools.map(pool => <section className={`summon-shrine shrine-${pool.id}`} key={pool.id}>
    <img className="shrine-art" src={ninjaPortraits[pool.featured]} alt={ninjaCatalog.find(n => n.portrait === pool.featured)?.name} loading="lazy" decoding="async" />
    <div className="shrine-content"><span className="eyebrow">Parchemin · {pool.portraits.length} shinobis</span><h2>{pool.name}</h2><p>{pool.subtitle}</p>
      <div className="summon-candidates">{pool.portraits.map(id => <img key={id} src={ninjaPortraits[id]} alt={ninjaCatalog.find(n => n.portrait === id)?.name} title={ninjaCatalog.find(n => n.portrait === id)?.name} loading="lazy" decoding="async" />)}</div>
      <Button disabled={gems < 150} onClick={() => onSummon(pool.id)}><Sparkles />Invoquer · 150 <Gem /></Button>
      <small>Pitié : {pity}/{PITY_THRESHOLD}</small>
      <small>Chances égales : {(100 / pool.portraits.length).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} % par ninja</small>
    </div>
  </section>)}</div>;
}