import naruto from '@/assets/pixel-portrait-naruto.asset.json';
import sasuke from '@/assets/pixel-portrait-sasuke.asset.json';
import sakura from '@/assets/pixel-portrait-sakura.asset.json';
import kakashi from '@/assets/pixel-portrait-kakashi.asset.json';
import hinata from '@/assets/pixel-portrait-hinata.asset.json';
import gaara from '@/assets/pixel-portrait-gaara.asset.json';
import itachi from '@/assets/pixel-portrait-itachi.asset.json';
import lee from '@/assets/pixel-portrait-lee.asset.json';
import { Flame, Mountain, Swords, Wind, Zap } from 'lucide-react';
import type { Ninja } from '@/lib/game';

export const ninjaPortraits = [naruto.url, sasuke.url, sakura.url, kakashi.url, hinata.url, gaara.url, itachi.url, lee.url];
export function NinjaPortrait({ ninja, className = '' }: { ninja: Ninja; className?: string }) {
  const Element = ninja.element === 'Vent' ? Wind : ninja.element === 'Terre' ? Mountain : ninja.element === 'Feu' ? Flame : ninja.element === 'Taijutsu' ? Swords : Zap;
  return <div className={`portrait individual-portrait ${className}`}>
    <img src={ninjaPortraits[ninja.portrait] ?? naruto.url} alt={ninja.name} loading="lazy" width={1024} height={1024} />
    <span className={`rarity ${ninja.rarity === 'SR' ? 'sr' : ''}`}>{ninja.rarity}</span>
    <Element className="element-icon" aria-label={ninja.element} />
  </div>;
}