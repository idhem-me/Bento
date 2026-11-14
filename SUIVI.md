# Suivi Bento — reprise de conversation

Dernière mise à jour : 14 novembre 2026 (Europe/Paris).

Ce fichier est le point d'entrée opérationnel : plan global, tâches, prochaine action et journal des sessions. Le [cadrage](docs/refonte/01-cadrage-produit.md) définit le produit ; le [journal des décisions](docs/refonte/11-journal-decisions.md) conserve les arbitrages ; le [backlog](docs/refonte/09-backlog-execution.md) détaille les tâches. Ne pas maintenir plusieurs listes de statuts concurrentes.

## État actuel

- **Objectif** : carte numérique FR/EN pour petits restaurants, UX prioritaire, responsive et accessible, sans personnalisation graphique.
- **Stratégie validée** : reconstruction à neuf avec récupération sélective de code/logique utile.
- **Phase** : conception préparatoire. Code historique conservé comme référence ; aucun nouveau socle créé.
- **Autorisé actuellement** : documentation, analyse et préparation des parcours. Aucun développement applicatif, service payant, migration ou déploiement autorisé.
- **Travail en cours** : aucun. PLAN-01 a inscrit la base neuve et `bento.mtmd.fr` dans le plan. La prochaine tâche reste PREP-02A.
- **Git** : dépôt origin = https://github.com/idhem-me/Bento.git ; branche main ; commit de progression 6f67f77 poussé avec succès. Cette clôture du suivi est enregistrée dans un commit documentaire complémentaire. Vérifier les références locale/distante à chaque reprise ; les mentions précédentes de blocage sont historiques.

## Prochaine tâche — PREP-02A — PRÊTE

**Objectif :** détailler les parcours restaurateur et client avant toute mise en œuvre.

**Déclencheur :** « Fais la tâche suivante » autorise cette tâche préparatoire dans les limites ci-dessous, pas l'ensemble de la roadmap.

**Lire :** [consignes](AGENTS.md), [cadrage](docs/refonte/01-cadrage-produit.md), [parcours actuels](docs/refonte/04-parcours-ux.md), [questions ouvertes](docs/refonte/03-discovery-et-hypotheses.md) et [décisions](docs/refonte/11-journal-decisions.md).

**Faire :** proposer architecture de l'information, étapes et maquettes textuelles simples pour création de carte, aperçu/publication, mise à jour prix/épuisé, consultation/filtres/formules et correction de traduction. Couvrir mobile/ordinateur, FR/EN, vide/chargement/erreur/reprise. Expliciter les alternatives pour publication, filtres et correction anglaise après changement français.

**Livrables :** compléter le document des parcours, préparer les décisions à soumettre et actualiser ce suivi. Aucun code, dépendance, configuration ou appel externe payant.

**Critères de fin :** chaque parcours a étapes, résultat observable et scénarios d'échec ; les règles non validées sont marquées proposées ; présenter au propriétaire un lot de questions ciblé. À ce stade, livrable produit = EN ATTENTE DE VALIDATION, pas décision approuvée.

**Point d'arrêt :** attendre la validation PREP-02B avant de considérer les parcours approuvés. Si une réponse manque, consigner précisément la question ; ne pas inventer l'approbation.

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
| PREP-02A | Préparer les parcours détaillés | PRÊTE | Prochaine tâche ci-dessus ; précède PREP-01 pour centrer la conception sur l'UX |
| PREP-02B | Valider parcours et règles ouvertes | À FAIRE | Décision propriétaire après PREP-02A |
| PREP-01 | Qualifier permissions et risques réels | À FAIRE | Sources disponibles ; signaler tout accès manquant sans tester la production |
| PREP-03 | Comparer traduction, qualité et coût | À FAIRE | Exemples de menus et règles proposées ; choix final propriétaire |
| PREP-04 | Concevoir socle neuf et matrice de reprise | À FAIRE | PREP-01/02/03 ; schéma reproductible sur base vide, stack et emplacement à valider |
| PREP-05 | Définir référence UI et critères d'accessibilité | À FAIRE | PREP-02 ; référence shadcn et tokens à examiner |
| PREP-06 | Préparer pilote et exploitation | À FAIRE | Architecture proposée ; préparer DNS/HTTPS de `bento.mtmd.fr`, répétition et retour arrière |
| GATE-DEV | Valider conception et premier lot applicatif | À FAIRE | Décision explicite du propriétaire ; aucune autorisation déduite de la roadmap |
| H1-DB | Initialiser la base V1 neuve et isolée | À FAIRE | Début H1, après GATE-DEV et autorisation du lot ; schéma rejouable et accès vérifiés |
| H1 | Construire MVP par parcours verticaux | À FAIRE | GATE-DEV ; H1-DB avant les parcours persistants ; découper en tickets avant exécution |
| H1-DOM | Mettre en service `bento.mtmd.fr` sur le MVP relié à la base neuve | À FAIRE | Fin H1, MVP validé, répétition et retour arrière vérifiés, autorisation explicite |
| H2 | Pilote et validation produit | À FAIRE | H1-DOM vérifiée, sécurité/exploitation minimum, testeurs |
| H3 | Préparation commerciale | À FAIRE | Usage et valeur payante démontrés |
| H4 | Croissance / langues / éventuelle V2 | À FAIRE | Besoins observés et nouveaux arbitrages |

La [roadmap](docs/refonte/08-roadmap-et-priorisation.md) porte objectifs, efforts et risques. L'ordre de cette file peut évoluer avec justification dans le journal des sessions ; ne pas renuméroter les identifiants.

## Blocages et décisions ouvertes

Aucun blocage empêchant PREP-02A. À traiter avant développement : publication/brouillon, filtres exacts, traductions corrigées après changement source, fournisseur et quotas, stack/hébergement, emplacement du socle neuf et devenir des routes historiques. Les permissions déployées n'ont pas été vérifiées.

## Procédure de reprise et de mise à jour

1. Lire AGENTS.md puis ce fichier ; vérifier branche, HEAD, état Git et changements locaux. Préserver tout travail non commité et ne pas le confondre avec un travail manquant.
2. Si une tâche est EN COURS, examiner ses fichiers/preuves et reprendre au point indiqué. Un statut ancien ne justifie pas de recommencer ou d'écraser le travail.
3. Sinon, prendre la prochaine tâche PRÊTE dont les dépendances et autorisations sont satisfaites. Si aucune n'est prête, présenter la décision ou information manquante ; ne pas franchir un jalon silencieusement.
4. Avant travail, renseigner EN COURS, objectif et point de reprise. Ne pas lancer plusieurs tâches pour une simple demande « suivante ».
5. Après travail, vérification ou interruption, actualiser état, preuves, reste à faire, prochaine action et journal ci-dessous. Ajouter toute décision au journal des décisions, avec son statut réel.
6. En cas de fin imprévue, le prochain agent reconstruit l'état depuis fichiers/Git et note la reprise. Ne jamais affirmer un test, commit ou push non observé.

Pour une question sans changement au projet, ne pas ajouter d'entrée vide. Pour tout travail effectif ou décision affectant la suite, mettre ce fichier à jour avant la réponse finale. Garder les entrées concises, sans secrets, avec des liens relatifs utilisables sur Windows et Mac.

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

### Format des prochaines entrées

Date (Europe/Paris), ID, objectif ; fait et fichiers ; vérifications réellement exécutées/résultats ; décisions ou blocages ; reste à faire et prochaine tâche ; état commit/push si pertinent. Ajouter chronologiquement sans effacer les preuves des sessions précédentes.
