# Roadmap et priorisation

Le [plan UX/UI avant pilote](15-plan-ux-ui.md) détaille les tranches, les composants et les critères de recette. Le [suivi](../../SUIVI.md) porte le point de reprise.

Statut : proposition qualitative à valider, adaptée à une reconstruction à neuf avec récupération sélective. Aucune date ferme.

## Méthode

MoSCoW définit le périmètre ; impact/effort aide les arbitrages ; risques et dépendances fixent l'ordre réel. RICE seulement avec données de portée/impact/confiance/effort défendables. Pas de scores inventés.

P0 : sécurité/fonctionnement bloquant. P1 : valeur MVP. P2 : amélioration importante. P3 : futur. Efforts XS/S/M/L/XL relatifs ; investigations S, parcours M/L, intégration incertaine L. Ils seront réestimés après conception.

## Initiatives proposées

| Epic | Problème | Valeur | Solution envisagée | Priorité | Effort | Risques | Dépendances | Succès |
|---|---|---|---|---|---|---|---|---|
| Accès et fondations | Risques historiques et base non reproductible | Confiance | Nouveau socle minimal, permissions testées, reprise sélective | P0 avant ouverture | L | Reprendre une faille | Audit, ADR stack | Tests interboutiques et restauration satisfaits |
| Publication autonome | Démarrage encore non observé | Première carte utile | Guide, saisie, aperçu, publication | P1 / Must | L | Abandon | Règles publication, données | Restaurant publie sans intervention technique |
| Carte maintenable | Changements de service | Valeur récurrente | Catalogue, prix, disponibilité binaire | P1 / Must | M | Perte de modifications | Modèle catalogue | Prix/épuisé correctement reflétés |
| Consultation et choix | Menus difficiles à comprendre | Lecture et choix | Responsive, catégories, filtres, formules | P1 / Must | L | Filtres trompeurs | Parcours, tokens, tags | Scénarios client validés |
| Bilingue | Charge de traduction | Accueil touristique | Traduction stockée, publication automatique, correction | P1 / Must | L | Coût, erreurs, écrasement | Fournisseur/ADR, règles | Échec et correction maîtrisés |
| Partage et informations | Présence web fragmentée | Accès direct | Infos pratiques, URL et QR | P1 / Must | M | Liens périmés | Publication, origine | Lien/QR ouvrent bonne carte |
| Pilote et exploitation | Valeur/fiabilité non mesurées | Apprendre sans surdévelopper | Observation, suivi minimum, support | P1 | M | Trop peu de retours | MVP et sécurité | Décision poursuivre/simplifier documentée |
| Offre avancée | Revenu non démontré | Viabilité | Tester offre avant facturation | P2 / Could | M | Surdéveloppement | Pilote/coûts | Signal de paiement sur offre concrète |
| Commandes/paiement | Extension future | Valeur potentielle | Discovery V2 séparée | P3 / Won't V1 | XL | Opérations/encaissement | Validation besoin | Nouveau cadrage approuvé |

## Horizons et jalons

| Horizon | Objectif / Epics | Dépendances | Risques | Critères de sortie | Décision |
|---|---|---|---|---|---|
| H0 Fondations | Audit, UX, architecture, sécurité, inventaire de reprise | Accès de lecture aux configurations si disponibles | Hériter des défauts | Règles détaillées validées, risques qualifiés, lot initial défini | Autoriser socle neuf précis |
| H1 MVP cohérent | Publication, catalogue, consultation, bilingue, partage | H0 et preuve de faisabilité traduction | Périmètre trop large | Parcours complets avec erreurs/reprise/accessibilité | Autoriser pilote |
| H2 Validation | Observer restaurateur et clients | Pilote recruté, exploitation minimum | Échantillon limité | Obstacles documentés et corrigés ; hypothèses réévaluées | Poursuivre, réduire ou repositionner |
| H3 Préparation commerciale | Offre, coûts, support et prérequis | Valeur démontrée | Facturation trop tôt | Offre et exploitation vérifiées | Autoriser facturation si nécessaire |
| H4 Croissance | Rétention, performance, langues ou V2 | Usages/capacité réels | Complexité et coûts | Extension justifiée par preuve | Valider chaque extension |

La traduction est étudiée dès H0 même si son parcours se livre après le socle. La sécurité ne doit pas attendre H3. Les routes historiques hors V1 ne doivent pas rester exposées par oubli.

Capacité déclarée : 1–2 heures/jour et week-end, pas de calendrier imposé. Mesurer le débit de premiers lots avant estimer une date.

## Base neuve et domaine avant le pilote

La base neuve et `bento.mtmd.fr` sont les cibles retenues ([D16](11-journal-decisions.md)). L'ordre proposé place la base sur le chemin critique des premiers parcours persistants et le domaine sur celui de l'ouverture du pilote.

| Moment | Priorité et travaux | Condition de passage |
|---|---|---|
| H0 — PREP-01 puis PREP-04 | Inventorier en lecture, selon accès, les données, comptes et médias éventuellement à reprendre. Concevoir le schéma V1, son initialisation reproductible et l'isolation de la base cible. | Inventaire et limites documentés ; modèle, fournisseur et lot initial soumis à validation. |
| H0 — PREP-06 | Relever le DNS public, préparer HTTPS, sauvegarde, restauration, critères d'arrêt, retour arrière et retours d'authentification. | [Procédure PREP-06](14-pilote-et-mise-en-service.md) et [lot initial proposé](09-backlog-execution.md#lot-initial-proposé-pour-gate-dev). Accès et forfait à vérifier avant exécution. |
| Début H1 — H1-DB | Initialiser une base neuve isolée avec le schéma V1 versionné, après GATE-DEV et autorisation du lot. | Reconstruction depuis une base vide et contrôle des accès public, propriétaires de deux restaurants et admin. Appliquer les mêmes contrôles aux médias si concernés. |
| Fin H1 — H1-DOM | Répéter sur un environnement isolé, puis mettre en service le MVP sur `bento.mtmd.fr` avec la base neuve, après validation du MVP et autorisation explicite. | Avant H2, vérifier DNS, HTTPS, URL canonique, liens et QR, lecture de carte, publication et retours d'authentification. Restauration et retour arrière testés avant bascule. |

Si l'inventaire confirme l'absence de données historiques utiles, la mise en service démarre avec une base vide initialisée. Si des données doivent suivre, préparer une reprise sélective et soumettre son périmètre à autorisation. Répéter le transfert et ses contrôles d'intégrité, sauvegarder la source, puis prévoir le traitement des écritures intervenues pendant la bascule et en cas de retour arrière. Conserver les ressources historiques.

L'ordre et les statuts opérationnels sont dans [SUIVI.md](../../SUIVI.md).
