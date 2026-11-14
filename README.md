# Bento

Bento aide les petits restaurateurs à publier et actualiser une carte numérique bilingue, avec leurs informations pratiques. L'UX, la lisibilité, l'accessibilité et le responsive passent avant la personnalisation.

## Statut de reprise

Documentation préparée le 14 novembre 2026. Le code existant contient davantage de fonctions que la V1 retenue : commandes, Stripe et personnalisation graphique notamment. Leur présence ne prouve pas leur fonctionnement ; leur exclusion n'autorise pas leur suppression.

La stratégie validée est une reconstruction à neuf avec récupération sélective du code et de la logique utiles. Les sources actuelles restent une référence historique pendant la préparation ; le nouveau socle n'est pas encore créé. Les anciens outils Cursor, Claude, BMAD et skills hérités ont été retirés à la demande du propriétaire.

La préparation documentaire est autorisée. La conception détaillée et les lots applicatifs restent à valider. Aucun utilisateur ni donnée à reprendre n'est déclaré par le propriétaire ; cela n'autorise pas la suppression de ressources distantes.

## Commencer ici

**Pour reprendre le travail : [SUIVI.md](SUIVI.md).** Il contient le plan global, les tâches réalisées, le reste à faire et la prochaine action. Dans une nouvelle conversation ouverte sur ce dépôt, demander « Fais la tâche suivante ».

1. [Tableau de bord](docs/refonte/README.md).
2. [Consignes des agents](AGENTS.md).
3. [Vision et périmètre](docs/refonte/01-cadrage-produit.md).
4. [Audit et limites](docs/refonte/02-audit-existant.md).
5. [Roadmap provisoire](docs/refonte/08-roadmap-et-priorisation.md).

## Existant technique

Next.js 16.2.4, React 19.2.4, TypeScript, Tailwind CSS 4, shadcn/ui et Supabase. Stripe et Upstash sont présents. Ces éléments décrivent l'existant, pas une architecture cible approuvée. Voir [package.json](package.json).

Commandes déclarées, non exécutées ni validées pendant cette préparation :

```text
npm run dev       # Webpack ; hook predev utilisant une syntaxe shell POSIX
npm run dev:turbo # Turbopack
npm run build    # Build production
npm run lint     # ESLint
```

Le hook predev nécessite une vérification de compatibilité Windows. Installation, version Node appropriée et environnement de test restent à vérifier séparément. Ne pas lancer les scripts de seed, de liaison Supabase ou de migration pour découvrir le projet.

Les noms de variables sont dans [.env.example](.env.example) ; ne jamais publier leurs valeurs. NEXT_PUBLIC_BASE_URL désigne l'origine canonique dans l'existant. Le sous-domaine envisagé bento.mtmd.fr n'est pas configuré par cette intervention.

## Documentation historique conservée

- [AUDIT.md](AUDIT.md) et [BACKLOG.md](BACKLOG.md) : contexte antérieur, non roadmap V1.
- [Stripe local](docs/STRIPE_LOCAL.md) : expérimentation hors V1, non exécutée.
- [Vitrines locales](docs/local-multi-storefronts.md) : procédure existante, non exécutée.
- [Emails Supabase et langues](docs/supabase-email-templates-i18n.md).

Le [journal des décisions](docs/refonte/11-journal-decisions.md) explique les divergences entre anciennes consignes et cadrage actuel.
