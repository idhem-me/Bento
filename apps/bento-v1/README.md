# Bento V1

Première tranche H1-DB. Ce sous-projet contient le socle Next.js, les migrations locales et la recette SQL. Les parcours de gestion et la vitrine feront l'objet de leurs propres lots. Voir le [mandat](../../docs/refonte/09-backlog-execution.md#lot-initial-proposé-pour-gate-dev) et l'[architecture](../../docs/refonte/05-architecture-et-donnees.md).

## Installation et vérifications locales

Depuis `apps/bento-v1/`, avec Node.js 24 et npm :

```sh
npm ci
npm run lint
npm run test:db
npm run build
npm run dev -- --port 3100
```

La page d'amorçage est sur `http://localhost:3100`. Ses styles utilisent les variables de la feuille globale. Les deux palettes suivent la préférence système.

ESLint 9 est conservé pour respecter les plages de compatibilité des plugins inclus dans `eslint-config-next`. Réexaminer cette version lorsque ces plugins prennent en charge ESLint 10.

`test:db` rejoue les migrations depuis une base PostgreSQL embarquée et vide, puis charge les fixtures de `supabase/seed.sql`. La suite représente `auth.uid()` et les rôles Supabase dans PostgreSQL pour vérifier RLS, privilèges, intégrité des rattachements et publication. Le moteur de test s'exécute en mémoire, sans serveur, connexion ni identifiant externe. L'intégration Auth, la génération des rôles à partir des JWT et l'exposition de l'API sont à contrôler avec la pile Supabase complète. Les identités de fixture servent aux tests SQL et ne sont pas des comptes de connexion.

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

Le scénario crée deux comptes fictifs et demande leurs sessions à Supabase Auth. Avec la clé publique et les JWT utilisateurs, il vérifie les lectures et écritures via PostgREST, la confidentialité du brouillon, les refus de publication, deux demandes concurrentes pour la même révision et le maintien du prix courant après republication. Les entrées fictives restent dans la pile jetable jusqu'au prochain reset local. Conserver le résultat de la recette sans copier de clés ou de JWT.

## Contrat de la première migration

- L'identité vient de Supabase Auth. Le marchand crée un restaurant avec sa propre identité et gère seulement son catalogue. Le slug, le propriétaire et le pointeur de publication sont protégés par des privilèges de colonnes. Un plat appartient à une catégorie du même restaurant.
- `publish_menu` verrouille le restaurant et vérifie l'identité et la révision éditoriale attendue. Il crée la projection et l'active dans la même transaction. Le brouillon nécessite au moins une catégorie contenant un plat publiable. La répétition d'une publication de la même révision réussit sans créer de nouvelle version.
- `read_published_menu` sélectionne uniquement la projection active et les prix courants de ses plats. L'archivage éditorial prend effet à la publication. Les tables de gestion et l'historique des publications sont privés. Aucun accès opérateur généraliste n'est prévu dans cette tranche.
- Les médias, la traduction, les formules, le rendu du catalogue et le comportement public de disponibilité suivront leurs lots. Le prix courant est déjà séparé du contenu éditorial dans la lecture publique.
