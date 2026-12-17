import { forwardRef, type ComponentPropsWithoutRef } from 'react';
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
const legendaryKanji = ['篝', '壌', '蛟', '閃', '仙', '癒', '蛇', '瞬'];
export interface NinjaPortraitProps extends ComponentPropsWithoutRef<'div'> { ninja: Ninja }
export const NinjaPortrait = forwardRef<HTMLDivElement, NinjaPortraitProps>(function NinjaPortrait({ ninja, className = '', ...props }, ref) {
  const Element = ninja.element === 'Vent' ? Wind : ninja.element === 'Terre' ? Mountain : ninja.element === 'Feu' ? Flame : ninja.element === 'Taijutsu' ? Swords : Zap;
  const kanji = legendaryKanji[ninja.portrait - ninjaPortraits.length] ?? null;
  return <div {...props} ref={ref} className={`portrait individual-portrait ${className}`}>
    {kanji ? <span className="portrait-illustration" data-element={ninja.element} role="img" aria-label={`Portrait de ${ninja.name}`}>
      <svg viewBox="0 0 160 200" aria-hidden="true" focusable="false">
        <path className="portrait-aura" d="M80 10 145 47v72l-65 71-65-71V47z" />
        <path className="portrait-cloak" d="M24 190c4-37 18-56 38-65h36c20 9 34 28 38 65z" />
        <path className="portrait-collar" d="m55 126 25 22 25-22 12 64H43z" />
        <path className="portrait-face" d="M54 63c0-22 12-36 26-36s26 14 26 36v26c0 20-13 34-26 34S54 109 54 89z" />
        <path className="portrait-mask" d="M51 79h58v25c-8 12-17 17-29 17s-21-5-29-17z" />
        <path className="portrait-headband" d="M49 57h62v13H49z" />
        <path className="portrait-plaque" d="M72 57h16v13H72z" />
        <path className="portrait-eye" d="M62 76h11v4H62zm25 0h11v4H87z" />
        <path className="portrait-hair" d="m51 60-7-28 23 14 7-34 12 31 22-18-5 34z" />
        <text x="80" y="179" textAnchor="middle">{kanji}</text>
      </svg>
    </span> : <img src={ninjaPortraits[ninja.portrait] ?? naruto} alt={ninja.name} loading="lazy" decoding="async" fetchPriority={ninja.id <= 4 ? 'high' : 'auto'} width={768} height={1024} />}
    <span className={`rarity ${ninja.rarity === 'SR' ? 'sr' : ''}`}>{ninja.rarity}</span>
    <Element className="element-icon" aria-label={ninja.element} />
  </div>;
});