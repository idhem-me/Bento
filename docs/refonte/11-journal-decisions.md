# Journal des décisions

Date de mise à jour : 17 novembre 2026. Source des validations : réponses explicites du propriétaire dans les conversations de cadrage et de validation des parcours.

## Décisions produit et organisation

| ID | Question / options étudiées | Recommandation ou arbitrage | Décision / statut | Conséquences attendues |
|---|---|---|---|---|
| D01 | Cible généraliste ou petits restaurants ? | Spécialiser pour réduire complexité ; marché plus étroit | Petits restaurants / Validé | Tester la valeur auprès d'un premier restaurateur possible |
| D02 | Vitrine, commande sans paiement, commande payée ? | Réduire au premier résultat utile | Vitrine/carte V1 ; commandes V2 / Validé | Pas de panier/paiement à construire en V1 |
| D03 | Stock chiffré ou disponibilité ? | Binaire, moins de travail de saisie | Disponible/épuisé / Validé ; traitement public initial remplacé par D17 | Initialement, épuisé visible et marqué, avec détail consultable |
| D04 | Carte seule ou site multipage ? | Page unique complète, maintenance simple | Carte + informations pratiques / Validé | Pas de constructeur de site |
| D05 | Tags seuls, filtres ou recherche ? | Filtres simples, moins de complexité qu'une recherche avancée | Catégories/tags/filtres / Validé | Liste et logique des filtres encore ouvertes ; exclusion allergènes non validée |
| D06 | Accompagnement, modèles, import ou saisie ? | Saisie guidée et aperçu | Autonomie avec tutoriel / Validé | Tester réussite sans intervention |
| D07 | FR seul, EN manuel, traduction automatique ? | La traduction répond au besoin touristique | Interface FR/EN, carte traduite automatiquement / Validé | Coût/qualité à vérifier ; autres langues préparées seulement |
| D08 | Traduction à approuver ou automatique ? | Proposition initiale d'aperçu/confirmation rejetée | Publication automatique + correction manuelle / Validé | Pas de validation anglaise obligatoire ; gestion des changements source ouverte |
| D09 | Formules descriptives ou configurateur ? | Description suffisante sans commande | Formules descriptives / Validé | Composition et prix lisibles |
| D10 | Personnalisation graphique ou expérience commune ? | L'UX prime sur esthétique et choix de design | Aucun réglage DA par restaurant / Validé | Ne pas reprendre éditeur de disposition/thèmes boutique |
| D11 | Facturation immédiate ou après usage ? | Tester socle avant offres avancées | Gratuit initial, facturation ultérieure / Validé | Abonnement/commission restent hypothèses ; commission V2 |
| D12 | Données, capacité, échéance ? | Déclaratif propriétaire | Aucun usage/donnée à reprendre ; pas d'échéance ; temps partiel et budget gratuit / Confirmé par déclaration | Inventaire à confirmer avant mise en service de la base neuve (D16) |
| D13 | Organisation documentaire ? | Dossier central + six profils + ADR | Plan documentaire autorisé / Validé | Documentation, pas autorisation de développer |
| D14 | Améliorer l'existant ou repartir à neuf ? | Préférence initiale progressive, puis arbitrage explicite propriétaire | Reconstruction avec reprise sélective / Validé, remplace recommandation initiale | Code historique référence uniquement ; stack neuve non décidée |
| D15 | Conserver Cursor/Claude/BMAD/skills hérités ? | Réduire consignes concurrentes | Retrait explicitement demandé / Validé et réalisé | .cursor, .claude, .agents, _bmad, CLAUDE.md, skills-lock.json supprimés ; historique Git conservé |
| D16 | Base et domaine de la V1 ? | Initialiser la base au début de H1 ; mettre le domaine en service après recette, avant le pilote | Base neuve et `bento.mtmd.fr` / Cibles validées par la demande du 14 novembre 2026 ; séquencement proposé | Stack, hébergement, éventuelle reprise et autorisations d'exécution à traiter aux jalons prévus |
| D17 | Que voit le client pour un plat disponible ou épuisé ? | Disponible : détail cliquable sans mention de disponibilité. Épuisé : visible avec ouverture désactivée, ou masqué, au choix du restaurateur | Validé le 16 novembre 2026 ; remplace le traitement public de D03 | Tester les deux modes, la remise en disponibilité et l'exclusion des plats masqués des filtres |
| D18 | O03 · Fournisseur et plafonds de traduction | Azure Translator F0 pour le pilote ; 15 000 caractères mensuels par restaurant, 1,5 million au total et alerte à 80 % | [Validé le 16 novembre 2026](adr/0002-traduction-fr-en.md) | Éligibilité, endpoint Europe et qualité à vérifier avant ouverture |
| D19 | O04 · Socle, implantation et publication | Next.js/Node, Supabase neuf, `apps/bento-v1/`, Hostinger si compatible et activation atomique de la version publique | [Validé le 16 novembre 2026](adr/0003-socle-v1.md) | Confirmer forfait, SMTP et sauvegarde ; création après GATE-DEV/H1-DB |
| D20 | O07 · Référence UI et recette du pilote | shadcn/ui Base UI/Nova, clair et sombre communs, cible WCAG 2.2 AA et usage exclusif des design tokens pour les styles | [Validé le 16 novembre 2026](06-design-system.md) | Revue des styles et recette manuelle et automatisée sur l'application ; objectifs de succès à préciser d'après le pilote |
| D21 | GATE-DEV · Autorisation du premier lot | Socle et migrations dans `apps/bento-v1/`, avec recette locale sur données fictives | [Autorisé le 16 novembre 2026](09-backlog-execution.md#lot-initial-proposé-pour-gate-dev) | Les parcours fonctionnels, le provisionnement et les actions distantes suivent leurs lots |
| D22 | H1-01 · Première publication et devise du pilote | Connexion locale, premier brouillon, aperçu privé et carte publique FR/EN ; prix en EUR | [Autorisé par le propriétaire](09-backlog-execution.md#h1-01-proposé--publier-un-premier-plat) | Recette intégrée locale avant validation du lot |
| D23 | H1-01 · Validation du premier parcours | Recette locale, Narrateur Windows et essai sur téléphone réalisés | Validé par le propriétaire le 17 novembre 2026 | Clôturer H1-01 à partir des preuves `0c852f2` et `0b5c9e7`. Préparer le prochain parcours. [Suivi Bento](../../SUIVI.md) |
| D24 | H1-02 · Portée et valeur initiale du choix d'affichage des plats épuisés | Réglage par restaurant commun à FR/EN, visible avec détail désactivé par défaut | Validé le 17 novembre 2026 ; développement et recette locale H1-02 autorisés | Tester les deux modes, bascule immédiate et retour à disponible. [Périmètre H1-02](09-backlog-execution.md#h1-02-proposé--mettre-à-jour-la-carte-pendant-le-service) |
| D25 | H1-02 · Validation de la gestion pendant le service | Recette locale et retour confirmant le fonctionnement de la carte sur téléphone | Validé par le propriétaire le 17 novembre 2026, avec demande de passer à la suite | Clôturer H1-02 à partir de `ae44605` et préparer le prochain parcours. [Suivi Bento](../../SUIVI.md) |
| D26 | H1-03 · Catalogue multi-plats et filtres | Réunir la saisie de catégories, plats et tags déclarés avec la consultation filtrée de la carte publiée | Périmètre proposé le 17 novembre 2026 | Autorisation locale à recueillir. Les règles alimentaires de PREP-02B s'appliquent. [Proposition H1-03](09-backlog-execution.md#h1-03-proposé--composer-et-filtrer-la-carte) |

[D14 : ADR de stratégie](adr/0001-reconstruction-selective.md). Les changements documentaires n'impliquent ni modification du produit ni correction des risques audités.

## Arbitrages PREP-02B

Validés par le propriétaire le 16 novembre 2026. Voir les [parcours](04-parcours-ux.md).

| ID | Décision validée | Autres options étudiées |
|---|---|---|
| O01 | Première publication explicite après aperçu. Prix et disponibilité d'un plat en ligne appliqués dès enregistrement, avec le comportement D17. Publication groupée du contenu éditorial | Publication automatique de tout changement ou action de publication pour chaque changement |
| O02 | Après modification et publication du français, garder l'anglais corrigé, le signaler à revoir et donner accès au français | Afficher le français en attendant une correction ou remplacer l'anglais corrigé par une nouvelle traduction automatique |
| O05 | Minimum publiable : nom du restaurant, catégorie avec un plat nommé et prix valide. Horaires et coordonnées facultatifs | Exiger des informations pratiques dès la première publication |
| O05 | Tags végétarien et végétalien déclarés par le restaurateur, combinés avec ET. Les formules restent consultables et la portée des filtres est indiquée | Combinaison OU ou choix unique |

## Décisions encore ouvertes

| ID | Question | Options / recommandation provisoire | Statut |
|---|---|---|---|
| O06 | Sort des routes historiques hors V1 | Nouveau déploiement minimal ; fermeture vérifiée des surfaces non nécessaires | À concevoir et autoriser |

## Arbitrages documentaires par rapport aux anciennes consignes

L'ancien AGENTS.md est récupérable dans le commit dde70cd96fb2c715d805be1c14f64172f2bfecb7. Les fichiers AUDIT.md, BACKLOG.md et les procédures existantes sont conservés sans modification.

- Le tableau Next.js 14 était contradictoire avec package.json (16.2.4) ; le guide actif décrit la version réellement déclarée.
- QR documenté côté serveur, mais composant observé côté navigateur ; démo documentée statique, mais source boutique possible.
- L'intention mono-boutique n'est pas une contrainte SQL démontrée.
- Anciennes palettes, grille 1/2/3 colonnes, style japonisant et instructions de panier ne deviennent pas les exigences V1.
- « Ne jamais modifier les primitives » devient : pas de modifications arbitraires ; extensions justifiées et validées, conformément à la mission shadcn.
- Les règles techniques historiques restent des repères de lecture, pas une obligation pour la stack cible non choisie.
- Les suppressions d'outillage héritées sont l'exception explicitement autorisée au périmètre documentaire initial ; aucun code applicatif n'a été supprimé.

## Format d'une nouvelle décision

Identifiant, date, question, constat/hypothèse, options avec avantages/inconvénients, recommandation, décision propriétaire, conséquences, statut (proposé/validé/remplacé), liens vers preuves et ADR. Pour une correction de décision, garder l'ancienne et indiquer ce qui la remplace.
