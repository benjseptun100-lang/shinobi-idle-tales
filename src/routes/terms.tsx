import { createFileRoute, Link } from '@tanstack/react-router';
import { LegalPage, SELLER, ContactLink } from '@/components/legal-page';

export const Route = createFileRoute('/terms')({
  head: () => ({ meta: [{ title: 'Conditions d’utilisation · Shinobi - Idle Chronicles' }, { name: 'description', content: 'Conditions générales d’utilisation et de vente de Shinobi - Idle Chronicles.' }, { property: 'og:title', content: 'Conditions d’utilisation · Shinobi - Idle Chronicles' }, { property: 'og:description', content: 'Conditions de jeu et d’abonnement de Help4us.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: () => <LegalPage title="Conditions d’utilisation" updated="3 décembre 2026">
    <h2>1. Qui sommes-nous</h2>
    <p>Shinobi - Idle Chronicles (le « Service ») est édité par {SELLER}. En utilisant le Service, vous concluez un contrat avec {SELLER}.</p>
    <h2>2. Acceptation</h2>
    <p>En accédant au Service ou en continuant à l’utiliser, vous acceptez ces conditions. Si vous ne les acceptez pas, n’utilisez pas le Service. Vous devez avoir l’âge légal pour contracter, ou l’autorisation d’un parent ou tuteur.</p>
    <h2>3. Le Service</h2>
    <p>Le Service est un jeu idle en ligne gratuit, avec un abonnement VIP optionnel décrit sur la page <Link to="/pricing">Tarifs</Link>. Les ressources, objets et monnaies du jeu n’ont aucune valeur réelle et ne peuvent pas être échangés contre de l’argent.</p>
    <h2>4. Votre compte</h2>
    <p>Vous fournissez des informations exactes, gardez vos identifiants confidentiels et êtes responsable de l’activité sur votre compte.</p>
    <h2>5. Utilisations interdites</h2>
    <p>Vous ne devez pas : utiliser le Service de manière illégale ; commettre une fraude, envoyer du spam ou tricher (modification des sauvegardes, exploitation de failles) ; porter atteinte à des droits de propriété intellectuelle ; perturber la sécurité du Service (logiciels malveillants, sondage, extraction automatisée) ; faire de l’ingénierie inverse, revendre ou redistribuer le Service.</p>
    <h2>6. Propriété intellectuelle</h2>
    <p>{SELLER} conserve la propriété du Service et de sa propriété intellectuelle (logiciel, contenus, illustrations, marque). Nous vous accordons un droit limité, non exclusif et non transférable d’utiliser le Service pour votre usage personnel.</p>
    <h2>7. Paiements et abonnements</h2>
    <p>Notre processus de commande est assuré par notre revendeur en ligne Paddle.com. Paddle.com est le marchand officiel (Merchant of Record) de toutes nos commandes. Paddle gère le service client lié aux commandes ainsi que les retours.</p>
    <p>Le paiement, la facturation, les taxes, le renouvellement, la résiliation et les remboursements sont régis par les <a href="https://www.paddle.com/legal/checkout-buyer-terms" target="_blank" rel="noreferrer">conditions acheteur de Paddle</a>. L’abonnement VIP est mensuel, renouvelé automatiquement et résiliable à tout moment ; voir la <Link to="/refund">politique de remboursement</Link>.</p>
    <h2>8. Disponibilité</h2>
    <p>Le Service est fourni « en l’état ». Nous ne garantissons pas un fonctionnement ininterrompu ou sans erreur, et dans toute la mesure permise par la loi, nous excluons les garanties implicites.</p>
    <h2>9. Suspension et résiliation</h2>
    <p>Nous pouvons suspendre ou fermer votre accès en cas de manquement grave à ces conditions, de défaut de paiement, de risque de sécurité ou de fraude, ou de violations répétées ou graves. À la fermeture d’un compte, ses données de jeu peuvent être supprimées.</p>
    <h2>10. Responsabilité</h2>
    <p>Dans la mesure permise par la loi, notre responsabilité totale est limitée aux sommes que vous avez payées au cours des 12 derniers mois, et nous ne sommes pas responsables des dommages indirects. Rien ne limite notre responsabilité en cas de fraude, de décès ou de blessure lorsque la loi l’interdit.</p>
    <h2>11. Droit applicable</h2>
    <p>Ces conditions sont régies par le droit français, sous réserve des droits impératifs dont vous bénéficiez dans votre pays de résidence.</p>
    <h2>12. Contact</h2>
    <p>Pour toute question, contactez {SELLER} : <ContactLink />.</p>
  </LegalPage>,
});
