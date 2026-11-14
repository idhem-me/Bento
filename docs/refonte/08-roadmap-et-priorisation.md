# Roadmap et priorisation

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
