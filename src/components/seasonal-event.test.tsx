import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createGameState } from '@/lib/game';
import { SeasonalEvent } from './seasonal-event';

describe('Seasonal event', () => {
  it('shows progress for all four challenges and marks completed tiers', () => {
    const state = createGameState();
    state.wins = 20;
    state.items = { rareScroll: 1 };
    state.rpg.gamesWon = 10;

    render(<SeasonalEvent state={state} />);

    expect(screen.getByText('3/4 Réussis')).toBeInTheDocument();
    expect(screen.getAllByText('Validé')).toHaveLength(3);
    expect(screen.getByText('0/8')).toBeInTheDocument();
  });
});
