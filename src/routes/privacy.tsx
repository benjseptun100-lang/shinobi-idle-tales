import { createFileRoute } from '@tanstack/react-router';
import { LegalPage, SELLER, ContactLink } from '@/components/legal-page';

export const Route = createFileRoute('/privacy')({
  head: () => ({ meta: [{ title: 'Politique de confidentialité · Shinobi - Idle Chronicles' }, { name: 'description', content: 'Comment Shinobi - Idle Chronicles collecte et protège vos données personnelles.' }, { property: 'og:title', content: 'Confidentialité · Shinobi - Idle Chronicles' }, { property: 'og:description', content: 'Données des joueurs et aide VIP : la politique de Help4us.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: () => <LegalPage title="Politique de confidentialité" updated="3 décembre 2026">
    <h2>1. Responsable du traitement</h2>
    <p>{SELLER} est responsable du traitement de vos données personnelles collectées via Shinobi - Idle Chronicles. Nous décidons pourquoi et comment ces données sont utilisées.</p>
    <h2>2. Données collectées et finalités</h2>
    <ul>
      <li><strong>Compte</strong> : adresse e-mail, identifiants de connexion (ou identité Google si vous l’utilisez). Finalité : créer et sécuriser votre compte. Base légale : exécution du contrat.</li>
      <li><strong>Progression de jeu</strong> : ressources, ninjas, profil (nom de code, titre), guilde et contributions, annonces du marché. Finalité : fournir le jeu et synchroniser vos sauvegardes. Base légale : exécution du contrat.</li>
      <li><strong>Données de sécurité</strong> : sauvegardes refusées et chiffres en cause. Finalité : prévenir la triche et la fraude. Base légale : intérêt légitime. Ces refus peuvent être résumés automatiquement par un service d’IA, consulté uniquement par les administrateurs.</li>
      <li><strong>Abonnement</strong> : statut et identifiants d’abonnement transmis par Paddle. Finalité : accorder les avantages VIP. Base légale : exécution du contrat.</li>
      <li><strong>Aide VIP</strong> : les questions et l’historique de votre conversation sont transmis à AI Gateway pour répondre à partir des tarifs et conditions. Base légale : exécution du contrat. Le jeu ne sauvegarde pas ces conversations en base ; elles restent dans la session ouverte. Les prestataires d’IA peuvent appliquer leurs propres durées de conservation. Les demandes de contact sont préparées en brouillon et ne sont pas envoyées automatiquement.</li>
      <li><strong>Utilisation et appareil</strong> : statistiques de visite décrites ci-dessous. Finalité : améliorer le jeu et corriger les erreurs. Base légale : intérêt légitime.</li>
    </ul>
    <h2>3. Stockage sur votre appareil</h2>
    <p>Le jeu enregistre votre progression dans le stockage local de votre navigateur, et, si vous êtes connecté, les informations qui maintiennent votre session. Ces données restent sur votre appareil.</p>
    <h2>4. Statistiques de visite</h2>
    <p>Nous utilisons les statistiques de Lovable. Elles n’utilisent aucun cookie, ne stockent rien sur votre appareil, ne conservent pas les adresses IP et ne vous identifient pas. Lovable collecte ces données pour nous. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">La politique de confidentialité de Lovable</a> explique comment elle les traite.</p>
    <p>Elles enregistrent les pages visitées, la provenance des visiteurs, leur pays, navigateur, système d’exploitation et type d’appareil, la durée de visite, la vitesse de chargement, les erreurs, les clics et certaines actions dans le jeu. Les données détaillées sont conservées 90 jours et les résumés quotidiens un an.</p>
    <p>Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre navigateur envoie un signal Global Privacy Control. Nous comptons des statistiques de visite de base pour chaque visiteur : pages visitées, temps passé, vitesse des pages et erreurs. Cela n’utilise aucun cookie et ne vous identifie pas.</p>
    <h2>5. Cookies</h2>
    <p>Notre hébergeur dépose un seul cookie strictement nécessaire. Il garantit que chaque page chargée provient de la même version du site. Il ne contient aucune information sur vous et expire sous 7 jours. Nous n’utilisons pas de cookies publicitaires.</p>
    <h2>6. Destinataires</h2>
    <ul>
      <li>Prestataires techniques : hébergement et base de données (Lovable Cloud), statistiques (Lovable), polices d’écriture (Google Fonts, qui reçoit l’adresse IP de votre navigateur), connexion Google si vous la choisissez, et AI Gateway et ses fournisseurs de modèles pour l’aide VIP et les résumés des refus de sauvegarde.</li>
      <li>Paddle, notre marchand officiel (Merchant of Record), pour la vente, la gestion des abonnements, les paiements, la conformité fiscale et la facturation.</li>
      <li>Nos conseillers professionnels (juridiques, comptables).</li>
      <li>Les autorités, lorsque la loi l’exige.</li>
    </ul>
    <p>Les autres joueurs connectés peuvent voir le nom de votre guilde, ses membres et vos annonces du marché.</p>
    <h2>7. Transferts internationaux</h2>
    <p>Certains prestataires peuvent traiter des données hors de l’Union européenne. Dans ce cas, nous nous appuyons sur des garanties appropriées, comme les clauses contractuelles types de la Commission européenne ou des décisions d’adéquation.</p>
    <h2>8. Conservation</h2>
    <p>Nous conservons les données de compte et de jeu tant que votre compte est actif, puis les supprimons ou les anonymisons lorsqu’elles ne sont plus nécessaires. Les refus de sauvegarde sont conservés le temps nécessaire à la lutte contre la triche.</p>
    <h2>9. Vos droits</h2>
    <p>Conformément au RGPD, vous pouvez accéder à vos données, les rectifier, les effacer, en limiter le traitement, les recevoir dans un format portable, vous opposer à leur traitement et retirer votre consentement. Nous répondons sous un mois. Vous pouvez aussi déposer une plainte auprès de la CNIL ou de votre autorité de contrôle.</p>
    <h2>10. Sécurité</h2>
    <p>Nous appliquons des mesures techniques et organisationnelles adaptées : chiffrement des échanges, contrôle d’accès strict à chaque donnée, vérification côté serveur des sauvegardes.</p>
    <h2>11. Contact</h2>
    <p>Pour exercer vos droits, contactez {SELLER} : <ContactLink />.</p>
  </LegalPage>,
});
