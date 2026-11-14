# Audit statique initial et cartographie

Référence : commit dde70cd96fb2c715d805be1c14f64172f2bfecb7. Copie locale récupérée sur main le 14 novembre 2026, sans différence avec cette référence. Analyse initiale distante, consolidée après clonage.

## Limites et certitude

Lecture ciblée des fichiers et inventaire du dépôt ; pas d'exécution, build, tests, rendu visuel, audit complet de dépendances/historique de secrets ou accès aux configurations Supabase/Stripe/Vercel. Aucune conformité ni sécurité déployée certifiée.

Confirmé = source inspectable ; Probable = conséquence non reproduite ; À confirmer = test, configuration ou retour terrain manquant.

## Concept et cartographie

L'existant est un produit B2B2C de vitrine et commande. Le cadrage V1 actuel retient seulement carte et informations pratiques ; aucun retrait n'est encore effectué.

| Domaine | Présence dans le dépôt | Limite de preuve |
|---|---|---|
| Authentification | Inscription, connexion, récupération, suppression, rôles admin | Sessions et droits réels non testés |
| Onboarding | Étapes vitrine puis catalogue et reprise | Facilité d'usage non mesurée |
| Catalogue | Produits, catégories, options, formules, labels, import JSON, modèles | Intégrité et tables de modèles à vérifier |
| Vitrine | Slug, photos, horaires, thèmes, disposition, FR/EN | Accessibilité et performance non mesurées |
| Partage | QR côté navigateur, démo statique ou source boutique | Pas de test réel |
| Commandes | Création serveur, panier, statuts et Realtime | Hors V1 ; robustesse non validée |
| Paiement | Checkout et webhook | Hors V1 ; pas d'encaissement marchand connecté effectif dans le service |
| Avis | Scraping TripAdvisor et cron ; champs Google dans le schéma | Fiabilité et utilité non démontrées |
| Exploitation | Migrations, Vercel cron, logs | CI, sauvegarde et restauration non démontrées |

Sources : [app](../../src/app), [composants](../../src/components), [onboarding](../../src/lib/onboarding-flow.ts), [vitrine](../../src/lib/fetchPublicShopPagePayload.ts), [Realtime](../../src/components/order/OrderList.tsx).

Stack déclarée : Next.js 16.2.4, React 19.2.4, TypeScript, Tailwind 4, shadcn, Base UI, React Hook Form/Zod, Zustand, Framer Motion ; Supabase Auth/PostgreSQL/Storage/Realtime ; Stripe ; Upstash. [Manifeste](../../package.json). Versions déclarées, pas validation d'installation.

Données : users → shops → categories → products ; shops → bundles → bundle_slots ; shops → orders → order_items ; photos, labels, avis, paramètres plateforme et événements auth. [Schéma](../../supabase/schema.sql), [migrations](../../supabase/migrations).

## Constats majeurs

| ID | Constat et certitude | Preuves |
|---|---|---|
| A01 | Confirmé : modification de sa propre ligne users, ajout de role et lecture de ce rôle pour accès admin. Élévation probable si privilèges déployés permettent cette colonne ; restrictions effectives à vérifier | [Schéma](../../supabase/schema.sql), [rôle](../../supabase/migrations/20260418120000_rbac_role_column.sql), [résolution](../../src/lib/auth-utils.ts) |
| A02 | Confirmé : politiques d'insertion publique des commandes ne reproduisent pas la validation serveur ; contournement possible selon privilèges effectifs | [RLS](../../supabase/migrations/20260419220000_tighten_orders_order_items_insert_rls.sql) |
| A03 | Confirmé : contrôle URL TripAdvisor par sous-chaîne avant fetch serveur ; risque de requêtes vers destination non autorisée, exploitation non reproduite | [Route](../../src/app/api/reviews/tripadvisor-connect/route.ts) |
| A04 | Confirmé comme consigne seulement : exemples Storage autorisent update/delete à tout utilisateur connecté ; risque interboutiques si appliqués | [Section Storage](../../supabase/schema.sql) |
| A05 | Confirmé : absence de rate-limit applicatif sur création de commande, commandes pending avant paiement ; accumulation/abus possibles | [Route](../../src/app/api/orders/create/route.ts), [proxy](../../src/proxy.ts), [backlog historique](../../BACKLOG.md) |
| A06 | Confirmé : stripe_account_id inutilisé dans création Checkout ; aucune distribution marchande réalisée ici | [Service Stripe](../../src/lib/stripe/server.ts) |
| A07 | Confirmé : sessions multiples possibles sans clé d'idempotence visible ; expiration annule par orderId sans comparer session courante. Conflit probable | [Checkout](../../src/app/api/stripe/create-checkout/route.ts), [webhook](../../src/app/api/stripe/webhook/route.ts) |
| A08 | Confirmé : commande/lignes en écritures distinctes avec compensation ; choix autorisés et mode de remise boutique non entièrement contrôlés ; max+1 pour numéro = risque concurrent | [Commande](../../src/lib/orders/createStorefrontOrder.ts), [schéma](../../supabase/schema.sql) |
| A09 | Confirmé : CA somme des commandes non annulées, incluant pending ; ne mesure pas l'encaissement | [Dashboard](../../src/app/dashboard/shops/[shopId]/page.tsx) |
| A10 | Confirmé : tables de modèles utilisées avec any, non définies dans SQL inspectés ; schéma et migrations partiellement recouvrants ; bootstrap non démontré | [Modèles](../../src/app/admin/templates/page.tsx), [SQL](../../supabase) |
| A11 | Confirmé : aucune unicité owner_id trouvée dans SQL inspectés malgré intention mono-boutique | [Schéma](../../supabase/schema.sql), [bootstrap](../../src/lib/merchant-bootstrap.ts) |
| A12 | Confirmé dans inventaire : pas de suite de tests applicatifs/configuration CI identifiée ; scripts lint/build et procédure Stripe manuelle existent | [Manifeste](../../package.json), [procédure](../STRIPE_LOCAL.md) |

## Forces et opportunités

Validation des prix depuis le catalogue ; contrôle boutique des produits ; signature et montant Stripe vérifiés ; garde admin commune ; primitives UI et tokens déjà présents ; procédures et audit historique. Ces acquis avaient motivé une recommandation initiale d'amélioration progressive. Le propriétaire a depuis choisi une reconstruction sélective : ils deviennent des candidats de référence/réutilisation, sans preuve automatique de suffisance.

Opportunité produit : simplifier un périmètre large autour de publication, mise à jour et lecture bilingue. L'adoption et la volonté de payer restent à démontrer.

## Maturité qualitative

| Dimension | État observé | Risque / priorité provisoire |
|---|---|---|
| Vision | Historique généraliste, cible alimentaire maintenant explicitée | Validation terrain manquante / P1 |
| Fonctionnel | Large couverture codée | Surdéveloppement et parcours incomplets / P1 |
| UX | Parcours identifiables, non observés | Frictions non mesurées / P1 |
| UI | shadcn présent, écarts et contrôles sur mesure | Cohérence/accessibilité / P1 pour parcours critiques |
| Architecture | Monolithe proportionné, accès navigateur et serveur | Règles dispersées / P1 |
| Code | Services extraits, composants volumineux, types incomplets | Régressions / P1 |
| Connexions | Stripe, avis et Upstash codés | Fragilité ; portée hors V1 à décider / P0 si exposition critique |
| Sécurité | Gardes présentes, risques A01–A05 | Vérifications bloquantes avant ouverture / P0 |
| Tests/déploiement | Outillage partiel, fonctionnement non démontré | Reproductibilité / P1 |
| Commercial | Aucun usage déclaré, pages légales présentes | Valeur et prérequis non validés / P2 après pilote sûr |

Les divergences documentaires sont dans le [journal](11-journal-decisions.md), l'UX dans le [design system](06-design-system.md) et les actions dans les [risques](10-risques-et-validation.md).
