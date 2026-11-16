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
