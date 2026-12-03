# Suivi des sauvegardes et de la base

## Collecte
- Une collecte SQL quotidienne à **02:00 UTC**, sans appel HTTP ni IA, active dès le 3 décembre 2026. Premier relevé enregistré à 08:50 UTC.
- Aucun compteur ajouté à chaque sauvegarde ; la fenêtre de récupération de trois secondes et les validations restent inchangées.
- Un seul relevé par date UTC, même si la collecte est relancée. Pas de suppression automatique des relevés ; affichage limité aux 31 derniers.
- Consultation dans **Espace → Administration → Suivi de la base**, réservée aux administrateurs par contrôle serveur et politique de lecture Cloud.

## Ce qui est mesuré
Compteurs cumulés PostgreSQL d’insertions/mises à jour de `game_progress`, insertions dans le journal de refus, transactions, blocs lus et en cache ; taille de la base et des sauvegardes ; connexions à l’instant du relevé.

Les différences utilisent l’intervalle réellement écoulé. Le premier intervalle est partiel. Une collecte manquée produit un intervalle plus long, pas une journée fictive. Un redémarrage, une remise à zéro globale ou un compteur décroissant invalide la comparaison. Une remise à zéro isolée d’une table suivie d’un dépassement du compteur précédent n’est pas détectable avec ces statistiques ; conserver cette réserve dans toute analyse. Les compteurs peuvent inclure des opérations annulées et ne prouvent pas le nombre de sauvegardes acceptées. Preview et site publié partagent la même base.

Le suivi crée une petite écriture quotidienne et peut réveiller la base une fois par jour. Les heures actives et l’effet de cette collecte doivent donc aussi être comparés. Les relevés ne mesurent ni CPU, ni heures-instance, ni stockage alloué, ni crédits débités.

## Référence de crédits enregistrée avant la collecte
Source : consultation autorisée de l’usage du projet, le **3 décembre 2026 à 08:49 UTC**.
Fenêtre d’enregistrement : **20 novembre 2026 00:00 UTC → 3 décembre 2026 08:49 UTC**, incluant une journée partielle ; l’enregistrement peut être retardé.

| Poste | Quantité enregistrée | Crédits demandés |
| --- | ---: | ---: |
| Base pico | 2,35 heures-instance | 0,181935121 |

Dernière écriture enregistrée de ce poste : 3 décembre 03:27 UTC. Aucune quantité de stockage de base n’est disponible dans ce résultat. Cette référence ne constitue ni une facture, ni un avant/après comparable à elle seule. Aucun gain de crédits n’est encore mesuré.

## Vérification hebdomadaire
1. Attendre au moins deux relevés ; vérifier leur fraîcheur et les différences d’opérations par heure. Une baisse sous moindre fréquentation n’est pas une économie attribuable à la déduplication.
2. Comparer deux semaines **complètes**, de même durée, dans **Paramètres → Plans et usage des crédits → Détails d’usage**, pour ce projet : heures-instance, crédits demandés de la base et stockage alloué si disponible. L’interface de jeu n’a pas d’accès automatique à ces données de facturation ; cette comparaison reste manuelle ou se fait lors d’une nouvelle analyse autorisée.
3. Conserver les volumes de jeu comparables et séparer preview, tests et production lorsque des données d’activité indépendantes sont disponibles. Les relevés seuls ne donnent pas le nombre de joueurs actifs.
4. Attendre l’ingestion de l’usage avant de conclure. Moins d’opérations n’implique pas automatiquement moins d’heures facturées ; ne pas réduire la taille ou interrompre la base sans une décision séparée.

## Vérifier dans le preview
Avec le compte administrateur connecté, ouvrir **Espace**, puis le suivi et **Actualiser les relevés**. La référence apparaît immédiatement ; les premières différences apparaîtront après la prochaine collecte. Un joueur ordinaire ne doit voir ni ce suivi ni ses données. Une erreur de lecture affiche une erreur, jamais une économie de zéro.