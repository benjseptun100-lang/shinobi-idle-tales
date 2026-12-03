import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, ContactLink } from '@/components/legal-page';

export const Route = createFileRoute('/refund')({
  head: () => ({ meta: [{ title: 'Politique de remboursement · Shinobi - Idle Chronicles' }, { name: 'description', content: 'Garantie satisfait ou remboursé de 30 jours sur l’abonnement VIP.' }, { property: 'og:title', content: 'Remboursements · Shinobi - Idle Chronicles' }, { property: 'og:description', content: 'Garantie de 30 jours et demandes auprès de Paddle ou Help4us.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: () => <LegalPage title="Politique de remboursement" updated="3 décembre 2026">
    <h2>Garantie de 30 jours</h2>
    <p>Nous offrons une garantie satisfait ou remboursé de 30 jours. Si l’abonnement VIP ne vous convient pas, vous pouvez demander un remboursement complet dans les 30 jours suivant la date de votre commande, y compris pour chaque renouvellement mensuel.</p>
    <h2>Comment demander un remboursement</h2>
    <p>Les remboursements sont traités par notre revendeur, Paddle. Pour faire une demande, rendez-vous sur <a href="https://paddle.net" target="_blank" rel="noreferrer">paddle.net</a> et recherchez votre commande avec l’adresse e-mail utilisée lors de l’achat, ou écrivez à <ContactLink />.</p>
    <h2>Résiliation</h2>
    <p>Vous pouvez résilier votre abonnement à tout moment depuis la gestion de l’abonnement. L’accès VIP reste actif jusqu’à la fin de la période déjà payée.</p>
    <p>Voir aussi la <a href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noreferrer">politique de remboursement de Paddle</a>.</p>
  </LegalPage>,
});
