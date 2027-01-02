import { useEffect } from 'react';
import { X } from 'lucide-react';

export type ChapterCurtainPayload = {
  id: number;
  chapter: number;
  title: string;
  place: string;
  kanji: string;
};

/**
 * Non-blocking floating toast celebrating a newly reached chapter
 * without obstructing navigation or gameplay interactions.
 */
export function ChapterCurtain({
  payload,
  onDone,
}: {
  payload: ChapterCurtainPayload | null;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!payload) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reduced ? 1800 : 3400;
    const t = window.setTimeout(onDone, delay);
    return () => window.clearTimeout(t);
  }, [payload?.id, onDone]);

  if (!payload) return null;

  return (
    <div
      key={payload.id}
      className="chapter-toast-wrap"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="chapter-toast">
        <span className="ct-kanji" aria-hidden="true">
          {payload.kanji}
        </span>
        <div className="ct-body">
          <span className="ct-kicker">Chapitre {payload.chapter} atteint</span>
          <strong className="ct-title">{payload.title}</strong>
          <small className="ct-place">{payload.place}</small>
        </div>
        <button
          type="button"
          className="ct-close"
          onClick={onDone}
          aria-label="Fermer l’annonce de chapitre"
        >
          <X size={13} />
        </button>
        <div className="ct-progress" aria-hidden="true" />
      </div>
    </div>
  );
}
