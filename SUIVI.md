# Suivi Bento — reprise de conversation

Dernière mise à jour : 30 novembre 2026 (Europe/Paris).

Ce fichier est le point d'entrée opérationnel : plan global, tâches, prochaine action et journal des sessions. Le [cadrage](docs/refonte/01-cadrage-produit.md) définit le produit ; le [journal des décisions](docs/refonte/11-journal-decisions.md) conserve les arbitrages ; le [backlog](docs/refonte/09-backlog-execution.md) détaille les tâches. Ne pas maintenir plusieurs listes de statuts concurrentes.

## État actuel

- **Objectif** : carte numérique FR/EN pour petits restaurants, UX prioritaire, responsive et accessible, sans personnalisation graphique.
- **Stratégie validée** : reconstruction à neuf avec récupération sélective de code/logique utile.
- **Phase** : sous-projet `apps/bento/` et schéma V1 initialisé sur le projet Supabase de recette lié. Code historique conservé comme référence.
- **Autorisé actuellement** : H1-DB, H1-01 à H1-09, H1-REC, H1-HOST local, initialisation du projet de recette (D47), expéditeur et déploiement de recette sans surcoût (D48). Prix en EUR pour le pilote. Azure reporté (D41). La mise en ligne du pilote relève de H1-DOM.
- **Dernier lot vérifié** : H1-HOST. Auth par e-mail, publication FR/EN et cycle d'une photo de restaurant vérifiés sur la recette HTTPS.
- **Git** : changements H1-03 à H1-HOST dans l'arbre local sur `6857bdf`. Référence de suivi locale `origin/main` à `8ced5cc`.

## Point de reprise

EN ATTENTE DE VALIDATION VISUELLE · Profils mobile et bureau mémorisés indépendamment. Chromium confirme mobile L et bureau S après redimensionnement, rechargement et passage par l’aperçu mobile ; cible ≥ 44 px et saisie 16 px en aperçu compact. Build réussi, lint sans erreur (39 avertissements préexistants).

EN ATTENTE DE VALIDATION VISUELLE · Densité S aérée via les tokens partagés. Chromium a mesuré 6 px entre libellé et champ, 10 px entre contrôles et 14 px de padding horizontal des champs à 320 et 1062 px, contre 8/12/16 en M. Aucun débordement horizontal. Build réussi, lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Typographie et espacements S/M/L reliés aux tokens partagés. Chromium a mesuré les libellés, les boutons, la saisie, les options du select ouvert et l’écart libellé/champ dans les trois tailles à 320 et 1062 px ; aucun débordement horizontal. Build réussi, lint sans erreur (39 avertissements préexistants).

30 novembre · EN ATTENTE DE VALIDATION VISUELLE · Tokens de surfaces, ombres, rayons et mouvement revus. La carte de formule du catalogue illustre le détail animé. Commande Système/Clair/Sombre visible et partageable. Chromium a vérifié les deux choix forcés et le retour au système, les portails du select et du panneau, la carte et l’absence de débordement à 320 et 1062 px. Build Webpack et TypeScript réussis ; lint sans erreur, 39 avertissements préexistants. Prochaine action : revue visuelle propriétaire.

EN ATTENTE DE VALIDATION VISUELLE · Bouton Accent appliqué à la publication et présenté dans Actions. Chromium confirme la correspondance du fond aux tokens repos, survol et pression en clair et sombre, ainsi que le retour de démonstration. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Les quatre variantes de boutons sont dans Actions. Chromium à 320 px confirme les couleurs du primaire en clair/sombre, la pleine largeur, les cibles de 44 px minimum, le lien et l’action ghost. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Chromium mesure −2 px entre chaque paire d’onglets de la barre flottante à 320 px, à 1062 px et en aperçu mobile. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Intervalles de la barre basse mesurés dans Chromium : 2 px sur mobile et en aperçu mobile, 6 px sur bureau. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Barre flottante avec 2 px de padding sur les quatre côtés. Les quatre destinations ont le même padding actif et inactif. Chromium a confirmé la stabilité des positions et largeurs à chaque sélection à 320, 390 et 1062 px. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Barre à 8 px de padding sur les quatre côtés. Sélection à 16/20 px de padding horizontal sur mobile/bureau, libellé neutre et icône accentuée. Chromium confirme un retrait identique en haut et aux extrémités (9 px bord inclus) sur Actions et Navigation, en anglais à 320 px sombre et 1062 px clair. Build réussi.

EN ATTENTE DE VALIDATION VISUELLE · Padding horizontal actif augmenté de 4 px par côté. Chromium confirme 12 px à 320 px et 16 px à 1062 px, dimensions et position de barre stables au changement de section. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Barre flottante avec 8 px de padding intérieur, 4 px entre destinations sur mobile et 8 px sur bureau. Chromium confirme une largeur de 287 px à 320 px et 331 px à 1062 px. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Barre basse flottante centrée en largeur intrinsèque. Chromium a mesuré 267 × 54 px et 12 px sous la barre aux largeurs 320 et 1062 px. Sa position reste identique après activation des quatre destinations. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Navigation en largeur intrinsèque. À 1062 × 893 px, Chromium mesure quatre libellés sur une ligne (70, 75, 54 et 90 px avec padding) et confirme l’alignement de la pilule après glissement sur Navigation. Build et lint sans erreur.

EN ATTENTE DE VALIDATION VISUELLE · Onglets Aperçu/Détails, tailles et navigation du catalogue partagent une pilule active à glissement de 180 ms. Essais Chromium réussis à 320 et 1062 px, clavier et préférence de mouvement réduit vérifiés, sans débordement. Build Webpack et TypeScript réussis, lint sans erreur (39 avertissements préexistants). Revue dans la section Navigation.

EN ATTENTE DE VALIDATION VISUELLE · Double chevron corrigé et paddings des champs augmentés via tokens. Chromium confirme le chevron unique à l’ouverture et les espacements horizontaux 12/16/20 px dans les trois tailles en clair à 320 px et en sombre à 1024 px. Build Webpack et TypeScript réussis, lint sans erreur (39 avertissements existants). Prochaine action : revue des champs du playground.

EN ATTENTE DE VALIDATION VISUELLE · Catalogue de composants disponible sur `/fr/playground?view=mobile`. Inter globale, CTA pleine largeur, select et calendrier personnalisés, panneau inférieur et navigation basse. Sauvegarde locale avant travaux : `9959506`. Les sélecteurs du formulaire d’informations pratiques utilisent le composant partagé. Build Webpack et TypeScript réussis, lint sans erreur (39 avertissements préexistants). Chromium a vérifié sélection, date au clavier, application des filtres du panneau, ancres, chargement d’Inter et largeur du CTA, en FR clair à 320 px et EN sombre à 1000 px. Prochaine action : revue visuelle propriétaire sur le catalogue.

27 novembre · EN ATTENTE DE VALIDATION VISUELLE · Catalogue local accessible via `/fr/playground?view=mobile`. Neuf exemples de gestion et de compte dépliés, choix radio et partage visibles. Chromium a mesuré les labels et légendes à 13 px / graisse 400 et confirmé l’absence de débordement en FR clair à 320 px et EN sombre à 390 px. Sur bureau à 1280 px la vue de revue mesure 390 px. Build Webpack réussi, lint sans erreur, 39 avertissements préexistants. Prochaine action : revue propriétaire.

27 novembre · EN ATTENTE DE VALIDATION VISUELLE · Trois densités intégrées et comparables dans la section Composants du playground. Mesures Chromium des boutons et sélecteurs : 32/40/48 px sur bureau, 44/44/48 px sur mobile tactile simulé. CTA à 14 px, retraits des chevrons à 12/16/20 px. Bascule de densité vérifiée dans la gestion, FR clair et EN sombre sans débordement aux largeurs testées. Build Webpack réussi, lint sans erreur (39 avertissements préexistants). Prochaine action : revue du rendu avec le propriétaire.

**H1-UX/UI — revue de direction artistique.** Le 27 novembre, benchmark Uber Base, Apple HIG et Radix Colors intégré au [référentiel Bento](docs/refonte/06-design-system.md), avec tokens proposés et calculs de contraste au repos. Prochaine action : examiner carte et formulaire en clair/sombre avec le propriétaire. Inventaire du Figma à sa réception, puis validation du premier lot.

**H1-DOM suspendu à la demande du propriétaire.** H1-HOST terminé, restauration locale vérifiée et base pilote initialisée (D49). À la reprise, retrouver sauvegardes, Auth et hébergement dans le [dossier pilote](docs/refonte/14-pilote-et-mise-en-service.md).

## Plan global et file de travail

Statuts : À FAIRE · PRÊTE · EN COURS · EN ATTENTE DE VALIDATION · BLOQUÉE · TERMINÉE. TERMINÉE nécessite des preuves adaptées ; un document proposé n'est pas un choix validé.

| ID | Travail | Statut | Dépendance / preuve ou prochaine condition |
|---|---|---|---|
| BASE-01 | Cloner et identifier l'existant | TERMINÉE | main, dde70cd, historique conservé |
| DISC-01 | Audit statique initial | TERMINÉE | [Rapport](docs/refonte/02-audit-existant.md) ; contrôles réels restent ouverts |
| DEFINE-01 | Cible, MVP et stratégie | TERMINÉE | [Décisions](docs/refonte/11-journal-decisions.md) ; règles détaillées non couvertes |
| DOC-01 | Organisation et profils | TERMINÉE | Dossier refonte ; contrôles documentaires effectués |
| CLEAN-01 | Retirer Cursor/Claude/BMAD/skills hérités | TERMINÉE | Suppressions autorisées, code applicatif conservé |
| LOG-01 | Installer ce suivi et protocole de reprise | TERMINÉE | SUIVI.md et consignes reliées ; liens et diff vérifiés |
| PREP-02A | Préparer les parcours détaillés | TERMINÉE | [Livrable](docs/refonte/04-parcours-ux.md) ; proposition initiale `614e583` |
| PREP-02B | Valider parcours et règles ouvertes | TERMINÉE | [Arbitrages du 16 novembre](docs/refonte/11-journal-decisions.md#arbitrages-prep-02b), dont D17 |
| PREP-01 | Qualifier permissions et risques réels | TERMINÉE | [Matrice statique et inventaire](docs/refonte/12-permissions-et-inventaire.md) ; permissions et volumes déployés à confirmer |
| PREP-03 | Comparer traduction, qualité et coût | TERMINÉE | [ADR 0002](docs/refonte/adr/0002-traduction-fr-en.md) accepté ; vérification fournisseur à réaliser au lot autorisé |
| PREP-04 | Concevoir socle neuf et matrice de reprise | TERMINÉE | [ADR 0003](docs/refonte/adr/0003-socle-v1.md) accepté ; hébergement à vérifier en PREP-06 |
| PREP-05 | Définir référence UI et critères d'accessibilité | TERMINÉE | [Référence et recette](docs/refonte/06-design-system.md) validées en D20 ; usage exclusif des design tokens |
| PREP-06 | Préparer pilote et exploitation | TERMINÉE | [Procédure](docs/refonte/14-pilote-et-mise-en-service.md) et relevé DNS ; répétition à faire avant ouverture |
| GATE-DEV | Valider conception et premier lot applicatif | TERMINÉE | Autorisation explicite reçue pour H1-DB local |
| H1-DB | Initialiser la base V1 neuve et isolée | TERMINÉE | [Lot local](apps/bento/README.md) ; rejeu PostgreSQL et accès vérifiés sur la pile Supabase locale |
| H1 | Construire MVP par parcours verticaux | EN COURS | H1-01 à H1-08 et partie locale H1-09 validés. Pilote avec anglais manuel (D42) en recette. |
| H1-01 | Publier un premier plat | TERMINÉE | Recette locale passée et lot validé par le propriétaire le 17 novembre 2026 |
| H1-02 | Mettre à jour la carte pendant le service | TERMINÉE | Recette locale réussie à `ae44605` et essai mobile confirmé par le propriétaire |
| H1-03 | Composer et filtrer la carte | TERMINÉE | [Périmètre et recette](docs/refonte/09-backlog-execution.md#h1-03-proposé--composer-et-filtrer-la-carte) ; essais validés (D28) |
| H1-04 | Présenter les formules de la carte | TERMINÉE | Recette locale, essai téléphone et validation propriétaire (D30) |
| H1-05 | Traduire et corriger la carte | TERMINÉE | Recette sur simulateur local et validation propriétaire (D33) |
| H1-06 | Informations pratiques et partage | TERMINÉE | Recette locale réussie, puis demande de poursuivre du propriétaire (D34) |
| H1-07 | Photos du restaurant et des plats | TERMINÉE | Recette locale réussie, puis demande de poursuivre du propriétaire (D36) |
| H1-08 | Inscription et récupération de compte restaurateur | TERMINÉE | Recette locale Supabase/Mailpit réussie, puis demande de passer à l'étape suivante (D38) |
| H1-09 | Vérifier la traduction avec Azure Translator | BLOQUÉE | Recette simulée réussie et partie locale validée (D40). Essai réel reporté (D41). |
| H1-REC | Vérifier localement le parcours intégré du pilote | TERMINÉE | Deux modes vérifiés en Chromium, repli FR et filtre Vegetarian confirmés par le propriétaire sur le scénario demandé (D44). |
| H1-HOST | Préparer les comptes et les photos pour la recette hébergée | TERMINÉE | Confirmation et récupération réalisées, reconnexion confirmée, carte publique FR/EN. Dépôt privé, publication et retrait d'une photo vérifiés. |
| H1-UX/UI | Améliorer les parcours et le design system | EN ATTENTE DE VALIDATION | Base DA intégrée. Revue propriétaire du rendu dans le playground local. |
| H1-DOM | Mettre en service `bento.mtmd.fr` sur le MVP relié à la base neuve | EN ATTENTE DE VALIDATION | Suspendu pendant le chantier UX/UI. Essai isolé de restauration réussi et base pilote initialisée. Plan de sauvegarde et réglages pilote à préparer, puis validation du MVP et autorisation de mise en service. |
| H2 | Pilote et validation produit | À FAIRE | H1-DOM vérifiée, sécurité/exploitation minimum, testeurs |
| H3 | Préparation commerciale | À FAIRE | Usage et valeur payante démontrés |
| H4 | Croissance / langues / éventuelle V2 | À FAIRE | Besoins observés et nouveaux arbitrages |

La [roadmap](docs/refonte/08-roadmap-et-priorisation.md) porte objectifs, efforts et risques. L'ordre de cette file peut évoluer avec justification dans le journal des sessions ; ne pas renuméroter les identifiants.

## Blocages et décisions ouvertes

27 novembre · Base D51 acceptée et intégrée dans les tokens locaux, police auto-hébergée et micro-animations. Playground compilé accessible sur le port 3100. Chromium a ouvert un plat dans les deux langues, en FR clair à 320 px et en EN sombre à 1100 px avec mouvement réduit. Aucun débordement horizontal sur ces deux vues. Lint sans erreur, 39 avertissements dans les scripts locaux. Build Webpack réussi après échec de communication interne de Turbopack. Prochaine action : revue visuelle propriétaire sur le playground.

Restent à traiter : capacité Hostinger et cible Supabase pour le pilote, répétition du retour arrière, qualité et région de la traduction, devenir des routes historiques. Le forfait et le SMTP ont été vérifiés pour la recette. Le QR reste à préciser. La portée et la valeur initiale du choix d'affichage des plats épuisés sont définies par D24.

## Procédure de reprise et de mise à jour

1. Lire AGENTS.md puis ce fichier ; vérifier branche, HEAD, état Git et changements locaux. Préserver tout travail non commité et ne pas le confondre avec un travail manquant.
2. Si une tâche est EN COURS, examiner ses fichiers/preuves et reprendre au point indiqué. Un statut ancien ne justifie pas de recommencer ou d'écraser le travail.
3. Sinon, prendre la prochaine tâche PRÊTE dont les dépendances et autorisations sont satisfaites. Si aucune n'est prête, présenter la décision ou information manquante ; ne pas franchir un jalon silencieusement.
4. Avant travail, renseigner EN COURS, objectif et point de reprise. Ne pas lancer plusieurs tâches pour une simple demande « suivante ».
5. Après travail, vérification ou interruption, actualiser état, preuves, reste à faire, prochaine action et journal ci-dessous. Ajouter toute décision au journal des décisions, avec son statut réel.
6. En cas de fin imprévue, le prochain agent reconstruit l'état depuis fichiers/Git et note la reprise. Ne jamais affirmer un test, commit ou push non observé.

Pour une question sans changement au projet, ne pas ajouter d'entrée vide. Pour tout travail effectif ou décision affectant la suite, mettre ce fichier à jour avant la réponse finale. Garder les entrées concises, sans secrets, avec des liens relatifs utilisables sur Windows et Mac.

Consigner la progression au fil des lots et créer les commits locaux demandés après vérification du diff. Le push reste une action distincte.

## Travail sur Windows et Mac

Même dépôt GitHub, un clone local par machine. Au changement de machine : terminer le suivi, examiner les changements, puis commit/push seulement si autorisés. Sur l'autre machine, vérifier l'état local puis récupérer la branche avec git pull --ff-only si l'arbre est propre ; en cas de divergence, examiner avant résolution, jamais forcer.

Un commit sans push reste local ; un fichier non commité n'est pas sauvegardé sur GitHub. Ne pas synchroniser .env.local, secrets ou node_modules. Les dépendances et variables doivent être préparées séparément sur chaque machine lors d'un lot autorisé. Ce fichier conserve le contexte projet, pas l'historique complet des conversations.

## Journal des sessions

### 2026-11-14 — Initialisation et nettoyage (synthèse historique)

- Fait : clonage de main au commit audité ; documentation de refonte et six profils ; décision de reconstruction sélective ; suppression des outils hérités autorisée.
- Preuves : audit, journal des décisions et ADR 0001 ; 135 liens locaux contrôlés à la fin de cette étape ; code/configurations et documents historiques inchangés.
- Reste : conception détaillée, permissions réelles, traduction et architecture ; aucune application neuve.
- Git : pas de commit/push effectué ; les changements demeurent locaux.

### 2026-11-14 — LOG-01 — Suivi de reprise

- Demande : pouvoir ouvrir une conversation et dire « fais la tâche suivante » ; utiliser Windows et Mac avec GitHub.
- Fait : page unique, statuts, file de travail et mandat PREP-02A ; consignes et points d'entrée reliés. Dépôt distant vérifié : idhem-me/Bento.
- Vérification : liens locaux et diff documentaire contrôlés ; aucun test applicatif nécessaire.
- Reste / prochaine action : PREP-02A, puis validation des parcours. Sauvegarde distante des changements encore à effectuer avec autorisation de commit/push.

### 2026-11-14 — SYNC-01 — Sauvegarde GitHub bloquée

- Autorisation : demande explicite « Commit et push la progression », puis « continue ».
- Périmètre : documentation, SUIVI.md et retrait des outils hérités déjà autorisé ; aucune modification applicative.
- Vérifications : git fetch origin réussi ; diff sans erreur de whitespace ; absence de changement dans code, dépendances et configurations.
- Action : créer le commit puis pousser main sans force ; confirmer ensuite les références distante/locale. Prochaine tâche produit inchangée : PREP-02A.
- Résultat : commit refusé (« Author identity unknown »). Aucun push effectué. Nom et e-mail demandés au propriétaire ; ne pas inventer l'identité. Reprise : configurer l'identité localement après réponse, réindexer ce suivi, commit, push et contrôle distant.
- Reprise : adresse fournie par le propriétaire ; identifiant GitHub idhem-me utilisé comme nom d'auteur et annoncé. Identité configurée uniquement pour ce dépôt ; blocage levé, sauvegarde reprise.
- Commit créé : 6f67f77. Push lancé ; gestionnaire git-credential-manager actif, sans résultat réseau confirmé. Connexion demandée au propriétaire. Ne pas considérer la progression sauvegardée sur GitHub avant succès du push et vérification distante.
- Résultat après connexion : GitHub refuse le push (HTTP 403, permission denied to mehdimtmd). Aucun changement envoyé. Prochaine action : utiliser le compte propriétaire idhem-me ou accorder au compte mehdimtmd un accès en écriture ; ne pas changer origin ni créer un autre dépôt sans instruction.
- Nouvelle tentative après ajout déclaré de mehdimtmd comme contributeur : même refus HTTP 403. Vérifier que l'invitation a été acceptée par mehdimtmd et que l'accès effectif permet l'écriture ; le simple ajout/invitation ne constitue pas une preuve d'accès actif. Commit 6f67f77 toujours local, push non réalisé.
- Résolution : invitation acceptée, push réussi (main distante passée de dde70cd à 6f67f77). Droits opérationnels confirmés par ce résultat. Sauvegarder cette clôture dans un commit documentaire complémentaire puis vérifier égalité des références et arbre propre. Aucun développement applicatif lancé ; prochaine tâche PREP-02A.

### 2026-11-14 — PLAN-01 — Base neuve et domaine

- Fait : revues Architecture/données et QA/exploitation à partir de `282c919`. Base neuve dès le premier lot H1, puis domaine demandé `bento.mtmd.fr` en fin de H1 avant le pilote. Voir la [roadmap](docs/refonte/08-roadmap-et-priorisation.md) et le [journal D16](docs/refonte/11-journal-decisions.md).
- Vérifications : liens locaux et diff documentaire contrôlés. Aucun accès infrastructure ni test applicatif.
- Reste : PREP-02A, puis inventorier les données, choisir la stack et préparer les mises en service. Reprise historique éventuelle, provisionnement et bascule restent à autoriser.

### 2026-11-16 — PREP-02A — Parcours restaurateur et client

- Fait : cinq parcours avec maquettes textuelles, états vide/chargement/erreur et résultats observables. Les scénarios couvrent FR/EN, mobile et ordinateur. Voir [parcours](docs/refonte/04-parcours-ux.md) et [propositions O01, O02, O05](docs/refonte/11-journal-decisions.md#décisions-encore-ouvertes).
- Vérifications : 24 liens locaux et leurs ancres éventuelles résolvent, UTF-8 valide, contrôle du diff sans erreur de whitespace ni motif de secret parmi les signatures recherchées. Diff limité à trois fichiers Markdown.
- À cette étape : quatre questions soumises à arbitrage, résolues dans l'entrée suivante. QR et détails de compte à préciser avant de découper le premier lot. Aucun comportement applicatif testé.
- Git : base locale `8ced5cc`, modifications documentaires locales. Vérification distante impossible, connexion à GitHub indisponible.

### 2026-11-16 — PREP-02B — Validation des parcours

- Décisions : le propriétaire valide publication/mises à jour, minimum publiable, filtres ET et maintien de l'anglais corrigé après changement FR. D17 remplace le traitement public initial de D03 : plat disponible cliquable sans mention, plat épuisé désactivé ou masqué au choix du restaurateur. Voir les [arbitrages](docs/refonte/11-journal-decisions.md#arbitrages-prep-02b).
- Fait : règles reportées dans le cadrage, les parcours et les critères de recette. Le choix d'affichage reste à préciser quant à sa portée et à sa valeur initiale.
- Vérifications : 57 liens locaux et leurs ancres éventuelles contrôlés, UTF-8 valide et `git diff --check` réussi. Changements limités à huit fichiers Markdown.
- Prochaine action : PREP-01. Mise à jour au fil des lots et commits locaux demandés pour la proposition et sa validation.

### 2026-11-16 — PREP-01 — Permissions et inventaire

- Fait : [matrice public/propriétaires/admin](docs/refonte/12-permissions-et-inventaire.md), écarts pour la V1, candidats à la reprise et preuves attendues, à partir des sources à `72ed336`. Revue de l'identité, du catalogue, de la vitrine et des médias. Registre des risques complété.
- Vérifications : 70 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées. Diff documentaire contrôlé avec `git diff --check`.
- Reste : droits et volumes déployés à confirmer sur un éventuel accès de lecture. Aucun environnement Bento interrogé et aucun test d'accès effectué. Les recommandations sont à intégrer à PREP-04 et à la recette du socle neuf.
- Prochaine tâche : PREP-03. Sauvegarde du lot dans le commit local PREP-01.

### 2026-11-16 — PREP-03 — Traduction FR/EN

- Fait : comparatif de trois offres sur sources officielles, simulation de volume/coût, corpus fictif de dix cas, périmètre des données et critères de panne, quota et correction. Les résultats des API et la latence restent à mesurer. Aucun service activé, aucun appel de traduction effectué.
- Vérifications : recalcul des quatre scénarios, 58 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées, diff documentaire vérifié.
- Proposé : Azure Translator F0 avec endpoint Europe à confirmer, plafond de 15 000 caractères mensuels par restaurant et 1,5 million global, alerte à 80 %. Voir [ADR 0002](docs/refonte/adr/0002-traduction-fr-en.md). Aucun choix propriétaire enregistré à ce stade.
- Prochaine action : recueillir l'arbitrage O03, consigner la décision, puis préparer PREP-04. Lot documentaire enregistré localement.

### 2026-11-16 — PREP-03 — Validation par le propriétaire

- Décision : Azure Translator F0 pour le pilote, 15 000 caractères mensuels par restaurant et 1,5 million global, alerte à 80 %. Validation consignée en D18 et dans l'[ADR 0002](docs/refonte/adr/0002-traduction-fr-en.md).
- Reste : confirmer l'éligibilité du compte, l'endpoint Europe et tester la qualité dans un lot autorisé. Point de reprise : PREP-04.

### 2026-11-16 — PREP-04 — Conception du socle neuf

- Fait : proposition de monolithe Next.js/Node et projet Supabase neuf, comparaison Hostinger/Vercel/VPS, implantation proposée dans `apps/bento/`, modèle logique, projection de publication, stratégie de base vide et matrice de reprise. Voir [architecture](docs/refonte/05-architecture-et-donnees.md) et [ADR 0003](docs/refonte/adr/0003-socle-v1.md).
- Vérifications : 79 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées, diff documentaire vérifié.
- Limites : offres vérifiées sur sources officielles. Forfait Hostinger, région du projet, SMTP, accès et restauration restent à vérifier. Aucun changement applicatif, aucune ressource créée, aucun test de runtime ni de migration effectué.
- Prochaine action : recueillir O04, consigner l'arbitrage et passer à PREP-05. La création du sous-projet et de la base relève de GATE-DEV/H1-DB.

### 2026-11-16 — PREP-04 — Validation par le propriétaire

- Décision : socle Next.js/Node, Supabase neuf, sous-projet `apps/bento/`, Hostinger si compatible et version publique activée atomiquement. Consigné en D19 et dans l'[ADR 0003](docs/refonte/adr/0003-socle-v1.md).
- Reste : vérifier le forfait Hostinger et les conditions d'exploitation en PREP-06. La création du socle relève du lot initial autorisé. Point de reprise : PREP-05.

### 2026-11-16 — PREP-05 — Référence UI et recette d'accessibilité

- Fait : inventaire de 22 fichiers historiques, lecture ciblée des écarts, référence shadcn/ui Base UI/Nova, tokens proposés, compositions FR/EN et recette WCAG 2.2 AA. Voir [design system](docs/refonte/06-design-system.md) et O07.
- Vérifications : 28 paires de couleurs calculées sur fond uni, 69 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées, diff Markdown vérifié.
- Limites : calcul de contraste statique sur les couleurs proposées. Les contrastes rendus, les interactions tactiles, le clavier et les lecteurs d'écran restent à valider dans les lots applicatifs.
- Prochaine action : recueillir O07 sur la référence, la recette et le maintien des deux thèmes. Consigner la réponse, puis passer à PREP-06.

### 2026-11-16 — PREP-05 — Validation de la référence UI

- Décision : shadcn/ui Base UI/Nova, clair et sombre, cible WCAG 2.2 AA. Le propriétaire exige des styles exclusivement reliés aux design tokens, y compris dans les primitives importées. Consigné en D20, dans le [référentiel](docs/refonte/06-design-system.md) et dans les [consignes](AGENTS.md).
- Reste : valider le rendu et les contrôles dans les lots applicatifs. Point de reprise : PREP-06.

### 2026-11-16 — PREP-06 — Pilote et exploitation

- Fait : procédures de recette, sauvegarde base et Storage, mise en service, critères d'arrêt et retour arrière, observations pilote et proposition de lot H1-DB local. Voir [procédure](docs/refonte/14-pilote-et-mise-en-service.md) et [mandat](docs/refonte/09-backlog-execution.md#lot-initial-proposé-pour-gate-dev).
- Preuve DNS publique à 20 h 06 (Paris) : NS `cosmos.dns-parking.com` et `nova.dns-parking.com`, NXDOMAIN pour `bento.mtmd.fr` en A sur les deux serveurs. Forfait, accès hPanel, capacité Supabase, SMTP, sauvegarde et restauration à vérifier avant ouverture. Aucune console privée consultée, aucune ressource modifiée.
- Vérifications : 74 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées et diff documentaire vérifié. Node 24.13.1 disponible ; CLI Docker et Supabase non trouvées sur le PATH, Docker Desktop absent de l'emplacement Windows standard. Confirmer l'environnement de test local au démarrage de H1-DB.
- Prochaine action : obtenir l'autorisation de H1-DB local. La mise en service et le pilote sont préparés sur le papier et restent à exécuter dans leurs lots.

### 2026-11-16 — H1-DB — Socle et base V1 locaux

- Autorisation : le propriétaire accepte le premier lot local, consigné en D21. Référence de départ `162a894`.
- Fait : sous-projet Next.js 16.4.6 et TypeScript strict, première page utilisant les design tokens, configuration Supabase locale, migration identité/restaurant/catégorie/plat et publication, fixtures et recette SQL. Le code historique reste dans ses dossiers. Voir le [README de V1](apps/bento/README.md).
- Preuves : installation depuis le verrou, lint et build réussis ; page de production locale HTTP 200. Deux tests PostgreSQL embarqués passent, dont le rejeu sur base vide, l'isolation A/B et du public, les refus de mutations privilégiées et la conservation du prix après republication.
- Limite : la CLI Supabase 3.2.0 démarre, mais `supabase start` échoue faute de Docker ou Podman. Les tests modélisent la session Auth et les rôles SQL ; Auth/JWT et l'exposition PostgREST restent à vérifier avec la pile complète. Aucun service distant activé.
- Suite : recette de la pile complète dès qu'un moteur compatible est disponible et préparation du premier parcours H1. Lot H1-DB enregistré localement.

### 2026-11-16 — H1-DB — Préparation de la recette intégrée

- Fait : trois revues en parallèle (environnement, accès SQL/API, parcours). Ajout d'un test Auth/PostgREST pour deux propriétaires et un visiteur, limité à la pile jetable locale. Proposition H1-01 avec devises, erreurs, reprises et accessibilité à valider.
- Preuve locale : Windows signale WSL absent ; Docker et Podman sont indisponibles. `test:supabase` atteint la tentative de connexion locale mais reçoit `ECONNREFUSED` avant toute requête Auth. La vérification intégrée reste à exécuter sur un moteur compatible. Aucun logiciel système installé, aucun environnement distant modifié.
- Vérifications : lint, syntaxe du test d'intégration, deux tests SQL embarqués et 71 liens locaux réussis ; diff vérifié.
- Prochaine action : confirmer l'environnement de recette et autoriser H1-01, dont l'EUR proposé pour le pilote.

### 2026-11-17 — H1-01 — Première publication

- Autorisation : le propriétaire valide H1-01 et l'EUR pour le pilote, consigné en D22. Base de départ `417c43b` ; travaux locaux repris le 17 novembre.
- Fait : connexion locale et reprise, sauvegarde transactionnelle du premier plat, aperçu propriétaire, publication et lecture publique FR/EN en EUR. Styles par design tokens uniquement ; contrôles Base UI et thèmes système. Migration et tests confinés à `apps/bento/`.
- Preuves : lint et build Next.js 16.4.6, quatre tests SQL embarqués et quatre tests de valeurs/reprise. Sur un build de production et une API fictive en boucle locale, vérification HTTP des formulaires de connexion, sauvegarde et publication, redirection de reprise, refus B, `no-store` et distinction carte absente/panne. Les tests HTTP ne remplacent pas Supabase Auth/PostgREST réels.
- Reste : Docker ou Podman indisponible sur le poste. Rejouer les migrations sur la pile complète, exécuter `test:supabase` et la recette navigateur (clavier, mobile et thèmes) sur des comptes locaux fictifs. Lot gardé EN COURS. Aucun déploiement effectué.

### 2026-11-17 — H1-01 — Vérifications navigateur

- Fait : recette Chromium avec données fictives et API simulée sur le build `e62fa51`. Outils de test téléchargés dans le dossier local ignoré, sans ajout au verrou du projet.
- Preuves : connexion et lien d'évitement au clavier, focus et association du message après prix invalide, conservation de la saisie, correction et publication au clavier, aperçu refusé à B, FR/EN et langue du contenu, changement de langue au toucher simulé. Pas de débordement horizontal aux cas vérifiés à 320 px ; carte longue vérifiée à 200 % de taille de texte en clair et sombre. Axe-core 4.14.1 n'a signalé aucune violation sur cinq états testés.
- Reste : scénario réel Auth/PostgREST, lecteur d'écran et appareil tactile réel. Aucun moteur Docker/Podman détecté, WSL absent, aucun service à l'écoute sur le port Supabase local 55321. La version de Windows et la mémoire observées permettent d'étudier WSL 2 et Docker Desktop ; virtualisation et droits administrateur à confirmer.
- Prochaine action : convenir de l'environnement de recette (machine équipée ou installation sur ce poste), puis suivre le [README Bento V1](apps/bento/README.md#recette-auth-et-api). H1-01 reste EN COURS.

### 2026-11-17 — H1-01 — Préparation de la pile locale sur Windows

- Autorisation : le propriétaire valide la préparation de WSL 2 et Docker Desktop sur ce poste.
- WSL : installation avec élévation et sans distribution additionnelle terminée avec le code 0. Le binaire WSL 3.0.5 est présent et DISM a lancé l'activation de `VirtualMachinePlatform`. Windows signale `RebootPending`. La capacité à démarrer WSL 2 reste à confirmer après redémarrage. [Installation WSL](https://learn.microsoft.com/windows/wsl/install)
- Docker : téléchargement officiel dans `apps/bento/.supabase-local/` (ignoré par Git), signature Authenticode valide, éditeur Docker Inc. L'installation pour le compte Windows a renvoyé le code 1, avec `Virtual Machine Platform` inactive dans son journal. Relancer après le redémarrage et suivre les étapes de premier démarrage. [Installation Docker Desktop pour Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- Reste : redémarrage Windows, vérification du moteur, puis recette Supabase locale. La recette réelle reste à exécuter. Diff limité au suivi.

### 2026-11-17 — H1-01 — Installation de Docker Desktop

- Fait : premier redémarrage confirmé. Docker Desktop 4.99.0 installé en mode utilisateur avec WSL 2 (code 0 et journal d'installation), CLI 29.9.3 disponible. `docker info` ne trouve pas le moteur.
- Blocage confirmé : la virtualisation du firmware est active et la fonctionnalité `VirtualMachinePlatform` est déclarée `Enabled`. L'hyperviseur est absent selon `HypervisorPresent`, et `wsl --status` indique que WSL 2 ne peut pas démarrer. Le journal CBS du dernier démarrage signale des opérations différées et un nouveau redémarrage en attente. La configuration de démarrage n'a pas été modifiée.
- Vérifications : `test:db` et `test:menu` passent, quatre tests chacun. La recette intégrée Supabase reste à exécuter après démarrage du moteur local. Diff limité au suivi.

### 2026-11-17 — H1-01 — Blocage Windows Update identifié

- Second redémarrage confirmé et connexion à Docker Desktop signalée par le propriétaire. Le contexte Docker `desktop-linux` est actif, mais le journal Docker indique `WslVirtualMachinePlatformNotEnabled`. Windows ne détecte pas d'hyperviseur actif et WSL n'a aucune distribution enregistrée.
- Windows Update signale `RebootRequired` et retourne `0x80242014` pour KB5132061 (build cible `26200.9974`). Le journal CBS du dernier redémarrage montre la configuration reportée à l'arrêt comme au démarrage. Les deux redémarrages ont été lancés depuis le menu Démarrer. [Code Windows Update](https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/common-windows-update-errors#0x80242014)
- Prochaine action : terminer le correctif via Windows Update, puis contrôler WSL et le moteur Docker. La recette intégrée Supabase reste bloquée par le moteur local. Diff limité au suivi.

### 2026-11-17 — H1-01 — Recette sur Supabase local

- Environnement : Windows `26200.9974`, aucun redémarrage demandé par Windows Update. L'hyperviseur est actif, `docker-desktop` tourne en WSL 2 et le serveur Docker Linux répond en 29.9.3. Supabase CLI 3.2.0 a démarré le projet `bento-v1-local`.
- Migrations : les deux fichiers SQL de H1-DB et H1-01 passent sur PostgreSQL 17.12 lors du démarrage, du reset local sans données et du reset local avec `seed.sql`. Références `417c43b` et `e62fa51`.
- Intégration : `npm run test:supabase` passe avec Auth et PostgREST réels. Deux propriétaires fictifs et une lecture anonyme vérifient le cloisonnement, les refus de publication, la concurrence et le prix courant. Chromium confirme la connexion A/B, la création et l'édition du premier plat, l'aperçu privé, la carte publique FR/EN et la visibilité des modifications après republication.
- Reste : lecteur d'écran et appareil tactile réel. Les vérifications Chromium d'accessibilité sur API simulée sont consignées plus haut. H1-01 reste EN COURS avant validation. La pile locale reste démarrée pour la suite.

### 2026-11-17 — H1-01 — Recette lecteur d'écran et téléphone

- Narrateur Windows dans Brave sur Supabase local : récapitulatif vocal observé pour le champ e-mail obligatoire, le lien d'évitement, les liens de langue et la langue active, le repère principal, les titres, la description et le prix du plat. Avec un prix invalide, le message est annoncé et le focus revient au champ.
- Correction d'accessibilité : les régions de statut de la sauvegarde et de la publication existent dès le chargement. Chromium confirme que le même élément reçoit le texte après l'action. Le récapitulatif du Narrateur confirme les annonces « Brouillon enregistré » et « Carte publiée ». [Technique ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html)
- Tactile : aucun écran tactile détecté sur le PC. Le propriétaire dispose d'un téléphone sur le même Wi-Fi. Une carte de recette fictive est servie en lecture seule sur ce réseau avec arrêt automatique au bout de 20 minutes. FR, EN et leurs feuilles de style répondent en HTTP 200 depuis le PC ; l'espace de gestion renvoie 404. Le résultat sur le téléphone reste à confirmer.
- Vérifications après correction : build Next.js et lint du code suivis, test Auth/PostgREST et parcours Chromium A/B/visiteur sur le nouveau build réussis. Les fichiers de recette temporaires sont ignorés par Git.
- H1-01 reste EN COURS en attendant le retour sur téléphone et la validation du lot.

### 2026-11-17 — H1-01 — Retour du test mobile

- Le propriétaire confirme que la carte de recette fonctionne bien sur son téléphone. Le modèle et le navigateur ne sont pas renseignés. Le serveur Wi-Fi temporaire a été arrêté et le port 43122 est fermé.
- La recette locale est complète à la référence `0c852f2`. H1-01 passe EN ATTENTE DE VALIDATION du lot par le propriétaire.

### 2026-11-17 — Validation H1-01 et préparation H1-02

- Le propriétaire valide H1-01 après la recette documentée dans `0c852f2` et `0b5c9e7`. Le lot est TERMINÉ (D23).
- Le backlog détaille H1-02 : prix et disponibilité immédiats, accès propriétaire et comportement public. D24 soumet un réglage par restaurant avec affichage initial des plats épuisés sans accès au détail. Les deux modes et leur recette sont précisés.
- Vérifications documentaires : liens et ancres des nouveaux renvois, `git diff --check`, diff limité au suivi, au backlog et au journal. Prochaine action : décision D24 et autorisation explicite du lot H1-02 local.

### 2026-11-17 — H1-02 — Carte pendant le service

- Autorisé : H1-02 et D24 validés pour exécution locale. Liste propriétaire par catégorie, prix et disponibilité courants, choix d'affichage par restaurant et détail public ouvrable pour les plats disponibles. La migration `20261117000000_service_menu.sql` applique les valeurs initiales aux données existantes.
- Données et accès : `supabase migration up` appliquée à `bento-v1-local` sans réinitialisation. `test:db` (6) rejoue les migrations depuis une base vide avec fixtures, `test:menu` (4) et `test:supabase` passent. Scénarios de droits A/B/visiteur, prix en concurrence, conservation de la publication et deux modes épuisés couverts.
- Interface : build de production, lint du code (fichiers temporaires de recette exclus) et Chromium sur données fictives passent. Vérifié pour les parcours H1-01 et H1-02, la navigation FR/EN, les modes clair et sombre, 320 px CSS, le tactile émulé, le clavier et axe-core. Dans Brave avec le Narrateur, l'erreur et le retour du focus au prix ont été observés, ainsi que les annonces de prix et de disponibilité enregistrés. Le correctif de focus maintient le bouton d'enregistrement accessible pendant la requête.
- Reste : téléphone réel. La carte fictive est accessible en lecture seule sur le Wi-Fi du poste pour 20 minutes. Les deux langues et la feuille de style répondent, et la route de gestion renvoie 404. Attendre le retour de l'utilisateur avant de soumettre H1-02 à validation.

### 2026-11-17 — H1-02 — Lien de recette mobile rétabli

- Après expiration du serveur temporaire, le lien Wi-Fi renvoyait une connexion refusée. Next.js et Supabase répondaient toujours en local. Le serveur de la carte fictive a été relancé en lecture seule avec une durée d'une heure.
- Contrôle sur le PC via l'adresse Wi-Fi : HTTP 200 pour la carte et la feuille de style en FR et EN, HTTP 404 pour la gestion. Réessayer dans le navigateur du téléphone sur le même Wi-Fi. Le résultat tactile reste à confirmer.

### 2026-11-17 — Validation H1-02 et préparation H1-03

- Le propriétaire confirme que la carte fonctionne sur son téléphone et demande de poursuivre. H1-02 est TERMINÉ (D25). Accès Wi-Fi temporaire fermé, port 43122 vérifié.
- Le backlog définit H1-03 : catalogue à plusieurs catégories et plats, tags alimentaires déclarés puis publiés, sommaire et filtres FR/EN. D26 propose ce périmètre à autorisation locale.
- Vérifications documentaires : liens, ancres et `git diff --check`. Diff limité au suivi, au backlog et au journal. Prochaine action : autoriser H1-03.

### 2026-11-20 — H1-03 — Reprise de la recette locale

- Fait confirmé : catalogue multi-catégories et multi-plats, archivage dans le brouillon, deux tags déclaratifs publiés et filtres FR/EN, déjà présents dans les changements locaux sur `6857bdf`. Correction du scénario Chromium local pour ouvrir deux onglets dans la même session et vérifier le rejet d'une révision obsolète.
- Données : `supabase migration list --local` confirme les quatre migrations appliquées, dont [la migration H1-03](apps/bento/supabase/migrations/20261117000100_catalogue_filters.sql). Les 7 scénarios `test:db` couvrent la reconstruction avec fixtures, la mise à niveau de données H1-02, les droits et les régressions de prix et disponibilité. Les 2 scénarios `test:supabase` passent sur Auth/PostgREST locaux, dont la publication concurrente. Les 4 tests `test:menu`, le lint hors scripts de recette ignorés et le build Next.js 16.4.6 passent.
- Interface : Chromium passe sur le build de production et la base locale. Contrôles A/B/visiteur, brouillon et archives privés jusqu'à publication, conservation de la dernière version publiable, tags indépendants et filtres cumulés, compte des plats, ancre conservée au passage FR/EN, prix courant, épuisé visible ou masqué, réinitialisation, 320 px CSS, clair et sombre, clavier et tactile émulé. La région `status` préexistante reçoit le décompte avec maintien du focus. Axe-core ne remonte aucune violation sur les trois états vérifiés.
- Téléphone : carte fictive en lecture seule sur le Wi-Fi local, avec arrêt automatique après une heure. Depuis le PC sur l'adresse Wi-Fi, les pages FR/EN et la feuille de style répondent en HTTP 200, la gestion en HTTP 404. Le résultat sur téléphone reste à confirmer.
- Reste : retour de l'essai sur téléphone et annonce du décompte avec le Narrateur Windows. La demande d'autorisation de contrôle de Brave a expiré avant la manipulation. H1-03 reste EN COURS avant validation du propriétaire. Travail local sur `6857bdf`, sans commit, push ni déploiement.

### 2026-11-20 — H1-03 — Relance de l'essai mobile

- Le lien Wi-Fi refusait la connexion. Serveur temporaire relancé pour une heure avec la même carte fictive, en lecture seule. Depuis le PC via le Wi-Fi, les cartes FR/EN et la feuille de style répondent en HTTP 200, la gestion en HTTP 404. L'essai sur téléphone et la vérification au Narrateur restent à confirmer. Diff de cette relance limité au suivi.

### 2026-11-20 — H1-03 — Fin de la recette locale

- Téléphone : le propriétaire confirme que l'essai de la carte fictive fonctionne. Modèle et navigateur non renseignés. Le serveur Wi-Fi temporaire a été arrêté et la fermeture du port 43122 vérifiée.
- Lecteur d'écran : dans Brave sur la pile locale, le récapitulatif du Narrateur Windows confirme l'annonce de la case cochée et du décompte après chaque activation, « 2 plats affichés » avec Végétarien puis « 1 plat affiché » avec les deux filtres. Le scénario Chromium avait contrôlé le maintien du focus au clavier.
- Suite : H1-03 passe EN ATTENTE DE VALIDATION du lot entier. L'essai mobile est confirmé ; la validation du lot reste à recueillir. Travail local sur `6857bdf`, sans commit, push ni déploiement.

### 2026-11-20 — Préparation documentaire de H1-04

- Fait : [périmètre et recette proposés](docs/refonte/09-backlog-execution.md#h1-04-proposé--présenter-les-formules-de-la-carte) pour les formules descriptives. Le cadrage validé couvre leur présentation. Le format de saisie et la publication groupée du prix sont proposés en D27.
- Suite : validation du lot H1-03 et autorisation locale de H1-04. La préparation a porté sur le suivi, le backlog et le journal. Vérification des liens ajoutés et du diff documentaire, sans nouvelle exécution de tests applicatifs.

### 2026-11-20 — Validation H1-03 et recette locale H1-04

- Décision : le propriétaire demande de continuer en réponse à la demande groupée de validation H1-03 et d'autorisation H1-04. H1-03 est clôturé (D28) et le périmètre local H1-04 est autorisé (D27).
- Fait : ajout, modification et archivage d'une formule descriptive dans le catalogue privé. Prévisualisation et publication groupée du nom, du prix EUR et du texte multiligne. La carte publique conserve le prix et la composition de la dernière version publiée. Les formules et leur entrée de sommaire restent visibles quand les filtres excluent tous les plats.
- Base : [migration additive](apps/bento/supabase/migrations/20261120000000_set_menus.sql) appliquée sur `bento-v1-local` sans reset. Une carte fictive H1-03 garde sa date de publication et ses catégories/plats à l'identique et reçoit une liste vide de formules. `test:db` (8) rejoue le schéma et vérifie la mise à niveau, les droits, le conflit de révision et les prix courants. `test:supabase` (3) vérifie Auth, PostgREST, l'isolation A/B/visiteur et la publication concurrente. `test:menu` (4), lint du projet hors scripts de recette ignorés et build Next.js 16.4.6 réussis.
- Chromium : scénario H1-04 et régression H1-03 réussis sur le build de production et Supabase local. Saisie conservée et retour du focus après prix invalide, aperçu et publication, modification et archivage, ancre et filtres conservés en FR/EN, composition longue à 320 px CSS, thèmes clair et sombre, clavier, tactile émulé et axe-core.
- Téléphone réel : une carte fictive en lecture seule est disponible sur le Wi-Fi pendant une heure. Les versions FR/EN et la feuille de style répondent en HTTP 200 depuis le PC, la gestion en HTTP 404. Attendre le résultat sur téléphone avant de soumettre H1-04 à validation. Les changements H1-03 et H1-04 restent locaux sur `6857bdf`.
- Reprise : la formule de recette reste présente en FR et EN sur le lien Wi-Fi avec les deux filtres actifs, vérifié en HTTP depuis le PC. Retour sur téléphone toujours attendu.
- Retour du propriétaire : sur téléphone, les deux filtres affichent zéro plat et la formule de recette reste visible après le passage en anglais. Accès Wi-Fi temporaire arrêté, port 43122 vérifié fermé. La recette H1-04 est complète et le lot passe en attente de validation.

### 2026-11-20 — Préparation documentaire de H1-05 et modalités de recette

- Fait : [périmètre local proposé](docs/refonte/09-backlog-execution.md#h1-05-proposé--traduire-et-corriger-la-carte) pour la traduction différée avec fournisseur simulé, la correction EN et la protection des textes en brouillon. Revue du parcours, de l'ADR 0002 et du rendu local à partir de `6857bdf`. L'éligibilité Azure F0, l'endpoint Europe et la qualité du corpus restent à vérifier dans une recette fournisseur à autoriser.
- Décision du propriétaire (D29) : cibler les essais au lecteur d'écran et sur téléphone réel selon les usages touchés. Les couvrir lors de la recette intégrée avant le pilote. Consigne portée dans [AGENTS.md](AGENTS.md) et la [matrice de recette](docs/refonte/06-design-system.md#matrice-de-recette).
- Vérifications : 13 liens et ancres contrôlés, fichiers lisibles en UTF-8 et `git diff --check` réussi. Changements de cette intervention limités à cinq fichiers Markdown.
- Suite : recueillir la validation de H1-04 et l'autorisation de H1-05 local. Aucun changement applicatif ni test applicatif pour cette préparation.

### 2026-11-20 — Validation H1-04 et recette locale H1-05

- Décision : le propriétaire confirme H1-04 et autorise H1-05 sur Supabase local avec un service simulé (D30 et D31).
- Fait sur `6857bdf` : [migration H1-05](apps/bento/supabase/migrations/20261120000100_translations.sql) appliquée à `bento-v1-local` sans reset. Sources françaises versionnées pour les catégories, plats et formules, traitement différé et plafonds par restaurant et global avec alerte à 80 %. L'écran **Traductions** permet de corriger, confirmer et relancer en distinguant brouillon et publication. La carte EN lit les résultats de la version active, conserve les corrections à revoir avec accès à la source FR et affiche le français si la traduction manque. Le [simulateur local](apps/bento/scripts/translate-local.mjs) est décrit dans le README.
- Vérifications : 10 scénarios `test:db`, dont migration d'une carte H1-04, confidentialité des sources, résultats tardifs, relances et limites. 4 scénarios `test:supabase` sur Auth/PostgREST réel, dont cloisonnement A/B/visiteur, concurrence et corrections publiques. 4 tests `test:menu`, lint du sous-projet hors scripts temporaires de recette et `git diff --check` passent. Le build de production Next.js 16.4.6 passe avec `npm run build -- --webpack`. Turbopack s'arrête sur ce poste à la création du processus CSS, avant compilation.
- Chromium sur le build de production et Supabase local : repli FR balisé, traduction automatique simulée, correction publiée au clavier, retour du focus après erreur, cloisonnement, avertissement après republication et ouverture de la source française à 320 px CSS. Régression H1-04 sur les formules, ancres, filtres sans résultat, thèmes et axe-core réussie. Axe-core passe aussi sur les deux écrans H1-05 ciblés. Essais au Narrateur et sur téléphone réel réservés à la recette intégrée.
- Suite : recueillir la validation H1-05. Azure et sa recette restent à autoriser séparément. Travail dans l'arbre local, sans commit, push ni déploiement.

### 2026-11-20 — Préparation documentaire de H1-06

- Fait : [périmètre proposé](docs/refonte/09-backlog-execution.md#h1-06-proposé--informations-pratiques-et-partage) relu côté parcours et données. À partir des sources locales sur `6857bdf`, les revues confirment le lien relatif d'aperçu après publication, la projection par révision active et les points d'intégration FR/EN.
- D32 propose les horaires hebdomadaires, les coordonnées et la copie du lien public. Les fermetures exceptionnelles, les photos et le QR restent dans des périmètres à définir. La recette applique les contrôles ciblés de D29.
- Vérifications : 11 liens et ancres contrôlés, UTF-8 valide et `git diff --check` réussi. Changements limités au suivi, au backlog et au journal des décisions.
- Suite : recueillir la validation de H1-05 et l'autorisation locale sur le périmètre H1-06. Intervention documentaire, sans test applicatif.

### 2026-11-20 — Validation H1-05 et recette locale H1-06

- Décision : le propriétaire confirme H1-05 et autorise H1-06 sur Supabase local (D33 et D32).
- Fait sur `6857bdf` : [migration H1-06](apps/bento/supabase/migrations/20261120000200_practical_info.sql) appliquée à `bento-v1-local` sans reset. Écran propriétaire FR/EN pour adresse, téléphone, site HTTPS et horaires selon le fuseau du restaurant, avec jusqu'à huit créneaux par jour et passage de minuit explicite. Les informations restent privées jusqu'à la publication. Le sommaire et le changement de langue conservent l'accès à la section sous filtrage. L'aperçu offre la copie du lien de la carte publiée, à partir de `NEXT_PUBLIC_BASE_URL`.
- Vérifications : 11 scénarios `test:db`, dont reprise d'une carte H1-05, horaires et concurrence. 5 scénarios `test:supabase` sur Auth/PostgREST local, dont accès A/B/visiteur et retrait des infos après republication. 5 tests `test:menu`, lint du projet hors scripts temporaires, build Next.js 16.4.6 avec Webpack et contrôle du diff réussis.
- Chromium sur le build de production : reprise après connexion, saisie conservée et focus sur erreur de chevauchement après minuit, aperçu privé, publication et retrait FR/EN, copie réussie et refus simulé avec maintien du focus, filtres et ancre conservés, rendu à 320 px en clair et sombre et axe-core. Régression H1-05 réussie. Essais au Narrateur et sur téléphone réel réservés à la recette intégrée.
- Suite : recueillir la validation de H1-06. Travail dans l'arbre local, sans commit, push ni déploiement.

### 2026-11-21 — Validation H1-06 et préparation documentaire de H1-07

- Décision : la demande de poursuivre après soumission de H1-06 est interprétée comme validation du lot (D34). Les preuves de recette restent dans l'entrée du 20 novembre.
- Fait : [périmètre H1-07 proposé](docs/refonte/09-backlog-execution.md#h1-07-proposé--photos-du-restaurant-et-des-plats) pour une photo du restaurant et une par plat. Relecture du catalogue, de la migration H1-06 et des migrations Storage disponibles dans l'arbre local sur `6857bdf`. D35 propose un stockage privé, une projection par révision et une recette de retrait portant aussi sur les URL déjà utilisées.
- Vérifications : 12 liens et ancres vérifiés, UTF-8 valide et `git diff --check` réussi. Changements limités au suivi, au backlog et au journal des décisions.
- Suite : autoriser H1-07 sur Supabase local. Intervention documentaire, sans test applicatif.

### 2026-11-21 — H1-07 — Photos du restaurant et des plats

- Autorisation : le propriétaire demande de poursuivre après soumission du périmètre local H1-07 (D35).
- Fait sur `6857bdf` : [migration H1-07](apps/bento/supabase/migrations/20261121000000_menu_photos.sql) appliquée à `bento-v1-local` sans remise à zéro. Ajout, remplacement, retrait et alternatives FR/EN pour une photo du restaurant et une par plat enregistré. Réencodage Sharp en WebP borné, bucket privé et accès aux fichiers contrôlé à chaque lecture. Les mutations suivent la révision du brouillon et les références de la version active gouvernent la lecture publique. Les fichiers retirés et non référencés restent privés en attendant une décision de conservation.
- Vérifications : 12 scénarios `test:db`, 6 scénarios `test:supabase` sur Auth/PostgREST/Storage local, 5 tests `test:menu`, lint du projet hors scripts temporaires et build de production Next.js 16.4.6 avec Webpack réussis. Diff, UTF-8 et liens techniques H1-07 vérifiés.
- Chromium sur le build de production : JPEG/PNG/WebP, redimensionnement et suppression EXIF, limites d'octets et de pixels, retour du focus après erreur, cloisonnement A/B/visiteur, modification du texte alternatif sans nouveau fichier, anciennes URL en HTTP 404 après remplacement et retrait, cache `no-store`, optimiseur refusé, prix encore lisible en cas d'image inaccessible, 320 px CSS clair/sombre et axe-core. Régression H1-06 réussie.
- Suite : recueillir la validation H1-07. Travail dans l'arbre local, sans commit, push ni déploiement.

### 2026-11-21 — Validation H1-07 et préparation documentaire de H1-08

- Décision : la demande de poursuivre après soumission de H1-07 est interprétée comme validation du lot (D36). Le résultat de la recette photos est consigné dans l'entrée précédente.
- Fait : [périmètre H1-08 proposé](docs/refonte/09-backlog-execution.md#h1-08-proposé--inscription-et-récupération-de-compte-restaurateur) pour l'inscription, la confirmation et la récupération du compte restaurateur sur Supabase local avec Mailpit (D37). Relecture de la connexion, de la reprise vers la gestion et de la configuration de courriel à partir de l'arbre local sur `6857bdf`. L'activation de la confirmation implique d'adapter les fixtures Auth existantes.
- Vérifications : 11 liens et ancres contrôlés, UTF-8 valide et `git diff --check` réussi. Changements limités à trois fichiers Markdown.
- Suite : autoriser H1-08 local. Intervention documentaire, sans test applicatif.

### 2026-11-21 — H1-08 — Accès au compte restaurateur

- Autorisation : le propriétaire demande de poursuivre après soumission du périmètre H1-08 sur Supabase local avec Mailpit (D37).
- Fait sur `6857bdf` : inscription, renvoi, confirmation et récupération FR/EN. Deux modèles bilingues envoyés dans Mailpit. Les liens portent leur jeton dans le fragment et demandent une action sur la page. La session temporaire de vérification ne remplace pas celle du navigateur. La reprise de l'écran de gestion passe par les chemins internes autorisés. [Configuration locale](apps/bento/README.md#h1-08--inscription-et-récupération-du-compte).
- Base : redémarrage de `bento-v1-local` avec confirmation activée et volumes conservés. La liste des huit migrations et une carte fictive H1-07 ont été retrouvées. Mailpit répond. Les fixtures des recettes de carte utilisent des comptes fictifs confirmés par l'API d'administration locale.
- Vérifications : 12 scénarios `test:db`, 6 scénarios Auth/PostgREST/Storage avec confirmation active, 5 tests `test:menu`, lint du projet hors scripts temporaires et build de production Next.js 16.4.6 avec Webpack réussis. Diff et UTF-8 vérifiés.
- Chromium avec Supabase et Mailpit locaux : inscription et renvoi FR/EN, accusés identiques pour compte connu/inconnu, lien expiré sur une fixture datée et lien réutilisé refusés, nouveau lien dans le même onglet après erreur, lien d'évitement et changement de langue, retour du focus après mots de passe différents, ancien mot de passe refusé et connexion au même brouillon avec le nouveau. Accès A/B vérifié. Les journaux Next de cette recette ne contiennent ni adresses fictives, ni mots de passe, ni liens ou jetons testés. Régression navigateur H1-07 réussie avec confirmation active.
- Suite : recueillir la validation H1-08. SMTP réel et modalités d'inscription pilote à traiter dans un lot distinct. Travail dans l'arbre local, sans commit, push ni déploiement.

### 2026-11-21 — Validation H1-08 et préparation documentaire de H1-09

- Décision : la demande de passer à l'étape suivante après soumission de H1-08 est interprétée comme validation du lot (D38). Les preuves Supabase et Mailpit restent consignées dans l'entrée précédente.
- Fait : [périmètre H1-09 proposé](docs/refonte/09-backlog-execution.md#h1-09-proposé--vérifier-la-traduction-avec-azure-translator) à partir de D18, du simulateur et de la file locale sur `6857bdf`. La documentation Microsoft a été relue pour le point d'accès standard Europe et le contrat de l'API Texte. La région effective, l'éligibilité F0 et la qualité restent à confirmer sur une ressource de recette autorisée.
- Vérifications : neuf liens locaux et ancres contrôlés, UTF-8 valide et `git diff --check` réussi. Changements limités à trois fichiers Markdown.
- Suite : soumettre le lot local à autorisation et vérifier si une ressource F0 de recette existe pour le corpus fictif. Intervention documentaire, sans appel de traduction ni test applicatif.

### 2026-11-23 — H1-09 — Adaptateur Azure Translator et recette simulée

- Autorisation : développement et recette locale sur demande de poursuivre, sans appel Azure (D39).
- Fait sur `6857bdf` : adaptateur Node FR vers EN avec point d'accès Europe fixe. Traitement ponctuel Azure limité à un restaurant fictif désigné et aux textes exacts du corpus PREP-03. Le simulateur H1-05 reste le mode par défaut. [Migration H1-09](apps/bento/supabase/migrations/20261123000000_translation_provider.sql) appliquée à `bento-v1-local` sans reset. Demande et résultat liés au bail existant, même comptage des caractères, relances bornées et suspension au quota fournisseur. Les données de configuration et les textes ne figurent pas dans les messages du traitement.
- Vérifications : 8 tests adaptateur/traitement avec transport simulé, 13 tests SQL, 7 scénarios Auth/PostgREST/Storage réels avec Azure simulé et 5 tests de valeurs. Lint, build Next.js 16.4.6 avec Webpack et `git diff --check` réussis. Les pages de production servies en HTTP local montrent la traduction EN, la correction manuelle après résultat tardif et le repli FR après quota.
- Suite : validation de la partie locale, puis essai du corpus sur une ressource F0 existante et autorisée. L'éligibilité, le traitement en Europe et la qualité restent à mesurer. Travail dans l'arbre local, sans commit, push ni déploiement.

### 2026-11-23 — Validation locale H1-09 et préparation de la recette fournisseur

- Décision : la demande de continuer après soumission de la recette simulée est interprétée comme validation de la partie locale (D40).
- Fait sur `6857bdf` avec les changements locaux : [protocole fournisseur](docs/refonte/13-traduction-fr-en.md#recette-fournisseur-h1-09) précisant la saisie, la publication, la correction EN et le relevé de qualité. Comparaison statique de la table PREP-03 et de la liste autorisée par le traitement : dix cas, onze sources à l'identique et 342 caractères pour un envoi de chaque source.
- Vérifications : cinq liens locaux et leurs ancres contrôlés, UTF-8 valide et `git diff --check` réussi. Changements de cette reprise limités au suivi, au journal et au protocole PREP-03.
- Reste : confirmer la disponibilité d'une ressource Azure Translator F0 existante et autoriser son usage pour le corpus fictif. L'éligibilité, le point d'accès Europe en conditions réelles et la qualité des sorties restent à vérifier. Intervention documentaire. Aucun appel Azure, test applicatif, commit, push ou déploiement effectué.

### 2026-11-23 — Report d'Azure et vérifications locales

- Décision (D41) : le propriétaire indique ne pas avoir de compte Azure et reporte cette étape jusqu'à la génération de revenus. Consigner le [pilote avec anglais saisi manuellement](docs/refonte/14-pilote-et-mise-en-service.md#traduction-avant-le-pilote) comme option à valider.
- Fait sur `6857bdf` avec les changements locaux : carte fictive `azure-corpus-prep03-20261123` créée et publiée dans Supabase local. La lecture EN a confirmé les dix textes de la première publication et le repli FR. La version révisée de la soupe reste à publier pendant la recette fournisseur. Aucun appel Azure.
- Vérifications relancées : 8 tests de traduction simulée, 7 scénarios Auth/PostgREST/Storage sur Supabase local, 13 scénarios SQL et 5 tests de valeurs de carte réussis. La recette navigateur intégrée, le téléphone réel et le lecteur d'écran restent à faire avant l'ouverture du pilote.
- Suite : valider le périmètre d'un pilote avec anglais manuel avant de préparer sa recette intégrée et H1-DOM. Cette reprise a modifié le suivi, le journal et la procédure pilote. Aucun commit, push, provisionnement ou déploiement.

### 2026-11-23 — H1-REC — Recette du pilote avec anglais manuel

- Décision D42 : la demande d'enchaîner après présentation de l'option valide l'anglais saisi manuellement pour le pilote. Azure reste reporté.
- Vérifications sur `6857bdf` avec les changements H1 locaux : build de production Next.js 16.4.6 avec Webpack. En Chromium, sans traitement de traduction ni Azure, repli FR balisé, saisie EN du nom de catégorie, du nom et de la description du plat et du nom et de la composition de la formule. Correction au clavier, erreur et retour du focus, cloisonnement A/B/visiteur, avertissement après republication, accès à la source FR, rendu à 320 px et axe-core vérifiés. Régressions Chromium réussies pour les informations pratiques et le partage, les photos et l'accès au compte avec Mailpit.
- Lint réussi hors scripts locaux de recette. Liens des ajouts et `git diff --check` vérifiés.
- Écart : un champ anglais vide affiche « En cours » en FR sans traduction automatique. Le [lot ciblé proposé](docs/refonte/09-backlog-execution.md#h1-rec-proposé--clarifier-langlais-manuel-dans-la-gestion) demande un état manuel explicite et l'absence de demande automatique dans ce mode. Avant recette hébergée, les restrictions locales d'Auth et de Storage nécessitent [un lot distinct](docs/refonte/14-pilote-et-mise-en-service.md#répétition-avant-bascule).
- Suite : autoriser l'ajustement H1-REC. Contrôles sur téléphone réel et au lecteur d'écran en attente. Aucun changement applicatif, commit, push, déploiement ni appel Azure.

### 2026-11-23 — H1-REC — Ajustement du mode manuel

- Autorisation D43 : après accord du propriétaire, état « À traduire manuellement » pour les champs EN vides et état « Anglais renseigné » pour les champs saisis. Statut « À revoir », édition et confirmation toujours disponibles. En mode manuel, l'écran masque les actions automatiques et la mutation Next.js refuse une demande de génération. Mode manuel par défaut, mode automatique activable côté serveur par `BENTO_TRANSLATION_MODE=automatic`. Aucun changement du schéma ou du traitement.
- Vérifications sur l'arbre local basé sur `6857bdf` : lint hors scripts locaux de recette, build de production Next.js 16.4.6 avec Webpack, huit tests de traduction et cinq tests de valeurs réussis. Chromium en mode manuel : saisie EN de cinq champs, protection des corrections en brouillon, confirmation et avertissement après republication, refus côté serveur, repli FR, isolation A/B, clavier, 320 px et axe-core. Chromium en mode automatique : demande reçue par la file simulée du seul restaurant fictif, correction visible pendant l'attente et résultat visible après traitement.
- Téléphone : carte fictive en lecture seule exposée temporairement sur le Wi-Fi local. Depuis le PC, pages FR/EN et CSS en HTTP 200, gestion en HTTP 404. Le passage FR/EN, le repli FR, le filtre et la formule passent en tactile émulé sur ce lien. Résultat attendu sur un téléphone connecté au même Wi-Fi. Le propriétaire rappelle que le Narrateur ne doit pas être utilisé à chaque correction. Aucun résultat lecteur d'écran pour cette reprise.
- Suite : recueillir le retour mobile, puis soumettre H1-REC à validation. Le lot distinct de préparation Auth/Storage hébergée reste à cadrer. Aucun appel Azure, commit, push ni déploiement.

### 2026-11-25 — H1-REC — Retour sur la carte en anglais

- La capture du propriétaire confirme l'interface EN, le repli de « Salade de saison » avec la mention « Available in French » et l'affichage des textes EN saisis pour la soupe et la formule. Les deux plats sont visibles et le filtre Vegetarian est décoché.
- Reste : confirmer le test sur téléphone réel et le résultat après activation de Vegetarian. La salade doit disparaître, la soupe et la formule rester visibles. H1-REC reste en attente de validation.

### 2026-11-25 — Validation H1-REC et cadrage H1-HOST

- « yes c ok » confirme le scénario Vegetarian demandé au propriétaire. H1-REC est validé (D44). Le modèle du téléphone et le navigateur n'ont pas été renseignés.
- [Lot H1-HOST proposé](docs/refonte/09-backlog-execution.md#h1-host-proposé--préparer-les-comptes-et-les-photos-pour-la-recette-hébergée) pour préparer les retours Auth et les accès photo à une cible de recette dédiée. Les références pointent vers les garde-fous locaux de l'arbre basé sur `6857bdf`.
- Suite : autoriser le développement local H1-HOST. Intervention documentaire.

### 2026-11-25 — H1-HOST — Comptes et photos sur cible explicite

- Autorisation D45 : développement et vérification locales. Sur `6857bdf` avec les changements H1 locaux, [le contrôle de cible](apps/bento/src/lib/recipe-target.ts) exige une URL HTTPS de projet sur le domaine Supabase standard, identique à l'URL approuvée côté serveur. Les retours de compte utilisent l'origine HTTPS approuvée et les chemins FR/EN définis par le code. Storage charge seulement la clé du mode choisi, derrière les vérifications existantes. [Configuration et procédure](apps/bento/README.md#h1-host--comptes-et-photos-en-recette-hébergée).
- Vérifications : sept tests `test:menu` dont les configurations refusées, lint hors scripts locaux de recette et build de production Next.js 16.4.6 avec Webpack réussis. Les noms de variables privilégiées sont absents des fichiers statiques du build.
- Chromium sur Supabase et Mailpit locaux : confirmation et renvoi FR/EN, adresses connues ou inconnues, récupération, liens expirés et réutilisés, retour au brouillon et isolation A/B. Photos : dépôt et réencodage, isolation A/B/visiteur, retrait et refus des anciennes URL. Le premier rejeu a rencontré le port occupé par la carte temporaire H1-REC. L'ancien lien a été fermé et le rejeu a réussi.
- Configuration HTTPS simulée avec transport redirigé en boucle locale : quatre URLs de retour Auth vérifiées, contrôle du jeton, zéro requête Auth en cas d'origine incohérente et recette Chromium des photos réussie. Projet Supabase hébergé, TLS et SMTP réels restent à vérifier. Aucun provisionnement, commit, push ni déploiement.

### 2026-11-25 — Projet Supabase déclaré et inventaire de l'archive Storage

- Le propriétaire a fourni l'adresse du projet Supabase `kdvsqghroiqhzpynmjry` après s'être connecté. La CLI ne confirme toujours pas l'accès distant. L'état du projet et son affectation à la recette restent à confirmer.
- [Inventaire de l'archive](docs/refonte/12-permissions-et-inventaire.md#archive-storage-transmise-le-25-novembre-2026) : 64 images techniquement réutilisables après sélection et rattachement, aucun export PostgreSQL. Vérifications en lecture seule sur l'arbre basé sur `6857bdf` : 64 CRC concordants et conversion WebP réussie en mémoire pour les 64 images.
- Suite : confirmer l'affectation du projet avant toute opération distante. Si une reprise du catalogue est souhaitée, obtenir un export logique de l'ancienne base et faire arbitrer la reprise. Aucun fichier image extrait sur disque et aucune restauration effectuée.

### 2026-11-25 — Départ sans reprise et vérification de l'accès Supabase

- Décision D46 : le propriétaire confirme un départ de zéro sans reprise de données ni des photos historiques.
- Vérification en lecture seule : `supabase projects list` confirme l'absence de session authentifiée pour la CLI de cette session. L'environnement applicatif n'indique pas de cible Supabase hébergée. L'accès à la base distante et son état restent à vérifier après connexion.
- Suite : confirmer la cible de recette et autoriser l'accès et l'initialisation du projet dédié. Aucune écriture distante.

### 2026-11-25 — Connexion CLI et liaison du projet Supabase

- Demande : connecter la CLI et lier Bento V1 à `kdvsqghroiqhzpynmjry`. Le propriétaire a validé l'authentification interactive après relance de la CLI locale en mode texte.
- Liaison réussie depuis `apps/bento`. La référence a été vérifiée dans les métadonnées locales ignorées par Git. `supabase init` déjà satisfait par la configuration existante, dont l'empreinte est restée identique.
- Accès vérifié : `select 1 as bento_access` exécuté sur le projet lié via `supabase db query --remote --read-only`. Aucune migration appliquée ni restauration. Prochaine action : confirmer la cible de recette et autoriser son initialisation.

### 2026-11-25 — Préparation de l'initialisation distante

- Inventaire PostgreSQL en lecture seule sur `kdvsqghroiqhzpynmjry` depuis l'arbre sur `6857bdf` : zéro table dans `public` et `bento_private`, aucun compte Auth ni bucket Storage, absence de registre de migrations Supabase. Neuf migrations locales recensées. Aucune écriture distante.
- Nom : l'interface et le titre de page s'affichent déjà comme « Bento ». Le chemin `apps/bento/` désigne le sous-projet neuf à côté des sources historiques, conformément à l'[ADR 0003](docs/refonte/adr/0003-socle-v1.md). Aucun changement de nom effectué.
- Suite : autoriser l'application des neuf migrations sur le projet lié, vérifier le schéma et les droits, puis préparer l'origine HTTPS et le SMTP de recette.

### 2026-11-25 — Renommage Bento et initialisation de la cible Supabase

- Autorisation D47 : renommer le sous-projet et appliquer ses neuf migrations sur `kdvsqghroiqhzpynmjry`. Déplacement vérifié octet pour octet sur 95 fichiers avant ajustement du nom npm et des liens. La pile Docker locale réutilise ses volumes sous l'identifiant `bento-v1-local`. Liaison distante conservée dans les métadonnées locales ignorées par Git.
- Simulation conforme puis application des neuf migrations sur la cible vide. Vérifications distantes : registre identique aux neuf versions locales, RLS active sur les quatre tables publiques du catalogue, lecture directe anonyme interdite sur ces tables, schéma privé fermé, fonctions de lecture publique ouvertes au rôle `anon`, photos de brouillon fermées au visiteur et bucket WebP privé. Aucun compte, carte ou fichier importé.
- Limite : le rôle SQL de lecture seule utilisé pour l'inventaire n'a pas le privilège d'exécuter la fonction de lecture des cartes. La vérification fonctionnelle HTTP avec le rôle `anon` et la recette Auth/Storage hébergées restent à faire.
- Après renommage : sept tests de valeurs et sept scénarios Supabase locaux passent. Lint hors scripts temporaires, build de production Next.js 16.4.6 avec Webpack, 38 liens déplacés et diff vérifiés. Aucun commit, push ni déploiement.
- Suite : définir l'origine HTTPS et le SMTP, puis autoriser la répétition sur le projet de recette.

### 2026-11-25 — Préparation HTTPS et SMTP de la recette

- Sur `kdvsqghroiqhzpynmjry` et l'arbre local basé sur `6857bdf`, les lectures publiques FR et EN renvoient HTTP 200 et `null` pour une carte absente. La table `restaurants` refuse la lecture directe anonyme en HTTP 401. Auth expose l'inscription par e-mail avec confirmation. Le SMTP personnalisé n'est pas confirmé par la prévisualisation CLI, sans écriture locale ou distante.
- Consultation DNS publique : NXDOMAIN pour A/AAAA/CNAME sur `recette-bento.mtmd.fr` et `bento.mtmd.fr`. MX du domaine chez Hostinger. `recette-bento.mtmd.fr` est proposé pour la recette. L'onglet hPanel mène à l'écran de connexion, donc le forfait et les boîtes disponibles restent à vérifier.
- Archive locale `apps/bento/.supabase-local/bento-recette.zip` ignorée par Git. Les 72 fichiers de source et de build ont été comparés par SHA-256 à l'arbre de travail. La [procédure de répétition](docs/refonte/14-pilote-et-mise-en-service.md#répétition-avant-bascule) donne les réglages. Aucun paramètre Supabase, DNS ou SMTP modifié, aucun e-mail envoyé et aucun déploiement.

### 2026-11-25 — Vérification du forfait Hostinger et de la messagerie

- Après connexion du propriétaire, hPanel affiche **Business** dans Web Apps. Hostinger prend en charge Next.js sur ce forfait, avec import ZIP. [Déploiement Node.js](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)
- La rubrique Emails de `mtmd.fr` affiche **Free Business Email**, une boîte sur 100 et 99 places restantes. La page de gestion affiche une vérification du contact du domaine en attente et un avertissement sur l'envoi et la réception. Aucune vérification d'envoi SMTP à ce stade. [Vérification du contact Hostinger](https://www.hostinger.com/support/1583443-how-to-verify-domain-registrant-s-contact-details-at-hostinger/)
- Suite : retour du propriétaire après vérification du contact. Confirmer ensuite un expéditeur dédié et autoriser les opérations de recette. Aucun site ni boîte créé, aucun e-mail envoyé et aucun réglage modifié.

### 2026-11-25 — Vérification du contact de mtmd.fr confirmée

- Le propriétaire confirme la vérification. Dans hPanel, le domaine apparaît actif et l'avertissement de vérification a disparu de la gestion des boîtes. Le forfait e-mail affiche 99 places restantes. L'envoi SMTP n'a pas été testé.
- Suite proposée : créer une boîte dédiée `bento@mtmd.fr`, l'utiliser dans Supabase Auth et déployer l'archive sur `recette-bento.mtmd.fr`. Ces actions attendent l'autorisation du propriétaire. Aucun réglage Hostinger ni Supabase modifié.

### 2026-11-25 — Préparation du déploiement Hostinger inclus

- D48 : le propriétaire autorise la recette sans surcoût. hPanel a confirmé le sous-domaine gratuit sur le forfait Business, ainsi que 99 boîtes disponibles dans Free Business Email. Préparation du formulaire de `bento@mtmd.fr`. Le mot de passe reste à définir dans hPanel.
- Zone DNS lue avant préparation du déploiement. NS Hostinger, deux MX, SPF et DMARC en TXT et trois enregistrements DKIM à préserver. Dernier instantané observé `197577161` du 17 novembre. Aucune modification DNS manuelle.
- Archive `bento-recette.zip` importée dans le formulaire de compilation sur le sous-domaine exact. Hostinger a détecté Next.js, Node.js 24, racine `./` et `npm run build`. Les six variables publiques sont renseignées. Le champ `BENTO_HOSTED_SUPABASE_SECRET_KEY` reste à remplir avant de cliquer sur Déployer. Les deux onglets des formulaires sont laissés pour la saisie privée.
- Supabase `kdvsqghroiqhzpynmjry` : seule l'origine `https://recette-bento.mtmd.fr` et les quatre URLs de retour Auth FR/EN ont été appliquées et relues par la CLI. Les corps HTML des deux modèles de courriel restent à installer et le SMTP à configurer. Aucun courriel d'essai envoyé et aucun build Hostinger lancé.

### 2026-11-25 — Déploiement HTTPS de la recette et reprise SMTP

- Le propriétaire a créé la boîte `bento@mtmd.fr`, active dans hPanel, et renseigné la clé serveur avant de lancer le déploiement. Le premier build a échoué, car la glibc de Hostinger ne charge pas les composants natifs de Turbopack. Relance avec une archive de 72 fichiers dont seule la commande de compilation dans `package.json` diffère (`next build --webpack`). Le manifeste du dépôt n'a pas été modifié.
- Vérification après relance : les pages de connexion FR/EN, d'inscription FR et de récupération EN répondent en HTTP 200 avec le titre et les libellés Bento sur `https://recette-bento.mtmd.fr`. DNS public résolu, redirection HTTP vers HTTPS observée et deux MX du domaine inchangés.
- Supabase Auth : le formulaire SMTP a été préparé sur `kdvsqghroiqhzpynmjry` avec `smtp.hostinger.com`, port 465, expéditeur et utilisateur `bento@mtmd.fr`. Mot de passe à saisir par le propriétaire. L'accès navigateur est indisponible dans la reprise et la CLI n'a pas permis de vérifier l'enregistrement. Supabase Free exige un SMTP personnalisé pour éditer les modèles sur un nouveau projet. [Changement Supabase](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)
- Reste : vérifier le SMTP, installer les modèles de confirmation et de récupération puis tester réception, comptes, publication et photos. Aucun e-mail d'essai envoyé. Le pilote H1-DOM reste à autoriser.

### 2026-11-25 — Vérification des retours HTTPS Auth

- Les pages de connexion et les quatre routes de confirmation et de récupération FR/EN ont répondu en HTTPS 200 avec le titre Bento. Ce contrôle vérifie les destinations sans jeton ni envoi d'e-mail.
- Le navigateur intégré n'est pas accessible à cette session et le SMTP ne peut pas être confirmé avec la CLI disponible. Aucun modèle ou réglage distant modifié. Reprise après confirmation de l'enregistrement SMTP et accès à la console Supabase.

### 2026-11-25 — Réglages SMTP enregistrés

- Après confirmation du propriétaire, le diff de configuration Supabase en lecture seule expose six propriétés SMTP enregistrées, dont l'hôte Hostinger, le port, l'expéditeur et l'utilisateur. Aucun secret lu ou affiché. La livraison reste à tester.
- Le navigateur intégré reste indisponible pour la session. Les corps des modèles de [confirmation](apps/bento/supabase/templates/confirm.html) et de [récupération](apps/bento/supabase/templates/recovery.html) restent à installer. Aucun modèle modifié et aucun message envoyé.

### 2026-11-25 — Retour du propriétaire sur l'accès au compte hébergé

- Le propriétaire confirme que son test d'accès au compte fonctionne sur la recette. L'installation des deux modèles et la couverture exacte de l'inscription, de la confirmation et de la récupération n'ont pas été précisées.
- Reprise possible dans un nouveau chat Bento : terminer les vérifications H1-HOST en suivant la procédure de répétition. La mise en ligne du pilote relève d'une autorisation distincte. Aucun commit ni push effectué pendant cette reprise.

### 2026-11-25 — H1-HOST — Modèles Auth bilingues en recette

- Vérifications sur le déploiement de l'arbre basé sur `6857bdf` : les deux pages de connexion et les quatre routes de retour de compte répondent en HTTPS 200. La CLI confirme l'origine Auth `https://recette-bento.mtmd.fr`, les quatre retours sur cette origine et la référence `kdvsqghroiqhzpynmjry`, identique à celle du fichier de préparation du déploiement. Le premier enregistrement a été refusé par le contrôle automatique à cause du libellé Supabase « main PRODUCTION ». Après vérification de la cible, les deux sujets et corps bilingues ont été enregistrés puis relus dans la console. Les aperçus affichent les liens FR/EN utilisant `.RedirectTo` et `.TokenHash`.
- Le propriétaire confirme avoir testé la création de compte et la connexion. Demande d'inscription envoyée à la boîte de test autorisée `bento@mtmd.fr`. Une lecture SQL ciblée confirme l'existence du compte et indiquait une adresse encore non confirmée au moment du contrôle. Le message neutre de l'application ne prouve pas la remise. Un JPEG fictif est prêt dans le dossier de recette ignoré par Git.
- Suite : relever la réception et la confirmation, vérifier la récupération, puis publier et consulter une carte fictive en FR/EN. Vérifier le dépôt, le cloisonnement et la révocation des URL de photos après retrait et republication. Aucun changement de code, de DNS ni de déploiement applicatif. Aucun commit ni push.

### 2026-11-25 — H1-HOST — Confirmation, réception de la récupération et carte publiée

- Auth sur `kdvsqghroiqhzpynmjry` : premier courriel reçu, lien refusé et âge de 92 minutes relevé ensuite. Durée Auth confirmée à 3 600 secondes. Un renvoi a abouti à l'écran `account=confirmed` signalé par le propriétaire, puis à une adresse confirmée relevée en SQL. Le courriel de récupération demandé depuis l'écran EN a été reçu avec un lien vers `/en/account/reset-password`. La demande est enregistrée côté Supabase. La fin du changement de mot de passe et la reconnexion restent à confirmer. Aucun jeton consigné.
- Carte fictive « Bistro Démo Bento H1-HOST » créée dans la session de recette ouverte, dans un nouveau restaurant distinct du brouillon existant du propriétaire. Première publication depuis l'aperçu. Deux lectures publiques sans session ont confirmé HTTP 200, `lang` FR/EN, catégorie, nom et description localisés et prix de 12,50 EUR. [Carte FR](https://recette-bento.mtmd.fr/fr/menu/bistro-demo-bento-h1-host-ed826830a73547ad88cfd827dd1165cd) · [Carte EN](https://recette-bento.mtmd.fr/en/menu/bistro-demo-bento-h1-host-ed826830a73547ad88cfd827dd1165cd).
- Photos : le sélecteur s'ouvre mais le pilotage n'a pas joint le JPEG local au formulaire. Aucun enregistrement de photo confirmé. Le propriétaire a été invité à joindre le fichier de test dans les informations du restaurant fictif et à enregistrer le brouillon. Reprendre avec la vérification de la visibilité en brouillon, l'accès d'un autre compte, la publication et le retrait avec révocation de l'ancienne URL. Aucun changement de code, commit, push ni bascule du domaine pilote.

### 2026-11-25 — H1-HOST — Récupération validée et fichier transmis déplacé

- Le propriétaire confirme le changement de mot de passe puis la connexion sur le compte de test. La lecture SQL a relevé une connexion après la demande et la consommation du lien. Sans session, les routes d'aperçu et d'informations du Bistro Démo redirigent vers la connexion en HTTP 307. Depuis la session de l'autre compte, l'aperçu affiche « Brouillon indisponible ».
- `img.png`, capture de l'écran du premier plat, a été déplacé à la demande du propriétaire de la racine vers `apps/bento/.supabase-local/img.png`. Empreinte SHA-256 identique, destination ignorée par Git et format PNG de 913 × 842 vérifié. La capture reste locale. Aucun dépôt de photo dans le brouillon du Bistro Démo lors du contrôle. Reprendre avec le compte propriétaire du Bistro Démo et le fichier fictif préparé, puis vérifier le cycle hébergé des photos.

### 2026-11-25 — H1-HOST — Cycle photo vérifié en recette

- Cible confirmée : `https://recette-bento.mtmd.fr` et Supabase `kdvsqghroiqhzpynmjry`, déploiement issu de l'arbre basé sur `6857bdf`. Deux comptes fictifs ont été provisionnés sans courriel et connectés par le formulaire HTTPS. L'essai a créé une carte fictive distincte et soumis le JPEG préparé au formulaire de photo du restaurant, en HTTP multipart.
- Dépôt : JPEG réencodé en WebP de 640 × 480, servi avec `Cache-Control: no-store` au propriétaire (HTTP 200). L'URL de brouillon renvoie HTTP 404 à l'autre compte et au visiteur. Après publication, l'image publique répond en HTTP 200 et les cartes FR/EN référencent la photo avec le texte alternatif de leur langue.
- Retrait : l'URL de brouillon retourne HTTP 404 au propriétaire après enregistrement du retrait. La photo reste accessible sur la version publique jusqu'à republication. Après republication, son ancienne URL publique renvoie HTTP 404 et la carte ne référence plus le média. [Carte de contrôle](https://recette-bento.mtmd.fr/fr/menu/bento-photos-recette-eec636bdb3db-faf4abdd84ea4adb81ceabd703a94423).
- Limite : ce rejeu vérifie la photo du restaurant par les formulaires hébergés, via HTTP. Le sélecteur de fichiers du navigateur piloté et la variante photo de plat n'ont pas été rejoués sur l'hébergement. Cette dernière a été vérifiée en local lors de H1-07 et H1-REC. Le script de preuve et le JPEG sont ignorés par Git. Aucun changement de code, commit, push ou déploiement. H1-DOM reste soumis à la validation du MVP, à la répétition du retour arrière et à une autorisation explicite.

### 2026-11-25 — H1-DOM — Préparation de la répétition

- Relevé en lecture seule : `bento.mtmd.fr` renvoie NXDOMAIN pour A, AAAA et CNAME via Google Public DNS et pour A auprès des deux serveurs faisant autorité. La recette renvoie HTTPS 200 avec les libellés attendus sur la connexion et la carte FR/EN, et HTTP 301 vers HTTPS.
- hPanel montre deux entrées en recette : le ZIP Webpack actuel et le ZIP initial en échec de compilation. L'archive Webpack locale contient 72 fichiers. Les 71 fichiers hors manifeste correspondent à l'arbre basé sur `6857bdf`. Empreinte, identifiant du build, procédure de création d'un point de repli et critères de restauration consignés dans le [dossier de validation](docs/refonte/14-pilote-et-mise-en-service.md#dossier-de-validation-du-25-novembre-2026).
- À valider : cible de répétition et autorisation de créer un point de repli réussi, cible Supabase séparée pour le pilote et capacité sans surcoût. Le retour arrière et la restauration de données restent à exécuter sur leur cible autorisée. Aucun changement déployé, DNS, sauvegarde distante, commit ni push.

### 2026-11-25 — H1-DOM — Retour arrière de la première mise en ligne

- Le propriétaire questionne l'intérêt de redéployer à l'identique la recette déjà testée. La proposition de redéployer le même ZIP est retirée du dossier. La recette H1-HOST reste la preuve applicative. Le retour à un build précédent devient pertinent lors d'une mise à jour du pilote avec une version antérieure réussie et compatible.
- Au premier lancement, le repli consiste à retirer l'exposition de `bento.mtmd.fr` et à préserver les données et réglages utiles au diagnostic. L'essai isolé de restauration reste à préparer. Intervention documentaire, aucun redéploiement ni changement DNS.

### 2026-11-25 — H1-DOM — Restauration locale sur données fictives

- Deux piles Docker locales neuves et distinctes, à partir des neuf migrations Bento de l'arbre sur `6857bdf`. Point de sauvegarde à 16 h 04 min 42 s (Europe/Paris). Export PostgreSQL en mémoire (7 602 octets), avec utilisateurs et identités Auth ainsi que le catalogue, les publications et les traductions. Copie du WebP séparée via Storage, à partir de l'objet privé. Export et copie en 0,97 s.
- Restauration transactionnelle sur la cible vide et transfert du WebP. Comptages identiques : deux comptes, un restaurant, une catégorie, un plat, une publication et un fichier. Les deux comptes se reconnectent avec leur identité d'origine. Le brouillon reste réservé au propriétaire. Cartes FR/EN identiques à la source, traduction anglaise saisie et description FR conservée en repli. Publication et référence photo vérifiées, bucket privé et empreinte du fichier identique. Restauration et vérification en 2,25 s, hors démarrage des piles. Mesure sur le seul jeu fictif local.
- Les deux piles temporaires ont été arrêtées et la pile locale habituelle reste active. Aucune écriture hébergée, sauvegarde de données réelles, modification de code, bascule DNS, commit ou push. La procédure d'export du futur pilote et son stockage chiffré restent à confirmer.
- Inventaire Supabase en lecture seule : un seul projet visible dans l'organisation de recette, situé en `eu-west-1`. Le forfait Free prévoit deux projets actifs par quota, partagé dans les organisations où l'utilisateur est propriétaire ou administrateur. L'éligibilité réelle d'un projet pilote reste à vérifier avant sa création. [Quota Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase).

### 2026-11-25 — H1-DOM — Éligibilité du projet pilote

- Console Supabase en lecture seule : l'organisation de la recette est sur Free. Le formulaire de création s'ouvre avec cette organisation, région Europe, et sans demande de mise à niveau. Le formulaire ne chiffre pas l'opération. L'accès au formulaire ne garantit donc pas que la création passe le quota global.
- Suite proposée : créer `bento-pilote` dans cette organisation seulement si gratuit, vérifier la cible vide puis appliquer les neuf migrations du dépôt après accord explicite. Aucune création, migration ou mise en ligne effectuée.

### 2026-11-25 — H1-DOM — Projet Supabase pilote initialisé

- Autorisation explicite D49 : création et initialisation sur Free, sans surcoût. `bento-pilote` (`wtqhwsxwzfmzfqsdjcqn`) créé en `eu-west-1`, état `ACTIVE_HEALTHY`. Le projet de recette reste lié au workspace. L'inventaire initial a constaté zéro table Bento, compte Auth, bucket ou objet et aucun historique de migrations.
- Les neuf migrations de l'arbre sur `6857bdf` sont listées dans la simulation puis appliquées à la seule référence pilote, sans données de peuplement. L'historique distant concorde. RLS active sur les quatre tables du catalogue, lecture anonyme directe refusée en HTTP 401, schéma privé fermé, accès anonyme aux photos de brouillon absent, bucket WebP privé et politique restrictive présents. Les deux lectures publiques FR/EN d'une carte absente répondent HTTP 200 avec `null`. Aucun compte ni objet importé.
- Reste : dispositif de sauvegarde du pilote, configuration Auth et hébergement, puis validation et mise en service sous autorisation distincte. Aucun réglage Auth/SMTP, déploiement, changement DNS, commit ou push effectué.

### Format des prochaines entrées

Date (Europe/Paris), ID, objectif ; fait et fichiers ; vérifications réellement exécutées/résultats ; décisions ou blocages ; reste à faire et prochaine tâche ; état commit/push si pertinent. Ajouter chronologiquement sans effacer les preuves des sessions précédentes.

### 2026-11-25 — Priorité UX/UI avant pilote

Plan intégré après revue par deux agents. Base de travail locale sur 6857bdf. Figma et arbitrages visuels attendus.

### 2026-11-25 — Playground et base Figma

Kit communautaire éditable référencé dans le plan. Galerie locale FR/EN avec composants Bento et données fictives. Build Webpack et TypeScript réussis, lint sans erreur (39 avertissements dans les scripts locaux), deux routes vérifiées en HTTP 200. Reste à rapprocher les variables de la copie Figma des tokens existants et à compléter les variantes avec chaque lot. Pilote suspendu.
