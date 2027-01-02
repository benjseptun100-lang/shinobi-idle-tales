export type ShinobiLoreEntry = {
  origin: string;
  title: string;
  signature: string;
  kanji: string;
  lore: string;
};

export const SHINOBI_LORE: Record<number, ShinobiLoreEntry> = {
  0: {
    origin: 'Konoha',
    title: 'Héros de la Feuille',
    signature: 'Rasengan',
    kanji: '陽',
    lore: 'Porté par une volonté inébranlable, il transforme chaque épreuve en promesse de protection pour ses alliés.',
  },
  1: {
    origin: 'Konoha',
    title: 'Vengeur aux Yeux Écarlates',
    signature: 'Chidori · Foudre',
    kanji: '電',
    lore: 'Prodige solitaire forgé dans l’ombre, il canalise son éclair pour fendre les défenses les plus tenaces.',
  },
  2: {
    origin: 'Konoha',
    title: 'Fleur de Cerisier',
    signature: 'Poing du Sceau',
    kanji: '癒',
    lore: 'Disciple acharnée, elle allie maîtrise médicale d’élite et force physique dévastatrice.',
  },
  3: {
    origin: 'Konoha',
    title: 'Ninja Copieur',
    signature: 'Kamui · Raikiri',
    kanji: '策',
    lore: 'Stratège calme et redoutable, il a mémorisé plus de mille techniques pour guider son escouade.',
  },
  4: {
    origin: 'Konoha',
    title: 'Princesse au Byakugan',
    signature: 'Poings Jumeaux',
    kanji: '眼',
    lore: 'Sous sa douceur se cache une détermination de fer guidée par une vision pénétrante.',
  },
  5: {
    origin: 'Suna',
    title: 'Kazekage du Désert',
    signature: 'Tombeau du Sable',
    kanji: '盾',
    lore: 'Ancien guerrier solitaire devenu bouclier vivant de Suna, il érige des remparts impénétrables.',
  },
  6: {
    origin: 'Konoha',
    title: 'Gardien de l’Ombre',
    signature: 'Tsukuyomi',
    kanji: '月',
    lore: 'Maître des illusions silencieux, il a tout sacrifié dans la nuit pour préserver la paix du village.',
  },
  7: {
    origin: 'Konoha',
    title: 'Bête de Jade',
    signature: 'Fleur de Lotus',
    kanji: '烈',
    lore: 'Dépourvu de ninjutsu, il repousse ses limites humaines à force d’entraînement et de courage.',
  },
  8: {
    origin: 'Monts Cendrés',
    title: 'Ermite des Braises',
    signature: 'Souffle du Phénix',
    kanji: '炎',
    lore: 'Voyageur mystique domptant les flammes volcaniques pour forger la puissance de ses compagnons.',
  },
  9: {
    origin: 'Vallée de Jade',
    title: 'Oracle de la Rosée',
    signature: 'Sceau Régénérant',
    kanji: '命',
    lore: 'Gardienne des sources sacrées, son chakra apaise les blessures et décuple la vitalité du clan.',
  },
  10: {
    origin: 'Cimes du Vent',
    title: 'Lame Vagabonde',
    signature: 'Tempête Céleste',
    kanji: '疾',
    lore: 'Épéiste libre comme la bourrasque, il frappe avant même que l’écho de son pas ne résonne.',
  },
  11: {
    origin: 'Pic de la Foudre',
    title: 'Souverain de l’Orage',
    signature: 'Foudre Céleste',
    kanji: '雷',
    lore: 'Légende née au cœur d’un typhon éternel, chaque frappe de sa lance fait trembler le ciel.',
  },
  12: {
    origin: 'Konoha',
    title: 'Ermite des Crapauds',
    signature: 'Mode Ermite · Rasengan',
    kanji: '仙',
    lore: 'Écrivain voyageur et mentor légendaire, il manie le feu sacré avec autant d’humour que de puissance.',
  },
  13: {
    origin: 'Konoha',
    title: 'Cinquième Hokage',
    signature: 'Force des Cent Sceaux',
    kanji: '百',
    lore: 'Reine des médecins-ninjas, sa poigne brise la roche tandis que son sceau maintient l’équipe debout.',
  },
  14: {
    origin: 'Konoha',
    title: 'Éclair Jaune de Konoha',
    signature: 'Hiraishin · Éclair',
    kanji: '閃',
    lore: 'Quatrième Hokage légendaire, sa téléportation foudroyante décide d’une bataille en un battement de cil.',
  },
  15: {
    origin: 'Ère des Clans',
    title: 'Conquérant Fantôme',
    signature: 'Tengai Shinsei',
    kanji: '天',
    lore: 'Titan de guerre au charisme écrasant, son seul nom suffit à faire plier les armées adverses.',
  },
  16: {
    origin: 'Konoha',
    title: 'Dieu des Shinobis',
    signature: 'Mokuton · Colosse',
    kanji: '木',
    lore: 'Fondateur de Konoha, il commande aux forêts anciennes pour protéger son rêve d’harmonie.',
  },
  17: {
    origin: 'Monde Brisé',
    title: 'Fantôme du Masque',
    signature: 'Kamui · Vortex',
    kanji: '虚',
    lore: 'Ombre insaisissable dérivant entre les dimensions, il tord l’espace pour frapper hors de portée.',
  },
  18: {
    origin: 'Ame',
    title: 'Voix des Six Chemins',
    signature: 'Shinra Tensei',
    kanji: '神',
    lore: 'Sous la pluie éternelle d’Ame, il impose la gravité divine pour façonner une paix silencieuse.',
  },
  19: {
    origin: 'Konoha · Oto',
    title: 'Serpent Immortel',
    signature: 'Serpent Blanc',
    kanji: '蛇',
    lore: 'Sannin aux savoirs interdits, il poursuit la maîtrise absolue de tous les jutsus connus.',
  },
  20: {
    origin: 'Konoha',
    title: 'Maître des Ombres',
    signature: 'Ombre Étreinte',
    kanji: '影',
    lore: 'Génie discret au calme olympien, il anticipe vingt coups d’avance pour piéger l’adversaire.',
  },
  21: {
    origin: 'Konoha',
    title: 'Bête Pourpre de Konoha',
    signature: 'Yagai · Dragon Rouge',
    kanji: '龍',
    lore: 'Maître absolu du taijutsu, il ouvre les Huit Portes pour embraser le ciel de sa volonté.',
  },
  22: {
    origin: 'Kiri',
    title: 'Monstre de la Brume',
    signature: 'Samehada · Raz',
    kanji: '鮫',
    lore: 'Épéiste redouté de Kiri, son immense lame vorace dévore le chakra au cœur des vagues sombres.',
  },
  23: {
    origin: 'Iwa',
    title: 'Artiste de l’Éclair',
    signature: 'Argile Explosive',
    kanji: '爆',
    lore: 'Créateur téméraire convaincu que l’art véritable réside dans l’éclat d’un instant flamboyant.',
  },
};

const FALLBACK_LORE: ShinobiLoreEntry = {
  origin: 'Terres Shinobi',
  title: 'Guerrier du Clan',
  signature: 'Frappe de Chakra',
  kanji: '忍',
  lore: 'Un shinobi discret dont la lame reste dégainée pour défendre l’honneur de son ordre.',
};

export function getShinobiLore(portrait: number): ShinobiLoreEntry {
  return SHINOBI_LORE[portrait] ?? FALLBACK_LORE;
}
