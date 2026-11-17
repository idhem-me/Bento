# Bento V1

Ce sous-projet contient le socle Next.js, les migrations locales et le premier parcours de publication. Voir le [mandat H1-01](../../docs/refonte/09-backlog-execution.md#h1-01-proposé--publier-un-premier-plat) et l'[architecture](../../docs/refonte/05-architecture-et-donnees.md).

## Installation et vérifications locales

Depuis `apps/bento-v1/`, avec Node.js 24 et npm :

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

Avec un moteur compatible Docker démarré, rester dans `apps/bento-v1/` pour sélectionner la configuration V1 :

```sh
npx supabase start
npx supabase db reset --local --no-seed
npx supabase db reset --local
```

Le premier reset rejoue le schéma seul. Le second recrée cette base locale et charge les fixtures. L'API utilise le port 55321, PostgreSQL le 55322, Studio le 55323 et Mailpit le 55324. Le projet local est distinct de la configuration historique. Pour stocker l'état de la CLI dans le sous-projet, définir `SUPABASE_HOME` vers le dossier ignoré `.supabase-local/` avec un chemin absolu.

### Recette Auth et API

Sur la pile locale jetable, exécuter `npx supabase status` et renseigner `BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY` avec la valeur **Publishable**, puis lancer `npm run test:supabase`. La recette cible uniquement `http://127.0.0.1:55321`, sans suivre les redirections. Elle utilise l'inscription par e-mail sans confirmation de la configuration locale par défaut.

Le scénario crée deux comptes fictifs et demande leurs sessions à Supabase Auth. Avec la clé publique et les JWT utilisateurs, il vérifie la sauvegarde transactionnelle du premier plat, la confidentialité du brouillon, les refus de publication, deux demandes concurrentes pour la même révision et le maintien du prix courant après republication. Les entrées fictives restent dans la pile jetable jusqu'au prochain reset local. Conserver le résultat de la recette sans copier de clés ou de JWT.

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
