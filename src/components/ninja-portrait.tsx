import naruto from '@/assets/portrait-naruto.jpg';
import sasuke from '@/assets/portrait-sasuke.jpg';
import sakura from '@/assets/portrait-sakura.jpg';
import kakashi from '@/assets/portrait-kakashi.jpg';
import hinata from '@/assets/portrait-hinata.jpg';
import gaara from '@/assets/portrait-gaara.jpg';
import itachi from '@/assets/portrait-itachi.jpg';
import lee from '@/assets/portrait-lee.jpg';
import { Flame, Mountain, Swords, Wind, Zap } from 'lucide-react';
import type { Ninja } from '@/lib/game';

export const ninjaPortraits = [naruto, sasuke, sakura, kakashi, hinata, gaara, itachi, lee];
const legendaryKanji = ['篝', '壌', '蛟', '閃'];
export function NinjaPortrait({ ninja, className = '' }: { ninja: Ninja; className?: string }) {
  const Element = ninja.element === 'Vent' ? Wind : ninja.element === 'Terre' ? Mountain : ninja.element === 'Feu' ? Flame : ninja.element === 'Taijutsu' ? Swords : Zap;
  const kanji = legendaryKanji[ninja.portrait - ninjaPortraits.length] ?? null;
  return <div className={`portrait individual-portrait ${className}`}>
    {kanji ? <span className="portrait-kanji" role="img" aria-label={`Portrait de ${ninja.name}`}>{kanji}</span> : <img src={ninjaPortraits[ninja.portrait] ?? naruto} alt={ninja.name} loading="lazy" decoding="async" width={1024} height={1024} />}
    <span className={`rarity ${ninja.rarity === 'SR' ? 'sr' : ''}`}>{ninja.rarity}</span>
    <Element className="element-icon" aria-label={ninja.element} />
  </div>;
}