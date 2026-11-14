# Backlog de préparation et modèle d'exécution

Statut : investigations préparatoires proposées ; aucun lot applicatif autorisé. [Roadmap](08-roadmap-et-priorisation.md).

Les statuts et l'ordre courant sont uniquement dans [SUIVI.md](../../SUIVI.md). PREP-02 est séparée opérationnellement en PREP-02A (préparation des parcours) et PREP-02B (validation propriétaire). Les identifiants ci-dessous décrivent les ensembles de travail, pas un ordre d'exécution automatique.

## Tâches de préparation

| ID | Objectif / contexte | Modules ou preuves | Dépendances | Acceptation / vérification documentaire |
|---|---|---|---|---|
| PREP-01 | Confronter risques d'accès aux règles réelles et qualifier l'héritage | Supabase SQL/RLS/Storage, auth, inventaire des données, comptes et médias | Accès de lecture si disponible | Matrice public/propriétaire/autre propriétaire/admin ; preuves, limites et éléments éventuellement à reprendre |
| PREP-02 | Concevoir parcours autonome et consultation | Onboarding, catalogue, vitrine historiques comme références | Cadrage | Maquettes fonctionnelles avec vide/erreur/chargement ; étapes et critères approuvés |
| PREP-03 | Décider traduction et coût | Textes FR/EN, corrections, fournisseurs | Exemples de menus | Comparaison qualité/coût/données/échec ; règles de correction et ADR soumis |
| PREP-04 | Définir socle neuf et reprise | Modèles, utilitaires, composants historiques | PREP-01/02/03 | Matrice reprendre/adapter/réécrire/écarter avec raisons ; architecture, emplacement et stratégie d'initialisation d'une base vide proposés |
| PREP-05 | Fixer conformité UI | Référentiel shadcn, inventaire composants | PREP-02 | Référence identifiable, tokens et extensions centralisés, matrice accessibilité |
| PREP-06 | Préparer pilote et exploitation | Usage, sauvegarde, restauration, logs, hébergement, DNS/HTTPS de `bento.mtmd.fr` | Architecture proposée | Scénarios, métriques, limites, procédure de bascule et de retour arrière, critères d'ouverture définis |

Contraintes communes : lecture/analyse seulement sauf autorisation distincte ; aucun test destructif ou appel de traduction facturable sans périmètre autorisé. Pas de maquette avec DA par restaurant. Les preuves de permissions ne doivent contenir ni secret ni données sensibles. Aucun test applicatif réalisé pour préparer ces documents.

Definition of Done des investigations : livrable lié, sources et limites identifiées, options/recommandation séparées de décision, questions restantes visibles. Une proposition technique n'est pas acceptée avant validation propriétaire.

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
