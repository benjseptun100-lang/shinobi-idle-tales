import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ninjaCatalog } from '@/lib/game';
import { NinjaCodex } from './ninja-codex';

describe('Ninja Codex', () => {
  it('displays the live collection tier and its active bonuses', () => {
    const { rerender } = render(<NinjaCodex ownedNinjas={ninjaCatalog.slice(0, 8)} />);

    expect(screen.getByText('8/16 ninjas ralliés à votre bannière')).toBeInTheDocument();
    expect(screen.getByText('Palier 2 / 4')).toBeInTheDocument();
    expect(screen.getByText('+10% Récupération Chakra')).toBeInTheDocument();

    rerender(<NinjaCodex ownedNinjas={ninjaCatalog} />);

    expect(screen.getByText('Palier 4 / 4')).toBeInTheDocument();
    expect(screen.getByText('+25% Dégâts ultimes')).toBeInTheDocument();
  });
});
