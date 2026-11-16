# Architecture, données et reconstruction

**16 novembre 2026 · PREP-04 · Cible proposée.** La création d'une base neuve, la reconstruction avec reprise sélective et le domaine `bento.mtmd.fr` sont validés. La stack, l'emplacement et les contrats ci-dessous sont soumis au propriétaire dans l'[ADR 0003](adr/0003-socle-v1.md). Sources historiques lues à `ce602dc` et inchangées depuis l'audit sur `dde70cd` dans `src`, `supabase` et le manifeste.

## Architecture observée

Les sources historiques associent Next.js à Supabase Auth, PostgreSQL et Storage. Elles combinent lectures et écritures depuis le navigateur avec opérations serveur privilégiées. La vitrine historique s'appuie sur l'activité de la boutique, tandis que les fichiers et les lignes de photos suivent des règles distinctes. Commandes, Stripe, avis, Realtime et tâches planifiées appartiennent aussi à ce socle. Les garanties réelles et les données déployées restent à confirmer. [Audit](02-audit-existant.md), [matrice des accès](12-permissions-et-inventaire.md).

## Stack et implantation proposées

Construire une application Next.js App Router et TypeScript strict avec un runtime Node.js LTS compatible. Utiliser shadcn/ui et Tailwind pour l'interface selon PREP-05. Le choix exact et l'épinglage des versions relèvent du lot autorisé. Employer un **projet Supabase neuf** pour Auth, PostgreSQL et Storage, de préférence en région UE à confirmer. Maintenir Azure Translator F0 conformément à [D18](11-journal-decisions.md) et [ADR 0002](adr/0002-traduction-fr-en.md). Un runtime Node standard facilite le changement d'hébergeur. [Déploiements Next.js](https://nextjs.org/docs/app/getting-started/deploying).

| Option | Conditions, coût et conséquences |
|---|---|
| **Next.js sous Node sur Hostinger existant + Supabase géré, recommandé si compatible** | Hostinger documente Next.js sur Business/Unlimited et Cloud, l'isolement du répertoire de build et les tâches cron Node. Les workers permanents sont exclus du plan web/cloud. Coût d'hébergement additionnel potentiellement nul si le plan et un emplacement sont disponibles. Confirmer le forfait, les ressources libres, le démarrage serveur et la capacité du cron à exécuter des lots courts avec secrets protégés. [Node](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/), [limites](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/), [répertoire](https://www.hostinger.com/support/how-to-deploy-monorepos-with-npm-yarn-or-pnpm-on-hostinger/), [cron](https://www.hostinger.com/support/how-to-run-cron-jobs-for-node-js-websites-at-hostinger/) |
| **Next.js sur Vercel Pro + Supabase géré** | Option gérée avec une intégration Next.js directe. Pro démarre à 20 USD/mois avec un siège de déploiement et un crédit d'usage ; dépassements possibles. Hobby est réservé à l'usage personnel non commercial ; sa gratuité ne sert pas d'hypothèse pour Bento. Toute dépense reste à autoriser. [Hobby](https://vercel.com/docs/plans/hobby), [Pro](https://vercel.com/docs/plans/pro-plan) |
| **Next.js + Supabase auto-hébergés sur VPS** | Plus de contrôle du runtime et des données, avec maintenance du système et des services, durcissement, sauvegarde, surveillance et disponibilité à la charge du propriétaire. À reconsidérer si le pilote exige une maîtrise opérationnelle que les offres gérées ne couvrent pas. [Auto-hébergement Supabase](https://supabase.com/docs/guides/self-hosting) |

Une stack séparant SPA, API, fournisseur d'identité et stockage demanderait plusieurs livraisons et davantage de contrats à maintenir. Le monolithe proposé couvre l'aperçu privé, la publication atomique, la lecture publique et la correction de texte dans une seule application. Il permet de garder les enseignements des parcours existants en reconstruisant leurs frontières d'accès.

**Emplacement proposé** — `apps/bento-v1/` dans le dépôt actuel. Manifeste, verrou de dépendances, dossiers source et migrations V1 propres au sous-projet. Le build de l'hébergeur doit pointer explicitement vers ce répertoire et l'environnement d'essai vers son projet isolé. La racine historique continue à servir de référence. Une branche de longue durée isolerait le chantier mais augmenterait le risque de divergence. Un dépôt séparé isolerait mieux les droits et pipelines, au coût d'un second historique opérationnel et de liens de reprise entre dépôts. Reconsidérer cette dernière option si la racine de build et les secrets ne peuvent pas être isolés.

Supabase Free annonce 500 Mo de base et 1 Go de fichiers. Un projet à faible activité peut être mis en pause après une semaine et les sauvegardes automatiques sont absentes de l'offre gratuite. Une répétition sur projet neuf et une restauration documentée sont nécessaires avant pilote. Pour la confirmation et la récupération de comptes externes, prévoir un SMTP adapté : l'envoi par défaut cible les membres de l'organisation. Vérifier aussi le coût des e-mails, du trafic d'images, du stockage et du plan Hostinger réellement détenu en PREP-06. [Tarifs Supabase](https://supabase.com/pricing), [mise en pause](https://supabase.com/docs/guides/platform/free-project-pausing), [SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## Frontières de la cible

```mermaid
flowchart LR
  Visitor[Client FR ou EN] --> Public[Lecture publique]
  Owner[Restaurateur authentifié] --> Editor[Éditeur et aperçu privé]
  Editor --> Auth[Supabase Auth]
  Editor --> Draft[Contenu éditorial privé]
  Editor --> Live[Prix et disponibilité]
  Draft --> Publish[Transaction de publication]
  Publish --> Published[Version publique active]
  Public --> Published
  Public --> Live
  Public --> Media[Médias de la version active]
  Draft --> Jobs[Tâches de traduction en PostgreSQL]
  Jobs --> Worker[Traitement serveur planifié]
  Worker --> Azure[Azure Translator F0]
  Worker --> EN[Résultats versionnés]
  EN --> Public
  EN --> Editor
```

Le navigateur utilise sa session pour la gestion. Les opérations métier passent par les points d'entrée serveur et les droits SQL restent effectifs pour les lectures et mutations de données privées. Les seuls accès anonymes prévus sont une projection publique limitée et les médias référencés par la version active. L'aperçu exige la session du propriétaire et ne partage ni cache ni réponse avec la page publique. Distinguer absence de carte publiée, accès refusé et panne de données.

En V1, démarrer sans console admin généraliste. Si un besoin opérateur est validé, attribuer le rôle par un chemin de confiance et limiter les opérations à ce besoin. Maintenir les secrets côté serveur. Vérifier identité, rôle, propriété et entrées avant toute opération privilégiée. Appliquer la recette public/propriétaires A et B/admin de [PREP-01](12-permissions-et-inventaire.md).

## Modèle logique et invariants à valider

| Ensemble | Modèle proposé | Invariants |
|---|---|---|
| Comptes et restaurant | Identité Auth, profil de gestion et restaurant lié à son propriétaire ; slug unique ; publication active séparée du brouillon | Le restaurateur voit les seuls restaurants qu'il possède. Le guide propose un restaurant au démarrage. Une restriction SQL à un seul restaurant par compte reste à décider. Le slug partagé est stable en V1 ; renommage à cadrer si nécessaire. |
| Contenu éditorial | Catégorie, plat, tags structurés, formule, choix descriptifs et informations pratiques. Horaires et exceptions structurés avec fuseau horaire ; textes éditoriaux FR versionnés | Toutes les références restent dans le même restaurant. Ordre explicite. Les tags végétarien et végétalien sont déclarés et combinés avec ET. Les prix sont stockés en centimes avec devise de la carte. Les intitulés, prix et suppléments de formules restent descriptifs. |
| Publication | Une version publique projetée et immuable du contenu éditorial, avec pointeur actif et identifiants stables des plats et des versions textuelles. Les états de service et résultats de traduction rejoignent la lecture de la version active | Valider le minimum puis créer et activer la version dans une transaction. L'ancienne version reste active si l'opération échoue. Une double soumission converge et un brouillon devenu obsolète doit être rechargé avant publication. Les médias et textes publics proviennent uniquement de références présentes dans la version active. |
| Service | Un état courant de prix et de disponibilité par plat. Option d'épuisé « visible, ouverture désactivée » ou « masqué » | Les mises à jour sont immédiates après succès pour un plat en ligne. Une publication éditoriale ultérieure conserve les valeurs courantes. Les nouveaux plats sont visibles au public seulement lorsque référencés par la version active. Écarter les plats masqués de la projection et du décompte des filtres. La portée et la valeur initiale du choix d'affichage restent à préciser. |
| Traductions | Lier une version de texte FR à l'EN automatique ou corrigé et à son état. Files de tâches et compteurs de quota en base | Travail serveur planifié par petits lots, avec réservation de quota, prise de tâche exclusive et reprise des tâches expirées. Les réponses tardives respectent version et correction. Seuls les résultats associés au contenu actif et les corrections à revoir prévues par O02 sont rendus au client. |
| Médias | Objets privés avec références propriétaire et restaurant, métadonnées de type et taille, lecture publique servie après contrôle de la version active | Vérifier l'écriture et la lecture indépendamment. Un média privé ne devient accessible qu'après publication de sa référence. Pour le pilote, privilégier une lecture contrôlée à cache court ou sans cache ; mesurer l'egress et le retrait des images. Nettoyer un objet seulement après disparition de toutes ses références nécessaires. |

Le retrait d'un plat du brouillon ne modifie la carte publique qu'à la publication. Conserver son état de service et les références nécessaires aussi longtemps qu'une version active en dépend. Le changement de version publique ne recopie jamais les prix et disponibilités existants. Les résultats anglais revus ou générés pour un ancien brouillon ne deviennent pas visibles à la place de ceux de la version active.

**Alternatives de publication étudiées** — La mise à jour directe des lignes publiques minimise le stockage, mais rend plus difficile le brouillon et la publication groupée validés. Des tables dupliquées brouillon/publié facilitent certaines requêtes mais augmentent la synchronisation à tester. La version projetée choisie comme proposition simplifie la lecture publique et l'activation atomique. Elle ajoute un contrat de projection à versionner. Une restauration de version éditoriale, si retenue, garde les prix et disponibilités courants et revalide les médias référencés.

## Initialiser, vérifier et reprendre

1. **Après GATE-DEV et autorisation H1-DB**, initialiser uniquement le sous-projet et une base locale isolée. Versionner les migrations ordonnées et le contrat de création des buckets, rôles et politiques. Les fixtures fictives restent distinctes du socle de production. Documenter les réglages hors schéma comme Auth, SMTP, redirections autorisées, planification et limites, sans valeurs secrètes.
2. Partir d'une base locale vide, rejouer toutes les migrations sans données de démonstration et vérifier la structure/version obtenue. Recommencer sur une base locale neuve avec fixtures pour tester accès A/B, accès public, rôle, brouillon, médias et première publication. Les opérations de réinitialisation restent confinées au local jetable. [Migrations locales](https://supabase.com/docs/guides/local-development/database-migrations), [workflow local](https://supabase.com/docs/guides/local-development/cli-workflows).
3. Répéter sur un projet distant de recette neuf et distinct après autorisation. Vérifier l'identifiant de la cible avant l'application des migrations, contrôler droits effectifs et version, puis répéter restauration de la base **et** des fichiers. Documenter l'identité des projets et garder les secrets par environnement.
4. Si l'inventaire confirme zéro donnée utile à reprendre, ouvrir le MVP avec la base V1 initialisée. Si des données utiles existent, soumettre la liste, sauvegarder les sources et tester une transformation séparée avec comptages, rattachements, prix, provenances FR/EN et correspondance des médias avant toute reprise réelle. La source historique reste disponible pour le retour arrière.
5. H1-DOM suit la recette du MVP et PREP-06. Après autorisation explicite, valider HTTPS et URL canonique sur `bento.mtmd.fr`, redirections Auth, lecture, édition, publication et liens de partage. Préparer la restauration du déploiement et clarifier le traitement d'écritures éventuelles avant bascule. [Roadmap](08-roadmap-et-priorisation.md).

Les étapes sont des critères de réalisation, à vérifier dans les lots correspondants. En cas de sortie du domaine ou de changement d'hébergeur, conserver un build Node reproductible, les migrations SQL et un export contrôlé des fichiers. Les sessions Auth et les médias font partie du plan de transfert, avec essais de récupération séparés.

## Matrice de reprise du code

Les catégories ci-dessous sont des propositions pour PREP-04. Toute reprise effective reste soumise au lot et à sa recette. Les constats de source se réfèrent à `ce602dc`.

| Besoin V1 | Source historique | Orientation | Preuve exigée avant intégration |
|---|---|---|---|
| Langue et présentation de contenu | [Utilitaires FR/EN](../../src/lib/i18n.ts) | **Reprendre** les constantes et gardes de langue après revue ; recadrer le repli sur FR avec indication prévue | FR/EN, langue invalide, provenance et affichage d'un champ manquant |
| Horaires | [Validation et calculs](../../src/lib/openingHours.ts) | **Adapter** validation et fuseau ; isoler les dépendances historiques aux modes de remise et aux jours fériés | Horaires fractionnés, changement de jour/fuseau, fermeture exceptionnelle |
| Guide et partage | [Ordre du guide](../../src/lib/onboarding-flow.ts), [QR](../../src/components/shop/QRCodeDisplay.tsx) | **Adapter** navigation et reprise aux étapes validées ; évaluer le QR si confirmé | Reprise après sauvegarde et reconnexion, aperçu privé, partage canonique et scan mobile si QR retenu |
| Composants communs | [Primitives existantes](../../src/components/ui) | **Adapter** les usages utiles après comparaison avec shadcn officiel dans PREP-05 | Versions, variantes et états justifiés, clavier/tactile, contrastes et textes FR/EN |
| Saisie et médias | [Adaptateurs catalogue](../../src/lib/catalogFormAdapters.ts), [upload](../../src/components/product/ImageUploader.tsx) | **Adapter** retours de validation et compression ; **réécrire** propriété, stockage et publication des fichiers | Prix valides, erreurs récupérables, contrôle de taille/type côté serveur, accès A/B et cycle des médias |
| Publication et catalogue | [Chargement public](../../src/lib/fetchPublicShopPagePayload.ts), [schéma](../../supabase/schema.sql) | **Réécrire** les modèles d'accès et de publication ; s'inspirer des liens catégories/plats/formules | Activation atomique, brouillon privé, prix et disponibilité corrects après republication, filtres cohérents |
| Auth et permissions | [Résolution de rôle](../../src/lib/auth-utils.ts), [garde historique](../../src/lib/admin/requireAdmin.ts) | **Réécrire** la frontière d'accès ; reprendre le principe du contrôle centralisé côté serveur | A/B, profil sans rôle auto-modifiable, accès privilégié borné, erreurs Auth et SMTP |
| Traductions | [Backfill historique](../../src/scripts/backfillEnglishTranslations.ts) | **Écarter** la copie FR vers EN comme génération ; **réécrire** en suivant l'ADR 0002 | Corpus, versions tardives, correction manuelle, panne, quota et reprise |
| Fonctionnalités hors V1 | [Audit des routes et services](02-audit-existant.md) | **Écarter du build V1** commandes, Stripe, avis, temps réel et personnalisation graphique. Conserver les sources de référence | Inventaire des routes du build neuf, suivi séparé des éventuels déploiements historiques et décision O06 |

## Décisions attendues

Valider l'architecture monolithique et l'emplacement `apps/bento-v1/`, le projet Supabase neuf et la priorité conditionnelle à Hostinger. Confirmer le forfait de l'hébergement avant d'arrêter la cible d'exploitation. L'[ADR 0003](adr/0003-socle-v1.md) propose également le contrat de publication et les preuves d'acceptation de H1-DB. PREP-05 et PREP-06 détailleront l'UI et la recette d'exploitation avant le jalon applicatif.
