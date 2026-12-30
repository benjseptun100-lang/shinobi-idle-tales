import { memo } from 'react';
import naruto from '@/src/assets/portrait-naruto.jpg';
import sasuke from '@/src/assets/portrait-sasuke.jpg';
import sakura from '@/src/assets/portrait-sakura.jpg';
import kakashi from '@/src/assets/portrait-kakashi.jpg';
import hinata from '@/src/assets/portrait-hinata.jpg';
import gaara from '@/src/assets/portrait-gaara.jpg';
import itachi from '@/src/assets/portrait-itachi.jpg';
import lee from '@/src/assets/portrait-lee.jpg';
import kagaribi from '@/src/assets/images/portrait_kagaribi_1798248699767.jpg';
import iyori from '@/src/assets/images/portrait_iyori_1798248702192.jpg';
import jafu from '@/src/assets/images/portrait_jafu_1798248702167.jpg';
import shiden from '@/src/assets/images/portrait_shiden_1798248702832.jpg';
import { Flame, Mountain, Swords, Wind, Zap } from 'lucide-react';
import type { Ninja } from '@/src/lib/game';

export const ninjaPortraits = [
  naruto,
  sasuke,
  sakura,
  kakashi,
  hinata,
  gaara,
  itachi,
  lee,
  kagaribi,
  iyori,
  jafu,
  shiden,
];

function NinjaPortraitInner({ ninja, className = '' }: { ninja: Ninja; className?: string }) {
  const Element =
    ninja.element === 'Vent'
      ? Wind
      : ninja.element === 'Terre'
        ? Mountain
        : ninja.element === 'Feu'
          ? Flame
          : ninja.element === 'Taijutsu'
            ? Swords
            : Zap;

  return (
    <div className={`portrait individual-portrait ${className}`}>
      <img
        src={ninjaPortraits[ninja.portrait] ?? naruto}
        alt={ninja.name}
        loading="eager"
        decoding="sync"
        draggable={false}
        width={768}
        height={1024}
      />
      <span className={`rarity ${ninja.rarity === 'SR' ? 'sr' : ninja.rarity === 'UR' ? 'ur' : ''}`}>
        {ninja.rarity}
      </span>
      <Element className="element-icon" aria-label={ninja.element} />
    </div>
  );
}

export const NinjaPortrait = memo(
  NinjaPortraitInner,
  (prev, next) =>
    prev.className === next.className &&
    prev.ninja.id === next.ninja.id &&
    prev.ninja.portrait === next.ninja.portrait &&
    prev.ninja.rarity === next.ninja.rarity &&
    prev.ninja.element === next.ninja.element &&
    prev.ninja.name === next.ninja.name
);