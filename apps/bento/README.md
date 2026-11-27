# Bento V1

Ce sous-projet contient le socle Next.js, les migrations locales et le premier parcours de publication. Voir le [mandat H1-01](../../docs/refonte/09-backlog-execution.md#h1-01-proposé--publier-un-premier-plat) et l'[architecture](../../docs/refonte/05-architecture-et-donnees.md).

## Installation et vérifications locales

Depuis `apps/bento/`, avec Node.js 24 et npm :

```sh
npm ci
npm run lint
npm run test:db
npm run test:menu
npm run build
npm run dev -- --port 3100
```

Sur `http://localhost:3100`, la racine ouvre `/fr/manage`. Les deux langues disposent de leur écran de connexion et de gestion. Après reprise ou création d'un restaurant, enregistrer le premier plat, ouvrir l'aperçu privé, puis publier. L'aperçu fournit alors le lien `/{locale}/menu/{slug}` accessible sans compte. L'euro est la devise du pilote. Le contenu français est signalé comme tel dans la carte EN. Les thèmes suivent la préférence système et tous les styles du parcours consomment les design tokens de la feuille globale. Les champs et actions reprennent les primitives Base UI utilisées par la référence Nova, avec les styles centralisés Bento.

ESLint 9 est conservé pour respecter les plages de compatibilité des plugins inclus dans `eslint-config-next`. Réexaminer cette version lorsque ces plugins prennent en charge ESLint 10.

`test:db` rejoue les migrations depuis une base PostgreSQL embarquée et vide, puis charge les fixtures de `supabase/seed.sql`. La suite représente `auth.uid()` et les rôles Supabase dans PostgreSQL pour vérifier RLS, privilèges, intégrité des rattachements et publication. Le moteur de test s'exécute en mémoire, sans serveur, connexion ni identifiant externe. La [recette Auth et API](#recette-auth-et-api) vérifie l'intégration Auth, les rôles obtenus à partir des JWT et l'exposition de l'API sur la pile Supabase complète. Les identités de fixture servent aux tests SQL et ne sont pas des comptes de connexion.

## Pile Supabase locale

Avec un moteur compatible Docker démarré, rester dans `apps/bento/` pour sélectionner la configuration V1 :

```sh
npx supabase start
npx supabase db reset --local --no-seed
npx supabase db reset --local
```

Le premier reset rejoue le schéma seul. Le second recrée cette base locale et charge les fixtures. L'API utilise le port 55321, PostgreSQL le 55322, Studio le 55323 et Mailpit le 55324. Le projet local est distinct de la configuration historique. Pour stocker l'état de la CLI dans le sous-projet, définir `SUPABASE_HOME` vers le dossier ignoré `.supabase-local/` avec un chemin absolu.

### Recette Auth et API

Sur la pile locale, renseigner `BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY` et `BENTO_LOCAL_SUPABASE_SECRET_KEY`, puis lancer `npm run test:supabase`. La recette cible `http://127.0.0.1:55321` et utilise la configuration Auth H1-08 avec confirmation de l'adresse. Les fixtures des autres parcours créent leurs comptes fictifs déjà confirmés afin de tester les permissions et les parcours de carte indépendamment des courriels.

Les scénarios connectent des comptes fictifs avec Supabase Auth. Avec la clé publique et les sessions utilisateurs, ils vérifient notamment la sauvegarde transactionnelle du premier plat, la confidentialité du brouillon, les refus de publication, deux demandes concurrentes pour la même révision et le maintien du prix courant après republication. Les entrées fictives restent dans la pile locale. Conserver les résultats sans copier de clés ou de jetons.

Pour la recette dans le navigateur, copier `.env.example` en `.env.local`, renseigner la même clé **Publishable** et utiliser des comptes fictifs créés dans Supabase Auth local. Ouvrir deux profils de navigateur pour vérifier qu'un aperçu de A redirige le visiteur non connecté et reste inaccessible à B. Une fois la carte publiée par A, vérifier sa lecture sans session dans les deux langues, puis modifier le brouillon et contrôler ce qui est en ligne avant de republier. Les UUID du seed SQL servent au moteur de test. Créer de vraies identités locales pour la connexion.

Pour la recette visuelle, ouvrir la connexion, le premier plat avec un prix invalide, l'aperçu et la carte publique. Vérifier l'ordre au clavier, le retour du focus sur le prix et la lecture du message associé. Sur la carte EN, contrôler le repli des textes longs à 320 px CSS, la langue du contenu et la lisibilité avec le texte à 200 %, dans les deux thèmes. Le [suivi](../../SUIVI.md) consigne les contrôles exécutés et ceux qui restent à faire.

Avec un lecteur d'écran, saisir un prix invalide et vérifier l'annonce du message puis le retour au champ. Corriger le prix et attendre l'annonce de la confirmation de sauvegarde avant d'ouvrir l'aperçu. Publier et vérifier l'annonce de la confirmation. Sur la carte publique, parcourir les titres, le plat, son prix et les liens de langue.

## Contrat de la première migration

- L'identité vient de Supabase Auth. Le marchand crée un restaurant avec sa propre identité et gère seulement son catalogue. Le slug, le propriétaire et le pointeur de publication sont protégés par des privilèges de colonnes. Un plat appartient à une catégorie du même restaurant.
- `publish_menu` verrouille le restaurant et vérifie l'identité et la révision éditoriale attendue. Il crée la projection et l'active dans la même transaction. Le brouillon nécessite au moins une catégorie contenant un plat publiable. La répétition d'une publication de la même révision réussit sans créer de nouvelle version.
- `read_published_menu` sélectionne uniquement la projection active et les prix courants de ses plats. L'archivage éditorial prend effet à la publication. Les tables de gestion et l'historique des publications sont privés. Aucun accès opérateur généraliste n'est prévu dans cette tranche.
- `save_first_dish` vérifie la révision et les rattachements au propriétaire, puis enregistre les éléments du brouillon dans une transaction. Les médias, la traduction automatique et les formules suivent leurs lots.

## H1-02 · Mise à jour pendant le service

Depuis **Gérer pendant le service**, modifier un prix, marquer un plat épuisé ou le remettre disponible. Les plats du brouillon portent un état distinct. Dans **Affichage des plats épuisés**, choisir leur comportement pour tout le restaurant. Le mode initial conserve le nom et le prix avec détail désactivé. En mode masqué, une carte entièrement épuisée conserve son URL et affiche un message.

Sur la pile Bento locale déjà initialisée, `npx supabase migration up` applique la migration suivante à la base locale avec la CLI 3.2.0. Les valeurs existantes restent disponibles et le mode visible s'applique initialement. La recette SQL reconstruit aussi le schéma depuis une base vide. `test:supabase` couvre les écritures réservées au propriétaire, les mises à jour concurrentes et la projection publique. Pendant le test navigateur, publier une carte fictive puis vérifier le changement du prix, les deux modes épuisés, le retour à disponible et la conservation de ces valeurs après republication du brouillon. Vérifier aussi le rechargement après conflit et les libellés FR/EN à 320 px CSS, au clavier et au toucher.

Les commandes de service comparent la valeur lue avant la modification et acceptent une répétition si la valeur demandée est déjà en place. La publication conserve le prix et la disponibilité courants. L'éditeur du premier plat préserve aussi un prix modifié en service si le propriétaire n'a changé que son contenu éditorial.

## H1-05 · Traduction et correction locales

Le mode manuel est actif par défaut pour le pilote. L'écran **Traductions** indique les textes EN à saisir. Pour une recette automatique locale, définir `BENTO_TRANSLATION_MODE=automatic` dans l'environnement du serveur Next.js et redémarrer ce serveur, puis lancer le simulateur dans un terminal dédié.

Appliquer la migration H1-05 avec `npx supabase migration up --local` depuis ce sous-projet. Les cartes existantes sont reprises avec leur publication active et leur brouillon. La carte FR reste utilisable pendant la traduction, et la lecture EN affiche le texte français pour chaque fragment sans traduction utilisable.

Depuis la gestion d'un restaurant, ouvrir **Traductions** pour consulter la source FR et enregistrer une correction EN. Corriger une source déjà en ligne prend effet sur la carte publique. Quand la source appartient au brouillon, la correction suit sa publication. Après modification puis republication du français, la correction conservée est signalée comme à revoir en EN, avec accès au français de la carte.

Dans un terminal dédié, renseigner `BENTO_LOCAL_SUPABASE_SECRET_KEY` avec la clé **Secret** de la pile locale et lancer le simulateur. Sous PowerShell, charger la clé en mémoire à partir de la CLI locale peut se faire avec les commandes suivantes.

```powershell
$localStatus = npx supabase status -o json | Out-String | ConvertFrom-Json
$env:BENTO_LOCAL_SUPABASE_SECRET_KEY = $localStatus.SECRET_KEY
npm run translate:local
```

Le processus traite les tâches disponibles à intervalles réguliers et s'arrête avec `Ctrl+C`. Pour vider la file disponible puis quitter, lancer `npm run translate:local -- --once`. Le processus cible l'adresse de boucle locale `127.0.0.1:55321`. Il retourne quelques traductions de démonstration prédéfinies et un libellé de simulation pour les autres exemples. Utiliser uniquement des données fictives. La clé reste réservée au processus serveur et ne figure dans aucune variable publique. La validation d'Azure Europe et du corpus fournisseur relève de la recette pilote prévue par l'[ADR 0002](../../docs/refonte/adr/0002-traduction-fr-en.md).

## H1-06 · Informations pratiques et partage

Appliquer la [migration H1-06](supabase/migrations/20261120000200_practical_info.sql) avec `npx supabase migration up --local`. Dans **Informations du restaurant**, renseigner les coordonnées et les plages hebdomadaires voulues. Choisir le fuseau du restaurant et ajouter jusqu'à huit créneaux par jour. Indiquer explicitement les services qui se terminent le lendemain. Un jour non renseigné se distingue d'un jour fermé. Vérifier dans l'aperçu, puis publier pour mettre les informations en ligne avec la carte.

Dans `.env.local`, définir `NEXT_PUBLIC_BASE_URL` à l'origine de l'application, par exemple `http://127.0.0.1:3100` pour un serveur de développement sur ce port. Une origine HTTPS est requise hors boucle locale. Configurer cette valeur avant le build de production. Après publication, l'aperçu présente une URL sélectionnable et un bouton pour la copier. Si l'origine est indisponible, l'action pour ouvrir la carte reste accessible.

## H1-07 · Photos du restaurant et des plats

Appliquer la [migration H1-07](supabase/migrations/20261121000000_menu_photos.sql) avec `npx supabase migration up --local`. Depuis les informations du restaurant ou l'éditeur d'un plat déjà enregistré, ajouter une photo JPEG, PNG ou WebP, jusqu'à 5 Mio et 20 mégapixels. La photo est convertie en WebP, sans métadonnées et avec un côté long de 1 600 px au plus. Les textes alternatifs FR/EN facultatifs peuvent être modifiés séparément. Vérifier dans l'aperçu, puis republier pour afficher, remplacer ou retirer l'image publique.

Le serveur Next.js et la recette Auth/PostgREST/Storage locale nécessitent `BENTO_LOCAL_SUPABASE_SECRET_KEY`, réservé à la pile sur le port 55321. Sous PowerShell, utiliser la commande de chargement en mémoire décrite pour le [simulateur](#h1-05--traduction-et-correction-locales), puis lancer Next.js ou `npm run test:supabase` depuis ce terminal. Pour une configuration persistante locale, utiliser le fichier ignoré `.env.local`. La clé est réservée au serveur.

Les routes d'images vérifient la référence au brouillon propriétaire ou à la carte publique active avant chaque lecture. Elles renvoient `Cache-Control: private, no-store`. L'optimiseur partagé reste hors de ce parcours pour que la même vérification s'applique à une URL déjà utilisée. Après remplacement ou retrait publié, l'ancien fichier reste dans le bucket privé en attendant la décision de conservation.

## H1-08 · Inscription et récupération du compte

Pour charger la configuration Auth, redémarrer Bento local depuis ce dossier avec `npx supabase stop --project-id bento-v1-local` puis `npx supabase start`. La configuration autorise l'inscription avec confirmation. Utiliser `NEXT_PUBLIC_BASE_URL=http://127.0.0.1:3100` ou `http://localhost:3100` pour le développement et conserver le même hôte dans le navigateur. La recette Chromium utilise le port 43128 avec les chemins FR/EN explicitement configurés.

Depuis **Connexion restaurateur**, créer un compte avec une adresse fictive. Ouvrir la boîte Mailpit sur le port 55324 et cliquer sur le lien du message bilingue. La page demande de confirmer l'adresse avant de revenir à la connexion. Pour la récupération, choisir **Mot de passe oublié**, ouvrir le lien reçu, définir un nouveau mot de passe et se reconnecter. Le brouillon est retrouvé avec le compte existant. Les destinations des e-mails sont précisées par la configuration locale. Les liens portent leur jeton dans le fragment et l'envoient en formulaire au moment de la confirmation. [Modèles d'e-mails Supabase](https://supabase.com/docs/guides/local-development/customizing-email-templates)

## H1-09 · Adaptateur Azure Translator

Appliquer la [migration H1-09](supabase/migrations/20261123000000_translation_provider.sql) à la pile locale avec `npx supabase migration up --local`. `npm run test:translation` vérifie les requêtes et les réponses avec un transport simulé. `npm run test:supabase` vérifie aussi l'adaptateur et la file réelle sur des comptes fictifs, avec des réponses simulées. La commande `npm run translate:local` lance le simulateur H1-05 par défaut.

Pour une recette fournisseur autorisée, arrêter le simulateur et préparer un restaurant fictif dédié sur Supabase local. Exporter `BENTO_LOCAL_SUPABASE_SECRET_KEY`, `BENTO_AZURE_TRANSLATOR_RESTAURANT_ID`, `BENTO_AZURE_TRANSLATOR_KEY` et `BENTO_AZURE_TRANSLATOR_REGION` dans le processus serveur. Utiliser la région de la ressource (`francecentral`, `westeurope` ou `global`). La commande `npm run translate:local -- --azure --once` ne prend que les tâches de ce restaurant et réserve l'envoi aux textes exacts du [corpus fictif PREP-03](../../docs/refonte/13-traduction-fr-en.md#corpus-fictif-et-protocole-de-qualité). Le point d'accès Europe est fixé par l'adaptateur. [Régions Microsoft](https://learn.microsoft.com/en-gb/azure/ai-services/translator/region-support) · [Authentification Azure Translator](https://learn.microsoft.com/en-us/azure/ai-services/translator/text-translation/reference/authentication).

Le traitement s'arrête sur refus de configuration, quota fournisseur ou panne temporaire. Une panne temporaire garde la relance bornée de la file Bento. Au quota fournisseur, la traduction concernée reste suspendue jusqu'à une relance explicite. Les textes français et les corrections déjà enregistrées restent disponibles pendant l'arrêt. Les journaux du traitement se limitent aux états techniques et aux indications de quota ou de délai.

## H1-HOST · Comptes et photos en recette hébergée

Pour Supabase et Mailpit locaux, laisser les trois variables `BENTO_HOSTED_*` vides et utiliser le réglage H1-08. Pour une répétition hébergée autorisée, préparer un projet Supabase dédié et une URL HTTPS de recette distincte. Configurer les variables `NEXT_PUBLIC_*` avant le build et les variables `BENTO_HOSTED_*` dans le processus serveur.

| Variables | Valeur pour la recette hébergée |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` et `BENTO_HOSTED_SUPABASE_URL` | La même URL de projet `https://<référence>.supabase.co`, sans chemin, paramètres ou identifiants. Cette recette utilise le domaine Supabase standard. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | La clé **Publishable** de ce projet. |
| `NEXT_PUBLIC_BASE_URL` et `BENTO_HOSTED_ACCOUNT_ORIGIN` | La même origine HTTPS de recette, sans chemin. |
| `BENTO_HOSTED_SUPABASE_SECRET_KEY` | La clé **Secret** de ce même projet, fournie au serveur par l'hébergeur. Cette clé permet au serveur d'accéder au bucket privé des photos après vérification des droits. |

Sur le projet de recette, appliquer les migrations Bento V1 selon la procédure de répétition. Configurer **Site URL** sur l'origine de recette et autoriser les quatre chemins exacts `/fr/account/confirm`, `/en/account/confirm`, `/fr/account/reset-password` et `/en/account/reset-password` sur cette origine. Activer la confirmation d'adresse. Installer les deux [modèles bilingues](supabase/templates/) dans Supabase Auth, avec `.RedirectTo` et le jeton dans le fragment. Pour la recette via un SMTP autorisé, désactiver le suivi des liens si le fournisseur les réécrit. Vérifier la confirmation, la récupération et les retours de connexion avec un destinataire de test autorisé. [Redirections Supabase](https://supabase.com/docs/guides/auth/redirect-urls) · [Modèles hébergés](https://supabase.com/docs/guides/local-development/customizing-email-templates) · [SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)

Vérifier les photos en brouillon et en ligne avec deux restaurateurs fictifs et une session publique. Après retrait et republication, tester aussi les URL précédemment utilisées. Ces vérifications sur la cible HTTPS font partie de la [répétition hébergée](../../docs/refonte/14-pilote-et-mise-en-service.md#répétition-avant-bascule).
