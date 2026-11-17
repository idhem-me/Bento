# Backlog de préparation et modèle d'exécution

Périmètre et état d'autorisation des lots dans le [suivi](../../SUIVI.md). [Roadmap](08-roadmap-et-priorisation.md).

Les statuts et l'ordre courant sont uniquement dans [SUIVI.md](../../SUIVI.md). PREP-02 est séparée opérationnellement en PREP-02A (préparation des parcours) et PREP-02B (validation propriétaire). Les identifiants ci-dessous décrivent les ensembles de travail, pas un ordre d'exécution automatique.

## Tâches de préparation

| ID | Objectif / contexte | Modules ou preuves | Dépendances | Acceptation / vérification documentaire |
|---|---|---|---|---|
| PREP-01 | Confronter risques d'accès aux règles réelles et qualifier l'héritage | Supabase SQL/RLS/Storage, auth, inventaire des données, comptes et médias | Accès de lecture si disponible | Matrice public/propriétaire/autre propriétaire/admin ; preuves, limites et éléments éventuellement à reprendre |
| PREP-02 | Concevoir parcours autonome et consultation | Onboarding, catalogue, vitrine historiques comme références | Cadrage | Maquettes fonctionnelles avec vide/erreur/chargement ; étapes et critères approuvés |
| PREP-03 | Décider traduction et coût | Textes FR/EN, corrections, fournisseurs | Exemples de menus | Comparaison qualité/coût/données/échec ; règles de correction et ADR soumis |
| PREP-04 | Définir socle neuf et reprise | Modèles, utilitaires, composants historiques | PREP-01/02/03 | Matrice reprendre/adapter/réécrire/écarter avec raisons ; architecture, emplacement et stratégie d'initialisation d'une base vide proposés |
| PREP-05 | Fixer conformité UI | Référentiel shadcn, inventaire composants | PREP-02 | Référence identifiable, tokens et extensions centralisés, matrice accessibilité |
| PREP-06 | Préparer pilote et exploitation | [Procédure pilote et mise en service](14-pilote-et-mise-en-service.md) | Architecture validée | Scénarios, métriques, limites, bascule et retour arrière documentés |

Contraintes communes : lecture/analyse seulement sauf autorisation distincte ; aucun test destructif ou appel de traduction facturable sans périmètre autorisé. Pas de maquette avec DA par restaurant. Les preuves de permissions ne doivent contenir ni secret ni données sensibles. Aucun test applicatif réalisé pour préparer ces documents.

Definition of Done des investigations : livrable lié, sources et limites identifiées, options/recommandation séparées de décision, questions restantes visibles. Une proposition technique n'est pas acceptée avant validation propriétaire.

## Lot initial proposé pour GATE-DEV

**H1-DB local** — Créer le sous-projet autonome `apps/bento-v1/` avec socle Next.js/TypeScript sous Node, son verrou de dépendances et l'outillage local Supabase. Poser les migrations versionnées de base pour identité, restaurant, catégorie, plat et première projection publique. Prévoir les politiques qui isolent les données par propriétaire et n'autorisent au public que la projection publiée. Préparer des données fictives séparées des migrations. Les autres modules entreront avec leurs parcours verticaux.

**Périmètre d'autorisation soumis** — Fichiers et dépendances du sous-projet, migrations et vérifications uniquement sur une base locale isolée, documentation de reproduction. Le provisionnement distant, les comptes fournisseurs, DNS, services payants et migrations de données historiques relèvent de lots distincts. Les fichiers et scripts applicatifs historiques restent des références.

**Recette de sortie** — Installation reproductible avec les versions retenues, lint et build du sous-projet, rejeu des migrations sur base vide, contrôle public et propriétaires A/B avec fixtures, vérification de la frontière de privilège et des refus attendus. Si un écran de base est nécessaire pour le build, ses styles utilisent les design tokens. Consigner les commandes et résultats. Médias, SMTP, traduction, ouverture et administration opérationnelle suivent des lots dédiés.

## H1-01 proposé — Publier un premier plat

**Périmètre à autoriser** — Dans `apps/bento-v1/`, connecter un propriétaire local à Auth avec un compte de recette déjà créé. Permettre la création ou la reprise d'un brouillon, la saisie du nom du restaurant, d'une catégorie et d'un premier plat au prix valide, puis l'aperçu privé, la publication explicite et l'ouverture de la carte publique sans compte. Proposition pour le pilote : prix en EUR, affiché selon la locale et converti en centimes côté serveur sans flottants. Générer un slug stable à la création et gérer la collision. En cas de plusieurs restaurants, éviter de choisir un brouillon silencieusement. Voir [parcours](04-parcours-ux.md), [architecture](05-architecture-et-donnees.md) et [référentiel UI](06-design-system.md).

**Critères d'acceptation**

1. Deux propriétaires fictifs réellement authentifiés ouvrent uniquement leurs propres brouillons. Après rechargement ou reconnexion, le guide retrouve la dernière étape et les valeurs confirmées. Une erreur de prix ou de réseau laisse une indication et permet de reprendre.
2. Le propriétaire distingue enregistrer, prévisualiser et publier. La publication transmet la révision prévisualisée. Un décalage déclenche une relecture explicite. Après un résultat réseau incertain, relire l'état avant de relancer. Deux envois de la même révision convergent.
3. Le public voit la seule version active à une URL stable et ne peut ni lire l'aperçu ni publier. Un slug inconnu et un brouillon seul donnent le même état d'indisponibilité de la carte. Une panne de lecture s'affiche comme une erreur. La gestion et l'aperçu privés sont distincts du cache public.
4. Les contrôles et erreurs existent en FR/EN. Dans l'interface EN, un plat dont le texte reste en français est marqué comme tel et sa langue est indiquée. La revue couvre clavier, focus, annonces de sauvegarde et d'erreur, largeur de 320 px CSS, zoom texte à 200 % et modes clair/sombre. Tous les styles viennent des design tokens. [Recette UI](06-design-system.md#matrice-de-recette).
5. Lint et build passent. La recette SQL reste verte, la recette Auth et PostgREST passe sur la pile locale et le scénario A/B/visiteur est vérifié dans l'interface. Rapporter l'accès, le résultat observable et les chemins d'échec.

Inscription publique, récupération, SMTP, QR, gestion en service, tags, filtres, formules, médias et traduction automatique restent dans les lots suivants. Le mandat est local. La confirmation de la devise pilote et l'autorisation de modifier le sous-projet relèvent du propriétaire.

## H1-02 proposé — Mettre à jour la carte pendant le service

**Objectif** — Depuis sa carte, le restaurateur retrouve ses plats, corrige un prix ou marque un plat épuisé, puis vérifie le résultat public sans republier le brouillon.

**Périmètre à autoriser** — Dans `apps/bento-v1/` et sur Supabase local, lister les plats existants par catégorie. Permettre au propriétaire de modifier le prix en EUR, de marquer un plat épuisé ou de le remettre disponible, et de choisir l'affichage des plats épuisés. Conserver l'aperçu, le lien public et la publication groupée des changements éditoriaux. L'ajout ou le déplacement libre de plats et catégories, les filtres, les formules et la traduction suivent leurs propres lots.

**Proposition à valider** — Un réglage par restaurant, commun à ses deux langues, applicable immédiatement aux plats épuisés. Valeur initiale proposée : **Afficher le plat sans ouvrir son détail**. L'autre choix est **Masquer le plat**. Initialiser les plats existants comme disponibles. Un réglage par plat offrirait plus de souplesse, avec davantage de décisions pendant le service et d'états à expliquer. Voir [D17 et D24](11-journal-decisions.md#décisions-produit-et-organisation) et le [parcours de service](04-parcours-ux.md#3-modifier-un-prix-ou-marquer-un-plat-épuisé).

**Point de départ confirmé** — La [migration initiale](../../apps/bento-v1/supabase/migrations/20261116000000_initial_menu.sql) et la [recette intégrée](../../apps/bento-v1/tests/supabase.test.mjs) à `0c852f2` couvrent déjà le prix courant lu depuis le plat référencé par la version publiée. La disponibilité et le réglage public restent à ajouter. Prévoir une migration additive, un accès limité au propriétaire et des transitions explicites qui envoient l'état souhaité. En cas d'écriture concurrente divergente, signaler le conflit et relire l'état courant.

**Critères d'acceptation**

1. Le propriétaire retrouve un plat par catégorie et distingue ceux déjà en ligne de ceux du brouillon. Le visiteur voit un prix valide et une disponibilité actualisés dès l'enregistrement confirmé. Un plat inédit reste privé jusqu'à la publication. Republier le contenu éditorial conserve les valeurs courantes.
2. Dans les deux langues, un plat disponible ouvre son détail sans mention de disponibilité. Un plat épuisé visible porte le libellé prévu et son détail reste inaccessible au clavier comme au toucher. Un plat masqué disparaît de la carte. Le retour à la disponibilité restaure son affichage et son ouverture. Si tous les plats sont masqués, la page et l'URL restent accessibles avec un état vide explicite.
3. Une valeur invalide, une panne ou un conflit laisse une explication et permet la reprise. Une réponse incertaine déclenche une relecture avant une nouvelle tentative. Vérifier qu'un autre propriétaire et un visiteur ne peuvent modifier ni le prix, ni la disponibilité, ni le réglage du restaurant.
4. Contrôler FR/EN, clavier, focus, annonces, contraste clair/sombre et téléphone. Utiliser uniquement les design tokens. Rejouer les migrations sur base vide et sur les données fictives H1-01, puis exécuter lint, build, recette SQL, recette Auth/PostgREST et parcours A/B/visiteur.

## H1-03 proposé — Composer et filtrer la carte

**Objectif** — Permettre au restaurateur de publier une carte de plusieurs plats et catégories. Le visiteur trouve les plats qui correspondent aux critères alimentaires déclarés.

**Périmètre à autoriser** — Dans `apps/bento-v1/` et sur Supabase local, ajouter, modifier et archiver catégories et plats dans le brouillon. Ajouter les nouveaux éléments à la fin de leur liste. Permettre au propriétaire de cocher les tags **Végétarien** et **Végétalien** séparément. L'aperçu privé reprend la carte complète et mène à la publication groupée. Sur la carte publique, ajouter le sommaire par catégorie, les filtres et le décompte en FR/EN. Les déplacements, le réordonnancement manuel, les formules, les photos et la traduction automatique relèvent de tranches suivantes. Voir [parcours de consultation](04-parcours-ux.md#4-consulter-et-filtrer-les-plats-lire-les-formules) et [matrice de recette UI](06-design-system.md#matrice-de-recette).

**Point de départ confirmé** — À `ae44605`, le [socle SQL](../../apps/bento-v1/supabase/migrations/20261116000000_initial_menu.sql) représente déjà plusieurs catégories et plats, avec un ordre et un archivage. Le [guide](../../apps/bento-v1/src/app/%5Blocale%5D/manage/%5BrestaurantId%5D/page.tsx) édite le premier plat et le parcours H1-02 liste tous les plats existants pour le service. Prévoir une migration additive pour les tags, leur révision éditoriale et leur inclusion dans la projection publiée. Les plats et publications antérieurs commencent sans tag. Conserver les prix, les disponibilités courantes et les URL existantes.

**Critères d'acceptation**

1. Deux catégories avec plusieurs plats peuvent être préparées et prévisualisées par leur propriétaire. Les noms, descriptions, tags et archives restent privés jusqu'à publication. Archiver une catégorie la retire avec ses plats de la publication suivante. Un brouillon en dessous du minimum publiable affiche une indication et laisse la dernière version publique accessible. Une soumission concurrente inadéquate demande de relire le brouillon.
2. Le visiteur trouve les catégories avec le sommaire. Les deux filtres cochés exigent les deux tags. Les options proposées correspondent aux plats visibles avant filtrage. Les catégories sans résultat quittent le sommaire et la liste. Le décompte s'actualise, un état sans résultat offre une réinitialisation, et le changement de langue conserve les filtres et la section si elle est encore présente.
3. Un plat épuisé laissé visible peut correspondre aux filtres et conserve un détail désactivé. Un plat masqué sort du sommaire et du décompte. Les tags restent déclaratifs et indépendants. Un texte ou le choix d'un tag ne remplit jamais automatiquement l'autre.
4. Vérifier A/B/visiteur sur Supabase local, la migration avec les données H1-02, la reconstruction du schéma, la concurrence de publication et les régressions de prix/disponibilité. Faire passer lint et build, puis vérifier FR/EN, le clavier, les annonces du décompte sans perte de focus, les thèmes clair et sombre, 320 px CSS et le téléphone en utilisant uniquement les design tokens.

## Modèle pour chaque futur ticket de développement

- **Identifiant / Epic / priorité / effort relatif**
- **Objectif et valeur utilisateur**
- **Contexte fonctionnel et scénario**
- **Périmètre inclus / exclu**
- **Modules concernés et références historiques éventuelles**
- **Décisions approuvées / ADR liés**
- **Contraintes techniques, données, permissions et coût**
- **Exigences shadcn, FR/EN, responsive et accessibilité**
- **Dépendances**
- **Critères d'acceptation observables** (étant donné / quand / alors)
- **Tests attendus** : comportement, erreurs, accès, régression pertinente
- **Déploiement/migration/retour arrière si concernés**
- **Definition of Done** : critères et tests passés, contrôles UX réalisés, documentation actualisée, limites signalées
- **Statut et preuve de validation**

## Découpage futur proposé

Tranches verticales : publier un premier plat ; mettre à jour prix/épuisé ; consulter et filtrer ; comprendre une formule ; traduire et corriger ; partager. Ne pas reconstruire tout le frontend puis tout le backend. Chaque tranche inclut données, accès, UI et validation nécessaires.

Avant migration sensible : état initial, sauvegarde/restauration testée, répétition sur environnement isolé, critères d'arrêt et approbation. Absence de données à reprendre ne dispense pas de protéger les ressources existantes.

Le backlog historique reste dans [BACKLOG.md](../../BACKLOG.md), hors périmètre d'exécution automatique.
