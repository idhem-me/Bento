# Risques, dépendances et validation

Statut : registre initial ; tests proposés, non exécutés. Les identifiants Axx renvoient à l'[audit](02-audit-existant.md).

## Risques à suivre

| ID | Risque / preuve | Priorité | Réduction et preuve de clôture | Responsable |
|---|---|---|---|---|
| R01 | Élévation rôle possible A01 | P0 | Vérifier grants/colonnes ; test utilisateur ne pouvant changer son rôle | Architecte + QA |
| R02 | Insertions et accès interboutiques A02/A04 ; fichiers et métadonnées soumis à des droits distincts | P0 | Sur environnement isolé, vérifier accès aux données et fichiers avec deux comptes et public | Architecte + QA |
| R03 | URL fetch non restreinte A03 | P0 si route exposée | Décider non-reprise/fermeture ou restriction vérifiée | Architecte |
| R04 | Abus de routes publiques A05 | P0 si route exposée | Inventaire surfaces, protections et quotas ; absence d'exposition hors V1 | QA |
| R05 | Paiement/commande incohérents A06–A09 | P0 si paiements réels, hors V1 cible | Ne pas reprendre ; contrôler exposition ; étude séparée V2 | PO + Architecte |
| R06 | Base non reconstructible et types incomplets A10/A11 | P1 | Nouveau modèle reproductible et permissions vérifiées | Architecte |
| R07 | Absence de non-régression A12 | P1 | Stratégie de tests ciblée sur nouveaux parcours et code repris | QA |
| R08 | Traduction incorrecte, coûteuse ou écrasée | P1 | Échantillon menus, quotas, conservation, correction et panne testées | PO + Architecte |
| R09 | Onboarding trop long / filtres confus | P1 | Observation sans assistance et simplification | Designer + PM |
| R10 | Conformité et exploitation supposées | P1 avant ouverture | Inventaire traitements, revue adaptée, restauration, support, alertes | QA + Business |
| R11 | Reconstruction reproduisant l'ancien périmètre | P1 | Matrice de reprise limitée au cadrage | PM + Architecte |
| R12 | Exposition de contenu privé si la lecture publique repose sur l'activité de la boutique et les seuls filtres d'interface | P0 avant ouverture V1 | Vérifier que seule la version publiée et ses médias sont accessibles au public, y compris hors interface | Architecte + QA |

Retirer une fonction du menu ne ferme pas ses routes. La décision de reconstruire ne corrige pas automatiquement un service historique encore déployé. État du déploiement à confirmer.

La [matrice PREP-01](12-permissions-et-inventaire.md) documente les règles du dépôt, les écarts pour la V1 et les preuves encore manquantes sur le déploiement.

## Matrice de validation proposée

| Domaine | Scénarios minimum |
|---|---|
| Accès | Public, propriétaire A, propriétaire B, admin ; rôle non auto-modifiable ; médias isolés |
| Publication | Création, reprise, aperçu privé, minimum publiable, publication explicite et URL ; brouillon éditorial privé jusqu'à publication |
| Catalogue | Prix invalide, sauvegarde échouée, actualisation prix/disponibilité |
| Épuisé | Disponible : détail ouvrable sans mention de disponibilité. Épuisé visible : libellé FR/EN lisible, détail non ouvrable au clavier ou au toucher. Épuisé masqué : absent de la carte et des résultats. Remise en disponibilité : réapparition ou réactivation |
| Filtres | Végétarien/végétalien déclarés, combinaison ET, aucun résultat, réinitialisation ; les plats masqués ne comptent pas ; aucune promesse allergène implicite |
| Formules | Composition et prix compris ; absence de configurateur d'achat |
| Traduction | Succès, attente, panne, quota, correction ; après publication d'un changement FR, anglais corrigé conservé avec signalement et accès au FR |
| Accessibilité | Recette [PREP-05](06-design-system.md#matrice-de-recette) avec clavier, lecteur d'écran, zoom, reflow, contrastes, messages et authentification ; revue des styles par design tokens |
| Responsive | Petit écran, ordinateur, tactile, longs textes FR/EN, images absentes, thèmes maintenus |
| Résilience | Réseau lent/perdu, double action, expiration session, pas de faux succès |
| Exploitation | Sauvegarde, restauration, erreurs utiles sans secrets, retour arrière |

Cible validée : WCAG 2.2 AA, avec contrôle humain en plus de l'automatisation. La conformité se vérifie sur les parcours rendus.

## Exigences avant pilote externe

Permissions validées, données minimisées, récupération testée, visibilité des erreurs, procédure de support et restauration, décision sur les routes hors V1. Clarifier hébergement, conservation et sous-traitants ; vérifier les obligations applicables au moment de l'étude avec sources officielles. Les pages légales historiques ne constituent pas une validation réglementaire.

## Vérification de cette intervention documentaire

Contrôler liens locaux, UTF-8, absence de secrets ajoutés, cohérence des statuts, conservation des documents historiques et diff limité aux documents plus suppression des outils hérités explicitement autorisée. Aucun lint/build/test applicatif requis ni exécuté.
