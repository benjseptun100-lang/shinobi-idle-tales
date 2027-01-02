import { useMemo, useState } from 'react';
import { BookOpen, Check, ChevronLeft, Coins, Flame, Gem, RotateCcw, ScrollText, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import chroniclesBannerAsset from "@/src/assets/images/chronicles_banner_1798921828650.jpg.asset.json";
const chroniclesBanner = chroniclesBannerAsset.url;
import { ninjaPortraits } from './ninja-portrait';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import type { ScrollRevealPayload, ScrollRewardLine } from './scroll-reveal';
import {
  STORY_CHAPTERS,
  chapterEndingIds,
  loadStoryProgress,
  saveStoryProgress,
  totalStoryEndings,
  type StoryChapter,
  type StoryProgress,
} from '@/src/lib/story-chronicles';

export function StoryChroniclesPanel({
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (msg: string) => void;
  onSound: (kind: 'ui' | 'victory') => void;
  onScrollReveal: (payload: ScrollRevealPayload) => void;
}) {
  const [progress, setProgress] = useState<StoryProgress>(() => loadStoryProgress());
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [sceneId, setSceneId] = useState<string>('s1');
  const [claiming, setClaiming] = useState(false);

  const totalEndings = useMemo(() => totalStoryEndings(), []);
  const claimedCount = progress.claimedEndings.length;

  const activeChapter: StoryChapter | null = useMemo(
    () => STORY_CHAPTERS.find((c) => c.id === activeChapterId) ?? null,
    [activeChapterId]
  );

  const currentScene = activeChapter ? activeChapter.scenes[sceneId] : null;

  function openChapter(chapter: StoryChapter) {
    onSound('ui');
    setActiveChapterId(chapter.id);
    setSceneId(chapter.startSceneId);
  }

  function closeChapter() {
    onSound('ui');
    setActiveChapterId(null);
  }

  async function handleClaimEnding() {
    if (!activeChapter || !currentScene?.ending || claiming || busy) return;
    const ending = currentScene.ending;
    if (progress.claimedEndings.includes(ending.id)) {
      closeChapter();
      return;
    }
    setClaiming(true);
    const res = await act({
      type: 'story-claim',
      chapterId: activeChapter.id,
      endingId: ending.id,
    });
    setClaiming(false);
    if (!res) {
      notify('Impossible de valider cette chronique. Réessayez.');
      return;
    }
    const nextProgress: StoryProgress = {
      claimedEndings: [...new Set([...progress.claimedEndings, ending.id])],
    };
    setProgress(nextProgress);
    saveStoryProgress(nextProgress);
    onSound('victory');
    const r = ending.reward;
    const lines: ScrollRewardLine[] = [
      { label: 'Ryō', value: `+${r.gold.toLocaleString('fr-FR')}`, tone: 'gold' },
      { label: 'Chakra', value: `+${r.chakra}`, tone: 'chakra' },
      { label: 'Gemmes', value: `+${r.gems}`, tone: 'success' },
      { label: 'Expérience héros', value: `+${r.xp} XP`, tone: 'chakra' },
    ];
    if (r.rareScroll) lines.push({ label: 'Parchemin rare', value: `+${r.rareScroll}`, tone: 'gold' });
    if (r.scroll) lines.push({ label: 'Parchemin sagesse', value: `+${r.scroll}`, tone: 'chakra' });
    onScrollReveal({
      id: Date.now(),
      kanji: activeChapter.kanji,
      eyebrow: `${activeChapter.title} · ${ending.badge}`,
      title: ending.title,
      description: ending.summary,
      accent: r.rareScroll ? 'epic' : 'gold',
      rewards: lines,
      actionLabel: 'Poursuivre',
    });
    if (res.message) notify(res.message);
  }

  if (activeChapter && currentScene) {
    const ending = currentScene.ending;
    const endingAlreadyClaimed = ending ? progress.claimedEndings.includes(ending.id) : false;

    return (
      <section className={`story-reader accent-${activeChapter.accent}`}>
        <div className="story-reader-top">
          <Button variant="outline" size="sm" onClick={closeChapter}>
            <ChevronLeft size={15} />
            Chroniques
          </Button>
          <span className="story-reader-loc">
            <em>{activeChapter.kanji}</em>
            {currentScene.location}
          </span>
        </div>

        <div className="story-stage-card" key={currentScene.id}>
          <div className="story-portrait-wrap">
            <img
              src={ninjaPortraits[currentScene.portrait]}
              alt={currentScene.speaker}
              className="story-portrait"
            />
            <span className="story-speaker-tag">{currentScene.speaker}</span>
          </div>

          <div className="story-dialogue-box">
            {ending && (
              <div className="story-ending-badge">
                <Sparkles size={13} />
                {ending.badge} — {ending.title}
              </div>
            )}
            <p className="story-dialogue-text">{currentScene.text}</p>

            {currentScene.choices && (
              <div className="story-choices">
                {currentScene.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`story-choice-btn tone-${ch.tone}`}
                    onClick={() => {
                      onSound('ui');
                      setSceneId(ch.nextSceneId);
                    }}
                  >
                    <span className="story-choice-dot" aria-hidden="true" />
                    <span>{ch.label}</span>
                  </button>
                ))}
              </div>
            )}

            {ending && (
              <div className="story-ending-footer">
                <div className="story-reward-strip">
                  <span>
                    <Coins size={13} />+{ending.reward.gold.toLocaleString('fr-FR')}
                  </span>
                  <span>
                    <Flame size={13} />+{ending.reward.chakra}
                  </span>
                  <span>
                    <Gem size={13} />+{ending.reward.gems}
                  </span>
                  {ending.reward.rareScroll ? (
                    <span className="is-rare">
                      <ScrollText size={13} />+{ending.reward.rareScroll} rare
                    </span>
                  ) : ending.reward.scroll ? (
                    <span>
                      <ScrollText size={13} />+{ending.reward.scroll} parch.
                    </span>
                  ) : null}
                </div>
                <div className="story-ending-actions">
                  {endingAlreadyClaimed ? (
                    <Button variant="secondary" onClick={() => setSceneId(activeChapter.startSceneId)}>
                      <RotateCcw size={15} />
                      Explorer une autre fin
                    </Button>
                  ) : (
                    <Button disabled={claiming || busy} onClick={() => void handleClaimEnding()}>
                      <Check size={15} />
                      {claiming ? 'Validation…' : 'Sceller et recevoir'}
                    </Button>
                  )}
                  <Button variant="outline" onClick={closeChapter}>
                    Retour
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="story-chronicles is-luminous">
      <div className="panel-art-banner is-gold">
        <img src={chroniclesBanner} alt="Bibliothèque des chroniques" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">
            <BookOpen size={11} className="inline mr-1" /> Récits interactifs
          </span>
          <strong>Chroniques Shinobi</strong>
        </div>
        <div className="banner-timer-corner">
          <span>{claimedCount}/{totalEndings} fins</span>
        </div>
      </div>

      <div className="story-grid stagger-grid">
        {STORY_CHAPTERS.map((chapter) => {
          const ends = chapterEndingIds(chapter);
          const doneEnds = ends.filter((id) => progress.claimedEndings.includes(id)).length;
          const allDone = doneEnds === ends.length;
          return (
            <article
              key={chapter.id}
              className={`story-card accent-${chapter.accent} ${allDone ? 'is-complete' : ''}`}
            >
              <div className="story-card-visual">
                <img
                  src={ninjaPortraits[chapter.coverPortrait]}
                  alt={chapter.title}
                  loading="lazy"
                  decoding="async"
                />
                <em className="story-card-kanji" aria-hidden="true">
                  {chapter.kanji}
                </em>
                <span className="story-card-count">
                  {doneEnds}/{ends.length} fins
                </span>
              </div>
              <div className="story-card-body">
                <h3>{chapter.title}</h3>
                <p>{chapter.subtitle}</p>
                <Button
                  size="sm"
                  variant={allDone ? 'secondary' : 'default'}
                  onClick={() => openChapter(chapter)}
                >
                  {allDone ? (
                    <>
                      <RotateCcw size={14} />
                      Relire
                    </>
                  ) : (
                    <>
                      <BookOpen size={14} />
                      Commencer
                    </>
                  )}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
