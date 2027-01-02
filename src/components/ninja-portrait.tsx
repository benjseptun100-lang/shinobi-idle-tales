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
import jiraiyaAsset from "@/src/assets/images/ninja_jiraiya_1798918895585.jpg.asset.json";
const jiraiya = jiraiyaAsset.url;
import tsunadeAsset from "@/src/assets/images/ninja_tsunade_1798918896776.jpg.asset.json";
const tsunade = tsunadeAsset.url;
import minatoAsset from "@/src/assets/images/ninja_minato_1798918897353.jpg.asset.json";
const minato = minatoAsset.url;
import madaraAsset from "@/src/assets/images/ninja_madara_1798918912050.jpg.asset.json";
const madara = madaraAsset.url;
import hashiramaAsset from "@/src/assets/images/ninja_hashirama_1798919366339.jpg.asset.json";
const hashirama = hashiramaAsset.url;
import obitoAsset from "@/src/assets/images/ninja_obito_1798919366682.jpg.asset.json";
const obito = obitoAsset.url;
import painAsset from "@/src/assets/images/ninja_pain_1798922029698.jpg.asset.json";
const pain = painAsset.url;
import orochimaruAsset from "@/src/assets/images/ninja_orochimaru_1798922031562.jpg.asset.json";
const orochimaru = orochimaruAsset.url;
import shikamaruAsset from "@/src/assets/images/ninja_shikamaru_1798922031905.jpg.asset.json";
const shikamaru = shikamaruAsset.url;
import guyAsset from "@/src/assets/images/ninja_guy_1798922454980.jpg.asset.json";
const guy = guyAsset.url;
import kisameAsset from "@/src/assets/images/ninja_kisame_1798922454241.jpg.asset.json";
const kisame = kisameAsset.url;
import deidaraAsset from "@/src/assets/images/ninja_deidara_1798922454436.jpg.asset.json";
const deidara = deidaraAsset.url;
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
  jiraiya,
  tsunade,
  minato,
  madara,
  hashirama,
  obito,
  pain,
  orochimaru,
  shikamaru,
  guy,
  kisame,
  deidara,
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