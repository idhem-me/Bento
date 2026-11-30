# Journal des décisions

Date de mise à jour : 23 novembre 2026. Source des validations : réponses du propriétaire dans les conversations de cadrage et de validation des parcours.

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
| D19 | O04 · Socle, implantation et publication | Next.js/Node, Supabase neuf, `apps/bento/`, Hostinger si compatible et activation atomique de la version publique | [Validé le 16 novembre 2026](adr/0003-socle-v1.md) | Confirmer forfait, SMTP et sauvegarde ; création après GATE-DEV/H1-DB |
| D20 | O07 · Référence UI et recette du pilote | shadcn/ui Base UI/Nova, clair et sombre communs, cible WCAG 2.2 AA et usage exclusif des design tokens pour les styles | [Validé le 16 novembre 2026](06-design-system.md) | Revue des styles et recette manuelle et automatisée sur l'application ; objectifs de succès à préciser d'après le pilote |
| D21 | GATE-DEV · Autorisation du premier lot | Socle et migrations dans `apps/bento/`, avec recette locale sur données fictives | [Autorisé le 16 novembre 2026](09-backlog-execution.md#lot-initial-proposé-pour-gate-dev) | Les parcours fonctionnels, le provisionnement et les actions distantes suivent leurs lots |
| D22 | H1-01 · Première publication et devise du pilote | Connexion locale, premier brouillon, aperçu privé et carte publique FR/EN ; prix en EUR | [Autorisé par le propriétaire](09-backlog-execution.md#h1-01-proposé--publier-un-premier-plat) | Recette intégrée locale avant validation du lot |
| D23 | H1-01 · Validation du premier parcours | Recette locale, Narrateur Windows et essai sur téléphone réalisés | Validé par le propriétaire le 17 novembre 2026 | Clôturer H1-01 à partir des preuves `0c852f2` et `0b5c9e7`. Préparer le prochain parcours. [Suivi Bento](../../SUIVI.md) |
| D24 | H1-02 · Portée et valeur initiale du choix d'affichage des plats épuisés | Réglage par restaurant commun à FR/EN, visible avec détail désactivé par défaut | Validé le 17 novembre 2026 ; développement et recette locale H1-02 autorisés | Tester les deux modes, bascule immédiate et retour à disponible. [Périmètre H1-02](09-backlog-execution.md#h1-02-proposé--mettre-à-jour-la-carte-pendant-le-service) |
| D25 | H1-02 · Validation de la gestion pendant le service | Recette locale et retour confirmant le fonctionnement de la carte sur téléphone | Validé par le propriétaire le 17 novembre 2026, avec demande de passer à la suite | Clôturer H1-02 à partir de `ae44605` et préparer le prochain parcours. [Suivi Bento](../../SUIVI.md) |
| D26 | H1-03 · Catalogue multi-plats et filtres | Réunir la saisie de catégories, plats et tags déclarés avec la consultation filtrée de la carte publiée | Développement et recette locale autorisés le 17 novembre 2026 | Les règles alimentaires de PREP-02B s'appliquent. [Périmètre H1-03](09-backlog-execution.md#h1-03-proposé--composer-et-filtrer-la-carte) |
| D27 | H1-04 · Saisie et publication des formules | Nom, prix et texte multiligne pour la composition et les choix. La publication groupée conserve la cohérence du prix et de la composition. Une saisie par groupes de choix faciliterait le réemploi, avec plus de champs et de validations. | Validé le 20 novembre 2026 ; développement et recette locale autorisés | Les formules restent visibles sous filtrage conformément à PREP-02B. [Périmètre H1-04](09-backlog-execution.md#h1-04-proposé--présenter-les-formules-de-la-carte) |
| D28 | H1-03 · Validation du catalogue et des filtres | Recette SQL, Auth/PostgREST, Chromium, téléphone et Narrateur Windows réalisée | Validé le 20 novembre 2026, en réponse à la demande de validation de H1-03 et de démarrage de H1-04 | Clôturer H1-03 à partir des preuves du [suivi](../../SUIVI.md) |
| D29 | Fréquence des essais au Narrateur et sur téléphone | Cibler les essais manuels sur les usages affectés et couvrir les parcours complets en recette intégrée avant le pilote | Le propriétaire demande le 20 novembre 2026 de cesser ces essais systématiques à chaque tâche | Sélectionner les contrôles dans la [matrice de recette](06-design-system.md#matrice-de-recette) selon le changement et les preuves existantes |
| D30 | H1-04 · Validation des formules descriptives | Recette locale et essai sur téléphone confirmés | Validé par le propriétaire le 20 novembre 2026 | Clôturer H1-04 à partir des preuves du [suivi](../../SUIVI.md) |
| D31 | H1-05 · Traduction et correction de la carte | Versionner les textes éditoriaux, publier automatiquement l'anglais associé et préserver les corrections | Développement et recette sur Supabase local avec fournisseur simulé autorisés le 20 novembre 2026 | Les règles O02 et D18 s'appliquent. La recette fournisseur relève d'une autorisation distincte. [Périmètre H1-05](09-backlog-execution.md#h1-05-proposé--traduire-et-corriger-la-carte) |
| D32 | H1-06 · Informations pratiques et partage | Horaires hebdomadaires structurés dans le fuseau du restaurant, coordonnées facultatives et copie du lien de la carte publiée. Une saisie libre serait plus rapide à ajouter et rendrait les services coupés, les jours fermés et les libellés FR/EN plus difficiles à traiter de façon cohérente. | Développement et recette sur Supabase local autorisés le 20 novembre 2026 | Prévoir les fermetures exceptionnelles, les photos et le QR dans des périmètres distincts. [Périmètre H1-06](09-backlog-execution.md#h1-06-proposé--informations-pratiques-et-partage) |
| D33 | H1-05 · Validation du parcours de traduction et de correction | Recette intégrée locale avec traduction simulée | Validé par le propriétaire le 20 novembre 2026 | Clôturer H1-05 à partir des preuves du [suivi](../../SUIVI.md). La recette Azure relève d'une autorisation distincte. |
| D34 | H1-06 · Validation des informations pratiques et du partage | Recette locale réussie sur Supabase et Chromium | Validé le 21 novembre 2026, par la demande de poursuivre après soumission du lot | Clôturer H1-06 à partir des preuves du [suivi](../../SUIVI.md). |
| D35 | H1-07 · Photos du restaurant et des plats | Une photo facultative du restaurant et une par plat pour commencer. Une galerie demanderait en plus des choix d'ordre et de navigation. Stocker les fichiers en privé et servir les seules références actives. | Développement et recette sur Supabase local autorisés le 21 novembre 2026, par la demande de poursuivre après soumission du périmètre. | Vérifier le cloisonnement du stockage, le retrait et les cartes sans image selon le [périmètre H1-07](09-backlog-execution.md#h1-07-proposé--photos-du-restaurant-et-des-plats). |
| D36 | H1-07 · Validation des photos | Recette locale Supabase, Storage et Chromium réussie | Validé le 21 novembre 2026, par la demande de poursuivre après soumission du lot | Clôturer H1-07 à partir des preuves du [suivi](../../SUIVI.md). |
| D37 | H1-08 · Accès au compte restaurateur | Ajouter l'inscription confirmée par e-mail et la récupération du mot de passe. Supabase Auth et Mailpit permettent de vérifier le parcours local avant l'arbitrage sur les inscriptions du pilote. | Développement et recette sur Supabase local avec Mailpit autorisés le 21 novembre 2026, par la demande de poursuivre après soumission du périmètre. | Adapter les fixtures aux confirmations et préparer l'envoi réel dans un lot distinct. [Périmètre H1-08](09-backlog-execution.md#h1-08-proposé--inscription-et-récupération-de-compte-restaurateur). |
| D38 | H1-08 · Validation de l'accès restaurateur | Recette locale Auth, Mailpit et Chromium réussie | Validé le 21 novembre 2026, par la demande de passer à l'étape suivante après soumission du lot | Clôturer H1-08 à partir des preuves du [suivi](../../SUIVI.md). Le SMTP et les inscriptions du pilote restent à autoriser. |
| D39 | H1-09 · Recette Azure Translator | Préparer l'adaptateur en local et vérifier, si une ressource F0 autorisée est disponible, le point d'accès Europe et la qualité sur le seul corpus fictif | Développement et recette locale autorisés le 23 novembre 2026. Appels réels à autoriser séparément. | Conserver les plafonds et le fournisseur retenus en D18. [Périmètre H1-09](09-backlog-execution.md#h1-09-proposé--vérifier-la-traduction-avec-azure-translator). |
| D40 | H1-09 · Validation de la partie locale | Adaptateur et traitement vérifiés sur Supabase local avec réponses simulées | Partie locale validée le 23 novembre 2026 par la demande de continuer après soumission de la recette. | Vérifier F0, le point d'accès Europe et la qualité après autorisation de l'essai. [Recette fournisseur](13-traduction-fr-en.md#recette-fournisseur-h1-09). |
| D41 | H1-09 · Report de la recette Azure | Le propriétaire indique ne pas disposer de compte Azure et reporte cette étape jusqu'à la génération de revenus. | Report décidé le 23 novembre 2026. Le choix Azure de D18 reste la cible de la future recette fournisseur. | Le pilote sans traduction automatique reste à arbitrer. [Options de pilote](14-pilote-et-mise-en-service.md#traduction-avant-le-pilote). |
| D42 | H1-REC · Anglais manuel pour le pilote | Le restaurateur saisit et corrige les textes EN. Les champs non traduits restent lisibles en français. Azure est reporté selon D41. | Validé le 23 novembre 2026 par la demande d'enchaîner après présentation de l'option. | Vérifier le parcours local et obtenir la validation de mise en service après la recette intégrée. [Périmètre pilote](14-pilote-et-mise-en-service.md#traduction-avant-le-pilote). |
| D43 | H1-REC · État de la traduction dans la gestion | Afficher les champs EN à traduire manuellement et rendre la demande automatique indisponible dans ce mode. | Ajustement local autorisé par le propriétaire après présentation du périmètre. | Le mode manuel est le défaut du serveur. Le mode automatique reste activable pour la recette simulée. [Périmètre H1-REC](09-backlog-execution.md#h1-rec-proposé--clarifier-langlais-manuel-dans-la-gestion). |
| D44 | H1-REC · Validation de l'anglais manuel | La recette locale et le retour du propriétaire confirment le repli FR et le filtre Vegetarian sur la carte EN. | Validé le 25 novembre 2026 par le retour « yes c ok » au scénario demandé. | Préparer le lot Auth/Storage avant la recette hébergée. [Suivi](../../SUIVI.md). |
| D45 | H1-HOST · Préparation Auth et Storage | Autoriser un projet Supabase de recette et une origine HTTPS explicites, avec les clés privilégiées côté serveur. Préserver Supabase et Mailpit locaux. | Développement et vérification locale autorisés le 25 novembre 2026 par la demande de passer au lot suivant. | La répétition hébergée reste soumise à autorisation. [Configuration H1-HOST](../../apps/bento/README.md#h1-host--comptes-et-photos-en-recette-hébergée). |
| D46 | Données de départ Bento V1 | Partir sur une base neuve, sans reprise des photos ni des données historiques. | Validé par le propriétaire le 25 novembre 2026. | Confirmer la cible avant toute initialisation. [Inventaire de l'archive](12-permissions-et-inventaire.md#archive-storage-transmise-le-25-novembre-2026). |
| D47 | Nom du sous-projet et schéma de recette hébergée | Renommer le dossier et le paquet npm en Bento. Appliquer les neuf migrations au projet Supabase neuf et lié. | Autorisé par le propriétaire le 25 novembre 2026. | Configurer l'origine HTTPS et le SMTP avant la répétition. [Suivi](../../SUIVI.md). |
| D48 | Recette hébergée sans surcoût | Utiliser le sous-domaine inclus `recette-bento.mtmd.fr` et la boîte `bento@mtmd.fr` dans le quota e-mail existant. Configurer Supabase Auth sur le projet de recette lié. | Autorisé par le propriétaire le 25 novembre 2026 à condition d'utiliser les services inclus. | Saisir les deux secrets dans les formulaires prévus, appliquer les modèles bilingues, tester le SMTP et déployer la recette. [Configuration](../../apps/bento/README.md#h1-host--comptes-et-photos-en-recette-hébergée). |
| D49 | Projet Supabase neuf pour le pilote | Créer `bento-pilote` séparé de la recette dans l'organisation Free et appliquer les neuf migrations sur la base vide. | Autorisé explicitement par le propriétaire le 25 novembre 2026, uniquement sans surcoût. Créé et vérifié en `eu-west-1`. | Les réglages Auth, l'hébergement et la mise en service suivent H1-DOM. [Résultats](../../SUIVI.md#2026-11-25--h1-dom--projet-supabase-pilote-initialisé). |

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

## D50 — Priorité UX/UI avant pilote

Ordre de travail validé par le propriétaire le 25 novembre 2026. H1-DOM est suspendu. Le [plan UX/UI](15-plan-ux-ui.md) prépare la réception du Figma. Les choix visuels et les lots applicatifs restent à valider.

## D51 — Typographie et accent de la carte

**30 novembre · Orientation demandée, réalisation à examiner.** Le propriétaire retient Apple HIG comme référence d’usage, Uber pour la sobriété et Wise pour les cartes et le mouvement. Une commande d’apparence explicite est demandée dans le playground. La surface sauge et les valeurs de mouvement du [référentiel](06-design-system.md) sont des choix de réalisation soumis à la revue visuelle.

**Révision propriétaire** · Inter remplace Instrument Sans comme police globale. Les CTA occupent la pleine largeur de leur conteneur. Le playground doit exposer les composants isolés, les sélecteurs personnalisés et les compositions mobiles. La validation du rendu reste ouverte.

**Base validée le 27 novembre 2026.** Le propriétaire autorise son application au DS partagé et demande des micro-animations. Le lot local couvre la police, les couleurs, la pression des boutons, les filtres et l’ouverture du détail. La revue du rendu demeure ouverte.

27 novembre 2026 · **Proposé**. Le propriétaire demande une base neutre, un CTA accentué, des bordures discrètes et deux thèmes. Instrument Sans et le bleu adapté par thème sont proposés pour la revue de la carte et du formulaire. Le rôle des contrôles reste identifiable au clavier et au tactile dans la spécification. Rendu et décision propriétaire à confirmer. [Benchmark et tokens](06-design-system.md)
