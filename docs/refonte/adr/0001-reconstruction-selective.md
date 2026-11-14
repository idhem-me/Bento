# ADR 0001 — Reconstruire avec reprise sélective

- Date : 14 novembre 2026.
- Statut : accepté par le propriétaire.
- Référence : décision D14 du [journal](../11-journal-decisions.md).
- Remplace : recommandation initiale d'évolution progressive, sans ADR antérieur accepté.

## Contexte

L'existant est plus large que la V1 (commande, paiement, personnalisation). Le propriétaire déclare aucun utilisateur ni donnée à reprendre et demande explicitement de refaire le projet from scratch en récupérant code/logique si utile. Il demande aussi le retrait des consignes Cursor/Claude/BMAD.

## Options comparées

1. Amélioration progressive : coût initial réduit, mais structure héritée conservée.
2. Refactorisation par modules : responsabilités clarifiées progressivement, coexistence prolongée.
3. Reconstruction sélective : modèle centré sur la V1, mais coût et risque de régression/recréation plus élevés.

L'audit ne démontrait pas qu'une reconstruction était techniquement obligatoire. Le choix relève du cadrage voulu par le propriétaire et de l'absence déclarée de migration utilisateur.

## Décision

Construire un nouveau socle après validation de conception ; ne reprendre que les éléments utiles, compris, sécurisés et testables. Retirer les outils/consignes hérités nommés. Conserver l'historique Git et, pendant la préparation, les sources applicatives comme référence.

Ce choix n'impose ni nouvelle stack, ni nouveaux services, ni réutilisation de leurs configurations. Il n'autorise aucun développement, déploiement ou effacement distant immédiat.

## Conséquences et validation

Produire une matrice de reprise par besoin V1. Ne pas importer les politiques de sécurité, commandes ou personnalisations par défaut. Prévoir des tests comportementaux pour chaque logique reprise.

Décider l'emplacement du nouveau socle et le traitement des fichiers historiques dans le premier lot autorisé. Conserver l'accès au commit historique ; vérifier que les nouveaux parcours couvrent le cadrage. Réexaminer l'étendue de reconstruction si coût disproportionné, avec nouvelle décision propriétaire.
