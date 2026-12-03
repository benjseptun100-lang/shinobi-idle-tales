import { createFileRoute, Link } from '@tanstack/react-router';
import { Check, Crown } from 'lucide-react';
import { LegalPage } from '@/components/legal-page';
import { VipPanel } from '@/components/vip-panel';

export const Route = createFileRoute('/pricing')({
  head: () => ({ meta: [{ title: 'Tarifs · Shinobi - Idle Chronicles' }, { name: 'description', content: 'Jouez gratuitement ou passez VIP pour 6,99 € par mois : coffre mensuel, badge VIP et objets exclusifs.' }, { property: 'og:title', content: 'Tarifs · Shinobi - Idle Chronicles' }, { property: 'og:description', content: 'Gratuit ou VIP à 6,99 € par mois.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: Pricing,
});

function Pricing() {
  return <LegalPage title="Tarifs" updated="3 décembre 2026">
    <p>Shinobi - Idle Chronicles se joue gratuitement. L’abonnement VIP est optionnel.</p>
    <div className="pricing-grid">
      <article className="pricing-card"><h2>Gratuit</h2><p className="pricing-price">0 €</p><ul><li><Check />Combats automatiques et invocations</li><li><Check />Village, héros, quêtes et mini-jeux</li><li><Check />Guildes et sauvegarde en ligne</li></ul></article>
      <article className="pricing-card pricing-vip"><h2><Crown />VIP</h2><p className="pricing-price">6,99 € <small>/ mois TTC</small></p><ul><li><Check />Coffre mensuel : 1 000 pièces de marché</li><li><Check />Un Miroir des Anciens par mois payé</li><li><Check />Badge VIP sur votre profil</li></ul><p className="text-xs text-muted-foreground">Abonnement mensuel renouvelé automatiquement, résiliable à tout moment. L’accès reste actif jusqu’à la fin de la période payée.</p></article>
    </div>
    <p>Les prix incluent les taxes applicables, calculées au paiement par notre revendeur Paddle. Voir les <Link to="/terms">conditions</Link> et la <Link to="/refund">politique de remboursement</Link>.</p>
    <VipPanel />
  </LegalPage>;
}
