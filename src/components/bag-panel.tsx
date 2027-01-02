import { useMemo, useState } from 'react';
import { Flame, Hammer, ScrollText, Search, Shield, Sparkles, Star, X } from 'lucide-react';
import seasonMarketBannerAsset from "@/src/assets/images/season_market_banner_1798921469835.jpg.asset.json";
const seasonMarketBanner = seasonMarketBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import { loadFavorites, toggleFavoriteItem } from '@/src/lib/favorites';
import type { ScrollRevealPayload } from './scroll-reveal';

export const CRAFT_RARE_SCROLL_COST_WISDOM = 3;
export const CRAFT_RARE_SCROLL_COST_CHAKRA = 150;

type BagItemDef = {
  id: 'rareScroll' | 'scroll' | 'potion' | 'medal';
  eyebrow: string;
  name: string;
  desc: string;
  rarityClass: string;
  iconClass: string;
  actionLabel?: string;
  Icon: typeof Sparkles;
};

const BAG_ITEM_DEFS: BagItemDef[] = [
  {
    id: 'rareScroll',
    eyebrow: 'Relique',
    name: 'Parchemin rare',
    desc: '+750 XP · +120 chakra · +1 médaille',
    rarityClass: 'rarity-epic',
    iconClass: 'epic',
    actionLabel: 'Ouvrir',
    Icon: Sparkles,
  },
  {
    id: 'scroll',
    eyebrow: 'Savoir',
    name: 'Parchemin de sagesse',
    desc: '+250 XP héros',
    rarityClass: 'rarity-gold',
    iconClass: 'gold',
    actionLabel: 'Ouvrir',
    Icon: ScrollText,
  },
  {
    id: 'potion',
    eyebrow: 'Élixir',
    name: 'Potion de chakra',
    desc: '+100 chakra immédiat',
    rarityClass: 'rarity-chakra',
    iconClass: 'chakra',
    actionLabel: 'Utiliser',
    Icon: Flame,
  },
  {
    id: 'medal',
    eyebrow: 'Éveil',
    name: 'Médailles d’éveil',
    desc: 'Évolution SR → SSR → UR et Transcendance',
    rarityClass: '',
    iconClass: 'medal',
    Icon: Shield,
  },
];

export function BagPanel({
  state,
  act,
  busy,
  notify,
  onScrollReveal,
  compact = false,
}: {
  state: GameState;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
  compact?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favItems, setFavItems] = useState<string[]>(() => loadFavorites().itemIds);

  const medals = state.items?.medal ?? 0;
  const potions = state.items?.potion ?? 0;
  const scrolls = state.items?.scroll ?? 0;
  const rareScrolls = state.items?.rareScroll ?? 0;

  const quantities: Record<BagItemDef['id'], number> = {
    rareScroll: rareScrolls,
    scroll: scrolls,
    potion: potions,
    medal: medals,
  };

  const canCraft =
    !busy &&
    scrolls >= CRAFT_RARE_SCROLL_COST_WISDOM &&
    state.chakra >= CRAFT_RARE_SCROLL_COST_CHAKRA;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BAG_ITEM_DEFS.filter((item) => {
      if (onlyFavs && !favItems.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.eyebrow.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
      );
    });
  }, [query, onlyFavs, favItems]);

  const handleToggleFav = (id: string) => {
    setFavItems(toggleFavoriteItem(id));
  };

  const useItem = async (item: 'potion' | 'scroll' | 'rareScroll') => {
    const res = await act({ type: 'use-item', item });
    if (!res) {
      notify('Action non confirmée.');
      return;
    }
    if (res.message) notify(res.message);
    if (onScrollReveal && (item === 'rareScroll' || item === 'scroll' || item === 'potion')) {
      if (item === 'rareScroll') {
        onScrollReveal({
          id: Date.now(),
          kanji: '秘',
          eyebrow: 'Parchemin rare ouvert',
          title: 'Savoir Interdit Déployé',
          description: 'Les sceaux anciens se brisent et infusent votre héros d’une énergie radieuse.',
          accent: 'epic',
          rewards: [
            { label: 'Expérience', value: '+750 XP', tone: 'gold' },
            { label: 'Chakra', value: '+120', tone: 'chakra' },
            { label: 'Éveil', value: '+1 Médaille', tone: 'success' },
          ],
          actionLabel: 'Poursuivre l’aventure',
        });
      } else if (item === 'scroll') {
        onScrollReveal({
          id: Date.now(),
          kanji: '知',
          eyebrow: 'Parchemin de sagesse',
          title: 'Chronique Déchiffrée',
          description: 'Les enseignements des anciens maîtres renforcent votre maîtrise du combat.',
          accent: 'gold',
          rewards: [{ label: 'Expérience', value: '+250 XP', tone: 'gold' }],
          actionLabel: 'Compris',
        });
      } else {
        onScrollReveal({
          id: Date.now(),
          kanji: '気',
          eyebrow: 'Fiole de chakra',
          title: 'Flux Restauré',
          description: 'Une vague de chakra pur parcourt instantanément vos méridiens.',
          accent: 'chakra',
          rewards: [{ label: 'Chakra', value: '+100', tone: 'chakra' }],
          actionLabel: 'Continuer',
        });
      }
    }
  };

  const craftRareScroll = async () => {
    const res = await act({ type: 'craft-rare-scroll' });
    if (!res) return;
    if (res.message) notify(res.message);
    if (onScrollReveal && res.message.includes('forgé')) {
      onScrollReveal({
        id: Date.now(),
        kanji: '錬',
        eyebrow: 'Alchimie des sceaux',
        title: 'Parchemin Rare Forgé !',
        description: 'Trois parchemins de sagesse et votre chakra fusionnent en une relique lumineuse.',
        accent: 'epic',
        rewards: [
          { label: 'Obtenu', value: '+1 Parchemin rare', tone: 'gold' },
          { label: 'Dépensé', value: '3 sagesse · 150 chakra', tone: 'chakra' },
        ],
        actionLabel: 'Magnifique',
      });
    }
  };

  return (
    <section className={`bag-panel ${compact ? 'is-compact' : ''}`} aria-label="Sac et alchimie">
      {!compact ? (
        <div className="panel-art-banner is-gold">
          <img src={seasonMarketBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
          <div className="panel-art-banner-scrim" aria-hidden="true" />
          <div className="panel-art-banner-content">
            <div>
              <span className="eyebrow">Inventaire du Clan</span>
              <h2>Votre sac</h2>
              <p className="panel-art-banner-sub">
                Parchemins, fioles et médailles d’éveil prêts à être utilisés.
              </p>
            </div>
            <strong>{rareScrolls + scrolls + potions + medals} objets</strong>
          </div>
        </div>
      ) : (
        <div className="section-heading">
          <h2>Votre sac</h2>
          <span>{rareScrolls + scrolls + potions + medals} objets</span>
        </div>
      )}

      {/* Quick Search & Favorites Bar */}
      <div className="search-fav-toolbar">
        <div className="sf-input-wrap">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un objet…"
            aria-label="Rechercher dans le sac"
          />
          {query && (
            <button
              type="button"
              className="sf-clear"
              onClick={() => setQuery('')}
              aria-label="Effacer la recherche"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          type="button"
          className={`sf-fav-toggle ${onlyFavs ? 'is-active' : ''}`}
          onClick={() => setOnlyFavs((v) => !v)}
          aria-pressed={onlyFavs}
        >
          <Star size={13} />
          Favoris ({favItems.length})
        </button>
      </div>

      {filteredItems.length === 0 ? (
        <p className="text-xs text-muted-foreground py-5 text-center">
          Aucun objet ne correspond à votre recherche.
        </p>
      ) : (
        <div className="bag-grid">
          {filteredItems.map((item) => {
            const qty = quantities[item.id];
            const isFav = favItems.includes(item.id);
            const Icon = item.Icon;
            return (
              <article key={item.id} className={`bag-card ${item.rarityClass} ${isFav ? 'is-fav' : ''}`}>
                <button
                  type="button"
                  className={`fav-pin-btn bag-fav-btn ${isFav ? 'is-fav' : ''}`}
                  onClick={() => handleToggleFav(item.id)}
                  aria-label={isFav ? `Retirer ${item.name} des favoris` : `Ajouter ${item.name} aux favoris`}
                  aria-pressed={isFav}
                >
                  <Star size={13} />
                </button>
                <div className={`bag-icon ${item.iconClass}`}>
                  <Icon />
                </div>
                <div className="bag-info">
                  <span className="eyebrow">{item.eyebrow}</span>
                  <strong>{item.name}</strong>
                  <small>{item.desc}</small>
                </div>
                <span className="bag-qty">{qty}</span>
                {item.id === 'medal' ? (
                  <span className="bag-passive-label">Automatique</span>
                ) : (
                  <Button
                    size="sm"
                    variant={item.id === 'rareScroll' ? 'default' : 'secondary'}
                    disabled={busy || qty < 1}
                    onClick={() => void useItem(item.id as 'potion' | 'scroll' | 'rareScroll')}
                  >
                    {item.actionLabel}
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Alchemy crafting strip */}
      <div className="alchemy-strip">
        <div className="alchemy-head">
          <Hammer className="w-4 h-4 text-primary shrink-0" />
          <div>
            <strong>Alchimie des sceaux</strong>
            <small>
              Fusionner {CRAFT_RARE_SCROLL_COST_WISDOM} parchemins de sagesse +{' '}
              {CRAFT_RARE_SCROLL_COST_CHAKRA} chakra → 1 parchemin rare
            </small>
          </div>
        </div>
        <Button size="sm" disabled={!canCraft} onClick={() => void craftRareScroll()}>
          <Sparkles className="w-3.5 h-3.5" />
          Forger (1 rare)
        </Button>
      </div>
    </section>
  );
}
