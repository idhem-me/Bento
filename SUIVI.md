# Suivi Bento — reprise de conversation

Dernière mise à jour : 17 novembre 2026 (Europe/Paris).

Ce fichier est le point d'entrée opérationnel : plan global, tâches, prochaine action et journal des sessions. Le [cadrage](docs/refonte/01-cadrage-produit.md) définit le produit ; le [journal des décisions](docs/refonte/11-journal-decisions.md) conserve les arbitrages ; le [backlog](docs/refonte/09-backlog-execution.md) détaille les tâches. Ne pas maintenir plusieurs listes de statuts concurrentes.

## État actuel

- **Objectif** : carte numérique FR/EN pour petits restaurants, UX prioritaire, responsive et accessible, sans personnalisation graphique.
- **Stratégie validée** : reconstruction à neuf avec récupération sélective de code/logique utile.
- **Phase** : socle H1-DB local dans `apps/bento-v1/`. Code historique conservé comme référence.
- **Autorisé actuellement** : H1-DB, H1-01 et H1-02 en local. Prix en EUR pour le pilote. Le déploiement et les autres lots relèvent d'autorisations distinctes.
- **Travail en cours** : H1-02 validé après l'essai mobile. H1-03 est découpé et attend l'autorisation de développement local.
- **Git** : implémentation H1-02 dans `ae44605` ; référence de suivi locale `origin/main` à `8ced5cc`.

## Tâche actuelle — H1-03 — EN ATTENTE DE VALIDATION

**Mandat autorisé** — Découpage documentaire du [lot H1-03](docs/refonte/09-backlog-execution.md#h1-03-proposé--composer-et-filtrer-la-carte).

**Reprise** — Autoriser H1-03 dans `apps/bento-v1/` sur Supabase local selon le périmètre D26. Après accord, implémenter le catalogue, les tags publiés et la consultation filtrée, puis vérifier selon les critères du lot.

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
| H1-DB | Initialiser la base V1 neuve et isolée | TERMINÉE | [Lot local](apps/bento-v1/README.md) ; rejeu PostgreSQL et accès vérifiés sur la pile Supabase locale |
| H1 | Construire MVP par parcours verticaux | EN COURS | H1-02 validé, H1-03 proposé |
| H1-01 | Publier un premier plat | TERMINÉE | Recette locale passée et lot validé par le propriétaire le 17 novembre 2026 |
| H1-02 | Mettre à jour la carte pendant le service | TERMINÉE | Recette locale réussie à `ae44605` et essai mobile confirmé par le propriétaire |
| H1-03 | Composer et filtrer la carte | EN ATTENTE DE VALIDATION | [Périmètre et recette](docs/refonte/09-backlog-execution.md#h1-03-proposé--composer-et-filtrer-la-carte) proposés ; autorisation locale attendue |
| H1-DOM | Mettre en service `bento.mtmd.fr` sur le MVP relié à la base neuve | À FAIRE | Fin H1, MVP validé, répétition et retour arrière vérifiés, autorisation explicite |
| H2 | Pilote et validation produit | À FAIRE | H1-DOM vérifiée, sécurité/exploitation minimum, testeurs |
| H3 | Préparation commerciale | À FAIRE | Usage et valeur payante démontrés |
| H4 | Croissance / langues / éventuelle V2 | À FAIRE | Besoins observés et nouveaux arbitrages |

La [roadmap](docs/refonte/08-roadmap-et-priorisation.md) porte objectifs, efforts et risques. L'ordre de cette file peut évoluer avec justification dans le journal des sessions ; ne pas renuméroter les identifiants.

## Blocages et décisions ouvertes

Restent à traiter : compatibilité du forfait Hostinger, faisabilité du SMTP, qualité et région de la traduction, devenir des routes historiques. L'état déployé et les volumes sont à confirmer si un accès de lecture est disponible. Le QR et les détails de compte restent à préciser. La portée et la valeur initiale du choix d'affichage des plats épuisés sont définies par D24.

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

- Fait : proposition de monolithe Next.js/Node et projet Supabase neuf, comparaison Hostinger/Vercel/VPS, implantation proposée dans `apps/bento-v1/`, modèle logique, projection de publication, stratégie de base vide et matrice de reprise. Voir [architecture](docs/refonte/05-architecture-et-donnees.md) et [ADR 0003](docs/refonte/adr/0003-socle-v1.md).
- Vérifications : 79 liens locaux et ancres contrôlés, UTF-8 valide, aucun motif de secret parmi les signatures recherchées, diff documentaire vérifié.
- Limites : offres vérifiées sur sources officielles. Forfait Hostinger, région du projet, SMTP, accès et restauration restent à vérifier. Aucun changement applicatif, aucune ressource créée, aucun test de runtime ni de migration effectué.
- Prochaine action : recueillir O04, consigner l'arbitrage et passer à PREP-05. La création du sous-projet et de la base relève de GATE-DEV/H1-DB.

### 2026-11-16 — PREP-04 — Validation par le propriétaire

- Décision : socle Next.js/Node, Supabase neuf, sous-projet `apps/bento-v1/`, Hostinger si compatible et version publique activée atomiquement. Consigné en D19 et dans l'[ADR 0003](docs/refonte/adr/0003-socle-v1.md).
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
- Fait : sous-projet Next.js 16.4.6 et TypeScript strict, première page utilisant les design tokens, configuration Supabase locale, migration identité/restaurant/catégorie/plat et publication, fixtures et recette SQL. Le code historique reste dans ses dossiers. Voir le [README de V1](apps/bento-v1/README.md).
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
- Fait : connexion locale et reprise, sauvegarde transactionnelle du premier plat, aperçu propriétaire, publication et lecture publique FR/EN en EUR. Styles par design tokens uniquement ; contrôles Base UI et thèmes système. Migration et tests confinés à `apps/bento-v1/`.
- Preuves : lint et build Next.js 16.4.6, quatre tests SQL embarqués et quatre tests de valeurs/reprise. Sur un build de production et une API fictive en boucle locale, vérification HTTP des formulaires de connexion, sauvegarde et publication, redirection de reprise, refus B, `no-store` et distinction carte absente/panne. Les tests HTTP ne remplacent pas Supabase Auth/PostgREST réels.
- Reste : Docker ou Podman indisponible sur le poste. Rejouer les migrations sur la pile complète, exécuter `test:supabase` et la recette navigateur (clavier, mobile et thèmes) sur des comptes locaux fictifs. Lot gardé EN COURS. Aucun déploiement effectué.

### 2026-11-17 — H1-01 — Vérifications navigateur

- Fait : recette Chromium avec données fictives et API simulée sur le build `e62fa51`. Outils de test téléchargés dans le dossier local ignoré, sans ajout au verrou du projet.
- Preuves : connexion et lien d'évitement au clavier, focus et association du message après prix invalide, conservation de la saisie, correction et publication au clavier, aperçu refusé à B, FR/EN et langue du contenu, changement de langue au toucher simulé. Pas de débordement horizontal aux cas vérifiés à 320 px ; carte longue vérifiée à 200 % de taille de texte en clair et sombre. Axe-core 4.14.1 n'a signalé aucune violation sur cinq états testés.
- Reste : scénario réel Auth/PostgREST, lecteur d'écran et appareil tactile réel. Aucun moteur Docker/Podman détecté, WSL absent, aucun service à l'écoute sur le port Supabase local 55321. La version de Windows et la mémoire observées permettent d'étudier WSL 2 et Docker Desktop ; virtualisation et droits administrateur à confirmer.
- Prochaine action : convenir de l'environnement de recette (machine équipée ou installation sur ce poste), puis suivre le [README Bento V1](apps/bento-v1/README.md#recette-auth-et-api). H1-01 reste EN COURS.

### 2026-11-17 — H1-01 — Préparation de la pile locale sur Windows

- Autorisation : le propriétaire valide la préparation de WSL 2 et Docker Desktop sur ce poste.
- WSL : installation avec élévation et sans distribution additionnelle terminée avec le code 0. Le binaire WSL 3.0.5 est présent et DISM a lancé l'activation de `VirtualMachinePlatform`. Windows signale `RebootPending`. La capacité à démarrer WSL 2 reste à confirmer après redémarrage. [Installation WSL](https://learn.microsoft.com/windows/wsl/install)
- Docker : téléchargement officiel dans `apps/bento-v1/.supabase-local/` (ignoré par Git), signature Authenticode valide, éditeur Docker Inc. L'installation pour le compte Windows a renvoyé le code 1, avec `Virtual Machine Platform` inactive dans son journal. Relancer après le redémarrage et suivre les étapes de premier démarrage. [Installation Docker Desktop pour Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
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

### Format des prochaines entrées

Date (Europe/Paris), ID, objectif ; fait et fichiers ; vérifications réellement exécutées/résultats ; décisions ou blocages ; reste à faire et prochaine tâche ; état commit/push si pertinent. Ajouter chronologiquement sans effacer les preuves des sessions précédentes.
