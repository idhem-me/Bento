# Parcours et architecture de l'information

Statut : proposition de conception, non maquettes approuvées. Les capacités viennent du [cadrage validé](01-cadrage-produit.md).

## Principes

Une présentation commune, aucune décision de design pour le restaurateur. Priorité à la tâche, au vocabulaire courant et à la visibilité du résultat. Les réglages techniques ne doivent pas apparaître dans le parcours. La carte reste lisible sans image et sans interaction superflue.

## Information proposée

- Public : identité/informations pratiques, catégories, filtres, plats, formules, langue.
- Restaurateur : progression de création, carte, disponibilités, informations du restaurant, traductions, aperçu/partage, compte.
- Administration : besoins minimum à définir ; ne pas recopier tout l'ancien back-office.

## Parcours à concevoir et valider

| Parcours | Résultat attendu | États et décisions à préciser |
|---|---|---|
| Inscription → restaurant | Reprendre sans perdre les informations | Confirmation email, session expirée, champs nécessaires |
| Première catégorie → premier plat | Comprendre la saisie via un aperçu | Carte vide, prix invalide, photo absente, erreur de sauvegarde |
| Préparer → publier | Savoir ce qui devient visible | Brouillon/publication et critères minimum ouverts |
| Actualiser la carte | Modifier prix et disponibilité rapidement | Enregistrement, erreur, concurrence entre onglets |
| Traduction automatique | Anglais publié sans validation obligatoire | En cours, échec, quota, langue source indisponible |
| Correction manuelle | Modifier l'anglais sans difficulté | Changement du français après correction : décision ouverte |
| Partage | Accéder au lien et au QR de sa carte | Slug modifié, lien invalide, téléchargement |
| Consultation | Lire prix, descriptions, tags et formules | Longs textes, pas de photo, catégories vides |
| Filtrage | Comprendre les choix et résultats | Plusieurs filtres, aucun résultat, réinitialisation |
| Plat épuisé | Comprendre indisponibilité sans perdre les détails | Texte explicite, contraste maintenu, détail accessible |
| Langue/informations | Lire la carte et trouver horaires/contact | Traduction absente et fermeture exceptionnelle |

## Critères UX proposés

Le guide doit annoncer progression et prochaine action, permettre de revenir et distinguer sauvegarde et publication. Les erreurs sont proches des champs et récupérables. Un état vide guide vers une action utile ; une panne ne doit pas se présenter comme une carte vide.

Sur mobile : contenu prioritaire visible, contrôles tactiles utilisables, pas de débordement, navigation claire. Au clavier : ordre logique, focus visible, accès aux détails et filtres. Une carte épuisée n'est pas un contrôle désactivé empêchant la lecture.

Les formules restent descriptives, sans choix de panier. La recherche textuelle avancée ne fait pas partie du MVP.

## Livrable suivant et jalon

Produire une représentation des parcours et des maquettes fonctionnelles pour restaurateur/client, puis vérifier scénarios FR/EN, clair/sombre, mobile/ordinateur, chargement/erreur/vide. Faire valider les comportements avant habillage détaillé ou développement. [Matrice de validation](10-risques-et-validation.md).
