# Architecture, données et reconstruction

Statut : AS-IS observé ; reconstruction à neuf validée par le propriétaire ; stack cible et contrats détaillés non décidés.

## Architecture actuelle

```mermaid
flowchart LR
  U["Clients / restaurateurs"] --> N["Next.js"]
  U --> B["Composants navigateur"]
  B --> S["Supabase Auth / PostgreSQL"]
  B --> F["Storage / Realtime"]
  N --> S
  N --> P["Stripe Checkout"]
  P --> W["Webhook Next.js"]
  W --> S
  N --> R["Upstash auth"]
  C["Cron Vercel"] --> T["TripAdvisor"]
  T --> S
```

Les accès directs navigateur/Supabase rendent les RLS et permissions Storage essentiels. Les gardes Next.js ne remplacent pas cette frontière. [Audit et sources](02-audit-existant.md).

## Stratégies comparées et décision récente

| Stratégie | Avantage | Limite / risque | Coût relatif |
|---|---|---|---|
| Amélioration progressive | Préserve beaucoup d'existant | Conserve structure et fonctions devenues inutiles | Faible à moyen |
| Refactorisation par modules | Clarifie progressivement les règles | Ancien et nouveau coexistent plus longtemps | Moyen |
| Reconstruction avec reprise sélective | Modèle centré sur V1 et UX, pas d'outillage hérité | Régressions et travail de réimplémentation à contrôler | Plus élevé au départ, périmètre V1 réduit |

La recommandation initiale favorisait l'évolution progressive. Le propriétaire a ensuite explicitement choisi de repartir à neuf en récupérant code/logique si utile. Cette décision remplace la recommandation antérieure ; elle n'autorise pas le développement immédiat ni une nouvelle stack sans justification.

## Gestion de l'héritage

Le commit Git de référence conserve l'historique. src, public, scripts, supabase et les configurations restent matériellement présents comme référence pendant cette préparation ; ils ne représentent pas le futur socle approuvé. Aucun déplacement ou effacement applicatif réalisé.

Avant démarrage : établir une matrice « besoin V1 → référence historique → reprendre/adapter/réécrire/écarter → preuve de validité ». Ne pas reprendre en bloc commandes, paiement, éditeur graphique ou politiques de sécurité. Toute reprise doit être comprise, testée et compatible avec le modèle cible.

Le lieu de création du nouveau socle et le devenir des fichiers historiques feront partie du lot initial autorisé. Aucun scaffold n'est créé ici.

## Connexions et cible fonctionnelle à étudier

| Connexion existante | Traitement proposé |
|---|---|
| Supabase Auth/PostgreSQL/Storage | Candidat de réutilisation, après vérification permissions/reproductibilité |
| Realtime commandes | Hors V1, aucun besoin cible établi |
| Stripe | Hors V1 ; décider fermeture des routes avant ouverture, pas seulement masquer l'UI |
| Upstash | Besoin anti-abus à conserver, solution et coût à décider |
| TripAdvisor | Non essentiel au MVP ; exposition/SSRF à traiter si l'ancien code est servi |
| Traduction | Nouvelle capacité V1 : fournisseur, quotas, coût et traitement des données à comparer |
| Hébergement | Vercel/Supabase connus ; Hostinger disponible déclaré mais compatibilité non vérifiée |

Cible conceptuelle proposée : application web, accès et données restaurant isolés, médias, traitement de traduction côté serveur. Pas de microservices présumés. Mermaid TO-BE détaillé après choix de stack et frontières.

## Contrats à spécifier

- Restaurant, catégories, plats, formules et tags : ordre, validation, disponibilité, propriété.
- Public versus privé ; brouillon/publication ; URLs et changement de slug.
- FR/EN : texte source, traduction, correction manuelle, statut et provenance.
- Prix et attributs alimentaires structurés, jamais réinterprétés par la traduction.
- Traduction conservée, reprise après échec et plafonnement de coût : recommandations.
- États supprimés/archivés, protection des médias et suppression de compte.
- Traçabilité des migrations et reconstruction d'un environnement vide.

## Vérifications avant choix

Examiner contraintes des offres actuelles via sources officielles, latence/coût/qualité de traduction, besoins de cache et indexation, délivrabilité email, sauvegarde/restauration et journalisation. Ne pas annoncer un coût nul garanti.

Créer les ADR après comparaison et décision : stack/hébergement, accès/données, traduction, publication. Seul l'ADR de stratégie de reconstruction est déjà accepté. [ADR](adr/README.md).
