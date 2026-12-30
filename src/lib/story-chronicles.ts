export type StoryChoice = {
  id: string;
  label: string;
  nextSceneId: string;
  tone: 'honor' | 'shadow' | 'wisdom';
};

export type StoryReward = {
  gold: number;
  chakra: number;
  gems: number;
  xp: number;
  scroll?: number;
  rareScroll?: number;
};

export type StoryScene = {
  id: string;
  speaker: string;
  portrait: number;
  location: string;
  text: string;
  choices?: StoryChoice[];
  ending?: {
    id: string;
    title: string;
    badge: string;
    summary: string;
    reward: StoryReward;
  };
};

export type StoryChapter = {
  id: string;
  title: string;
  subtitle: string;
  kanji: string;
  accent: 'gold' | 'crimson' | 'jade' | 'azure';
  coverPortrait: number;
  startSceneId: string;
  scenes: Record<string, StoryScene>;
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'lantern-bridge',
    title: 'Le Pont des Lanternes',
    subtitle: 'Une filature silencieuse à la frontière de Konoha',
    kanji: '灯',
    accent: 'gold',
    coverPortrait: 3,
    startSceneId: 's1',
    scenes: {
      s1: {
        id: 's1',
        speaker: 'Kakashi',
        portrait: 3,
        location: 'Pont du Brouillard · Minuit',
        text: 'Deux messagers échangent un parchemin scellé sous la lanterne brisée. Le vent tourne : ils vont nous repérer dans quelques secondes.',
        choices: [
          { id: 'c1-shadow', label: 'Couper la lanterne et intercepter dans l’ombre', nextSceneId: 's2-shadow', tone: 'shadow' },
          { id: 'c1-honor', label: 'Annoncer notre présence pour protéger le pont', nextSceneId: 's2-honor', tone: 'honor' },
        ],
      },
      's2-shadow': {
        id: 's2-shadow',
        speaker: 'Kakashi',
        portrait: 3,
        location: 'Arche inférieure du pont',
        text: 'Dans le noir, l’émissaire laisse échapper une seconde lettre marquée du sceau de la Foudre. Tu as le temps d’un dernier geste.',
        choices: [
          { id: 'c2-read', label: 'Mémoriser le sceau et laisser fuir le messager', nextSceneId: 'end-wisdom', tone: 'wisdom' },
          { id: 'c2-take', label: 'Saisir les deux parchemins immédiatement', nextSceneId: 'end-swift', tone: 'shadow' },
        ],
      },
      's2-honor': {
        id: 's2-honor',
        speaker: 'Naruto',
        portrait: 0,
        location: 'Tablier du pont',
        text: 'Les marchands autour du pont retiennent leur souffle. L’émissaire recule vers le parapet, prêt à détruire son message.',
        choices: [
          { id: 'c2-calm', label: 'Proposer un sauf-conduit contre la vérité', nextSceneId: 'end-wisdom', tone: 'wisdom' },
          { id: 'c2-stop', label: 'Bloquer sa main avec un clone d’ombre', nextSceneId: 'end-swift', tone: 'honor' },
        ],
      },
      'end-wisdom': {
        id: 'end-wisdom',
        speaker: 'Kakashi',
        portrait: 3,
        location: 'Bureau du Hokage · Aube',
        text: '« Tu as vu au-delà du parchemin. Ce nom nous donne une longueur d’avance sans verser une goutte d’encre rouge. »',
        ending: {
          id: 'lantern-wisdom',
          title: 'Voie de l’Éclaireur',
          badge: 'Fin · Sagesse',
          summary: 'Le réseau d’espionnage est identifié en silence.',
          reward: { gold: 900, chakra: 90, gems: 35, xp: 160, scroll: 1 },
        },
      },
      'end-swift': {
        id: 'end-swift',
        speaker: 'Naruto',
        portrait: 0,
        location: 'Porte Ouest · Aube',
        text: '« Bien joué ! Les deux messages sont intacts et le village entier peut dormir tranquille cette nuit ! »',
        ending: {
          id: 'lantern-swift',
          title: 'Capture Éclair',
          badge: 'Fin · Bravoure',
          summary: 'Les parchemins sont sécurisés avant l’aube.',
          reward: { gold: 1200, chakra: 70, gems: 30, xp: 140 },
        },
      },
    },
  },
  {
    id: 'ember-promise',
    title: 'La Promesse de la Braise',
    subtitle: 'Un secret gravé dans la pierre du sanctuaire écarlate',
    kanji: '炎',
    accent: 'crimson',
    coverPortrait: 6,
    startSceneId: 's1',
    scenes: {
      s1: {
        id: 's1',
        speaker: 'Itachi',
        portrait: 6,
        location: 'Sanctuaire Écarlate · Crépuscule',
        text: 'Une flamme noire brûle sans consumer l’autel. « Celui qui écoute les cendres doit décider ce qu’il préfère oublier. »',
        choices: [
          { id: 'c1-truth', label: 'Affronter l’illusion et regarder dans le feu', nextSceneId: 's2-truth', tone: 'wisdom' },
          { id: 'c1-seal', label: 'Sceller la flamme pour protéger la relique', nextSceneId: 's2-seal', tone: 'honor' },
        ],
      },
      's2-truth': {
        id: 's2-truth',
        speaker: 'Itachi',
        portrait: 6,
        location: 'Cour des Corbeaux',
        text: 'Les plumes dispersent le brouillard. Un vieux serment écrit pour les générations futures apparaît sur le socle.',
        choices: [
          { id: 'c2-keep', label: 'Graver ce serment dans ta mémoire seule', nextSceneId: 'end-ashes', tone: 'shadow' },
          { id: 'c2-share', label: 'Le transmettre à l’archive du clan', nextSceneId: 'end-dawn', tone: 'wisdom' },
        ],
      },
      's2-seal': {
        id: 's2-seal',
        speaker: 'Sakura',
        portrait: 2,
        location: 'Porte du Torii',
        text: 'Le sceau tient bon, mais le chakra de l’autel pulse encore. « On peut le canaliser sans tout briser ! »',
        choices: [
          { id: 'c2-focus', label: 'Absorber le surplus avec discipline', nextSceneId: 'end-ashes', tone: 'honor' },
          { id: 'c2-release', label: 'Dissiper la chaleur dans le ciel d’automne', nextSceneId: 'end-dawn', tone: 'wisdom' },
        ],
      },
      'end-ashes': {
        id: 'end-ashes',
        speaker: 'Itachi',
        portrait: 6,
        location: 'Sanctuaire Écarlate · Nuit',
        text: '« La maîtrise ne consiste pas à éteindre la flamme, mais à marcher à travers sans trembler. »',
        ending: {
          id: 'ember-ashes',
          title: 'Regard de Braise',
          badge: 'Fin · Maîtrise',
          summary: 'Tu hérites d’un chakra affiné par l’épreuve.',
          reward: { gold: 1000, chakra: 150, gems: 45, xp: 200, scroll: 1 },
        },
      },
      'end-dawn': {
        id: 'end-dawn',
        speaker: 'Sakura',
        portrait: 2,
        location: 'Archives de Konoha',
        text: '« Grâce à ton choix, cette histoire ne sera plus un fardeau caché, mais une leçon pour tout le village. »',
        ending: {
          id: 'ember-dawn',
          title: 'Cendres Apaisées',
          badge: 'Fin · Héritage',
          summary: 'La relique rejoint les archives secrètes.',
          reward: { gold: 1400, chakra: 110, gems: 40, xp: 220, rareScroll: 1 },
        },
      },
    },
  },
  {
    id: 'sand-oath',
    title: 'Le Serment du Sable',
    subtitle: 'Une tempête rouge menace la caravane de Suna',
    kanji: '砂',
    accent: 'jade',
    coverPortrait: 5,
    startSceneId: 's1',
    scenes: {
      s1: {
        id: 's1',
        speaker: 'Gaara',
        portrait: 5,
        location: 'Dune des Soupirs · Midi',
        text: 'Le désert se soulève autour du puits ancien. Un groupe d’éclaireurs perd sa piste dans la poussière.',
        choices: [
          { id: 'c1-wall', label: 'Ériger un rempart de sable pour abriter la caravane', nextSceneId: 's2-wall', tone: 'honor' },
          { id: 'c1-hunt', label: 'Pister la source de la tempête en solo', nextSceneId: 's2-hunt', tone: 'shadow' },
        ],
      },
      's2-wall': {
        id: 's2-wall',
        speaker: 'Gaara',
        portrait: 5,
        location: 'Bastion de Poussière',
        text: 'Le mur tient face aux rafales. Au cœur du silence, une boussole de jade vibre vers le canyon oriental.',
        choices: [
          { id: 'c2-guide', label: 'Escorter la caravane jusqu’à l’oasis', nextSceneId: 'end-shield', tone: 'honor' },
          { id: 'c2-follow', label: 'Suivre la boussole avant la nuit', nextSceneId: 'end-oasis', tone: 'wisdom' },
        ],
      },
      's2-hunt': {
        id: 's2-hunt',
        speaker: 'Hinata',
        portrait: 4,
        location: 'Crête du Canyon',
        text: '« Un mécanisme de sceaux perturbe le vent ! Si on inverse les deux piliers, le calme reviendra immédiatement. »',
        choices: [
          { id: 'c2-invert', label: 'Inverser les sceaux avec précision', nextSceneId: 'end-oasis', tone: 'wisdom' },
          { id: 'c2-break', label: 'Briser la source du vent d’un seul coup', nextSceneId: 'end-shield', tone: 'honor' },
        ],
      },
      'end-shield': {
        id: 'end-shield',
        speaker: 'Gaara',
        portrait: 5,
        location: 'Portes de Suna · Soir',
        text: '« Protéger ceux qui ne peuvent se défendre pèse plus lourd que la victoire solitaire. Suna te remercie. »',
        ending: {
          id: 'sand-shield',
          title: 'Bouclier du Désert',
          badge: 'Fin · Alliance',
          summary: 'La caravane offre son tribut et sa loyauté.',
          reward: { gold: 1800, chakra: 120, gems: 50, xp: 240, scroll: 1 },
        },
      },
      'end-oasis': {
        id: 'end-oasis',
        speaker: 'Hinata',
        portrait: 4,
        location: 'Oasis de Jade',
        text: '« Regarde… le ciel est limpide et la boussole brille encore. Cette découverte va renforcer tous nos shinobis. »',
        ending: {
          id: 'sand-oasis',
          title: 'Cœur de Jade',
          badge: 'Fin · Découverte',
          summary: 'Un ancien parchemin du vent est mis au jour.',
          reward: { gold: 1500, chakra: 160, gems: 55, xp: 260, rareScroll: 1 },
        },
      },
    },
  },
  {
    id: 'lightning-echo',
    title: 'L’Écho de l’Éclair',
    subtitle: 'Une course contre l’orage sur les toits d’azur',
    kanji: '雷',
    accent: 'azure',
    coverPortrait: 11,
    startSceneId: 's1',
    scenes: {
      s1: {
        id: 's1',
        speaker: 'Shiden',
        portrait: 11,
        location: 'Toits du Quartier Nord · Orage',
        text: 'La foudre frappe les clochers. Trois balises de guet se sont éteintes à la suite, juste avant le passage des rôdeurs.',
        choices: [
          { id: 'c1-race', label: 'Relier les trois balises en pleine course', nextSceneId: 's2-race', tone: 'honor' },
          { id: 'c1-trap', label: 'Tend un piège électrique sur la dernière tour', nextSceneId: 's2-trap', tone: 'shadow' },
        ],
      },
      's2-race': {
        id: 's2-race',
        speaker: 'Sasuke',
        portrait: 1,
        location: 'Beffroi de l’Est',
        text: '« Trop tard pour hésiter. L’éclaireur adverse est déjà sur l’autre rive. Tu prends le sommet ou la rue ? »',
        choices: [
          { id: 'c2-high', label: 'Bondir d’une flèche à l’autre dans l’éclair', nextSceneId: 'end-bolt', tone: 'honor' },
          { id: 'c2-low', label: 'Couper la retraite par l’ombre des auvents', nextSceneId: 'end-storm', tone: 'shadow' },
        ],
      },
      's2-trap': {
        id: 's2-trap',
        speaker: 'Shiden',
        portrait: 11,
        location: 'Tour du Tonnerre',
        text: 'Les étincelles dessinent une toile invisible. Le chef des rôdeurs s’immobilise juste avant de frapper.',
        choices: [
          { id: 'c2-capture', label: 'L’encercler sans déclencher la décharge', nextSceneId: 'end-storm', tone: 'wisdom' },
          { id: 'c2-strike', label: 'Libérer l’éclair pour briser son arme', nextSceneId: 'end-bolt', tone: 'shadow' },
        ],
      },
      'end-bolt': {
        id: 'end-bolt',
        speaker: 'Shiden',
        portrait: 11,
        location: 'Beffroi · Éclaircie',
        text: '« Ta vitesse a pris même l’orage par surprise. Les balises brillent à nouveau d’une lueur d’azur. »',
        ending: {
          id: 'lightning-bolt',
          title: 'Foulée du Tonnerre',
          badge: 'Fin · Vitesse',
          summary: 'L’intrusion est repoussée en un éclair.',
          reward: { gold: 2000, chakra: 140, gems: 60, xp: 280, scroll: 2 },
        },
      },
      'end-storm': {
        id: 'end-storm',
        speaker: 'Sasuke',
        portrait: 1,
        location: 'Pont du Nord · Pluie fine',
        text: '« Propre, net, sans détour. Les rôdeurs ne reviendront plus tester nos lignes de défense. »',
        ending: {
          id: 'lightning-storm',
          title: 'Veille de l’Orage',
          badge: 'Fin · Stratégie',
          summary: 'Le chef des rôdeurs livre ses plans.',
          reward: { gold: 2200, chakra: 170, gems: 65, xp: 300, rareScroll: 1 },
        },
      },
    },
  },
];

export type StoryProgress = {
  claimedEndings: string[];
};

const STORAGE_KEY = 'shinobi-chronicles-v1';

export function loadStoryProgress(): StoryProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { claimedEndings: [] };
    const parsed = JSON.parse(raw) as { claimedEndings?: unknown };
    if (!Array.isArray(parsed.claimedEndings)) return { claimedEndings: [] };
    return {
      claimedEndings: parsed.claimedEndings.filter((x): x is string => typeof x === 'string'),
    };
  } catch {
    return { claimedEndings: [] };
  }
}

export function saveStoryProgress(progress: StoryProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Optional storage
  }
}

export function findStoryEnding(chapterId: string, endingId: string): {
  chapter: StoryChapter;
  title: string;
  badge: string;
  reward: StoryReward;
} | null {
  const chapter = STORY_CHAPTERS.find(c => c.id === chapterId);
  if (!chapter) return null;
  for (const scene of Object.values(chapter.scenes)) {
    if (scene.ending && scene.ending.id === endingId) {
      return {
        chapter,
        title: scene.ending.title,
        badge: scene.ending.badge,
        reward: scene.ending.reward,
      };
    }
  }
  return null;
}

export function totalStoryEndings(): number {
  let count = 0;
  for (const chapter of STORY_CHAPTERS) {
    for (const scene of Object.values(chapter.scenes)) {
      if (scene.ending) count++;
    }
  }
  return count;
}

export function chapterEndingIds(chapter: StoryChapter): string[] {
  return Object.values(chapter.scenes)
    .map(s => s.ending?.id)
    .filter((id): id is string => Boolean(id));
}
