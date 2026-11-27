<!-- BEGIN:nextjs-agent-rules -->
# Next.js : vérifier les conventions de la version installée

Avant toute modification applicative autorisée, lire les guides pertinents dans node_modules/next/dist/docs/ lorsqu'ils sont disponibles. Ne pas appliquer une ancienne convention par habitude.
<!-- END:nextjs-agent-rules -->

# Consignes communes — Bento

## Mission et lecture préalable

À chaque nouvelle conversation de travail, lire d'abord [SUIVI.md](SUIVI.md). C'est la source unique des statuts, du point de reprise et de la prochaine tâche. « Fais la tâche suivante » signifie reprendre une tâche en cours ou exécuter la prochaine tâche PRÊTE dans son périmètre autorisé, sans demander de reformuler le projet ni franchir un jalon de validation.

Vérifier l'état Git avant intervention, préserver les changements locaux et lire les documents liés par la tâche. Mettre SUIVI.md à jour au démarrage (EN COURS), puis avant la réponse finale ou une interruption : fait, preuves, vérifications, reste, blocages, décisions et prochaine action. Ne pas déclarer terminé un livrable en attente d'approbation. Une question sans changement ne nécessite pas d'entrée vide. Un commit/push reste soumis à l'autorisation existante, jamais déduit de « tâche suivante ».

Bento V1 est une carte numérique bilingue pour petits restaurants avec informations pratiques. L'UX, la lisibilité, l'accessibilité et le responsive priment. Le restaurateur renseigne du contenu, pas une direction artistique.

Lire le [tableau de bord](docs/refonte/README.md), le [cadrage](docs/refonte/01-cadrage-produit.md), le [journal](docs/refonte/11-journal-decisions.md) et le [profil du domaine](docs/refonte/agents/README.md). Les profils décrivent des responsabilités ; leur présence ne lance pas automatiquement d'agents.

## Périmètre et autorisations

- Inclure : onboarding guidé, aperçu, carte et informations pratiques sur une page, catégories, plats, tags, filtres alimentaires simples, formules descriptives, plats épuisés désactivés ou masqués au choix du restaurateur, interface FR/EN, traduction automatique corrigeable.
- Exclure de la V1 : commandes, panier, paiement, facturation, stocks chiffrés, import automatique PDF/photo, site multipage et personnalisation graphique par restaurant.
- La mission courante autorise la documentation, pas le code applicatif, les dépendances ou les configurations. Développer seulement après validation d'un lot précis.
- Ne supprimer aucune fonction ni ressource parce qu'elle est hors V1. Analyser son traitement et obtenir la validation nécessaire.
- Aucun commit, push, déploiement ou migration sensible sans autorisation explicite. Une autorisation déjà donnée pour une action précise reste valable.
- Le propriétaire a choisi une reconstruction à neuf avec reprise sélective : ne pas revenir implicitement à une refonte de l'ancien socle. Comparer et documenter risques/coûts ; ne pas en déduire une nouvelle technologie obligatoire.
- Les anciens dossiers Cursor, Claude, BMAD et skills hérités ont été retirés sur demande explicite. Ne pas les réinstaller. Les sources applicatives présentes servent de référence jusqu'au lot initial autorisé ; ne pas les supprimer automatiquement.

## Preuves et décisions

- Distinguer Confirmé, Probable et À confirmer ; citer fichier et référence Git pour les constats majeurs.
- Distinguer proposé, validé et remplacé dans le journal. Une recommandation n'est pas une validation propriétaire.
- Conserver désaccords et limites. La présence de code ne prouve pas un comportement correct.
- Les anciennes consignes sont conservées dans Git ; le journal explique les arbitrages documentaires. Les documents historiques ne réintroduisent pas les fonctions exclues du cadrage récent.

## UX et shadcn/ui

- Référence : [shadcn-ui/ui](https://github.com/shadcn-ui/ui). Examiner composants officiels et version de référence avant migration.
- Réutiliser variantes, états et patterns officiels ; ne pas réimplémenter un contrôle couvert sans justification.
- Pour toute valeur de style de la V1, utiliser exclusivement les design tokens du référentiel, y compris dans les primitives importées. Déclarer les valeurs et les variantes de thème au même endroit et les consommer via les variables ou utilitaires qui les référencent. Aucun réglage restaurant de couleur, police ou disposition ; logo/photos restent du contenu.
- Ne pas modifier arbitrairement src/components/ui/. Toute extension nécessaire est documentée, revue et validée dans le lot concerné.
- Aucune bibliothèque UI concurrente sans nécessité démontrée.
- La grille Bento ne doit pas contraindre la compréhension. Ne pas imposer colonnes ou esthétique japonisante au détriment de l'usage.
- Viser WCAG 2.2 AA comme cible à vérifier, pas comme conformité acquise. Vérifier clavier, focus, lecteurs d'écran, zoom, contrastes, tactile, erreurs et textes longs.
- Adapter la recette aux changements du lot. Réserver les essais manuels au lecteur d'écran et sur téléphone réel aux changements qui touchent directement les usages concernés et à la recette intégrée avant ouverture du pilote.
- Vérifier clair/sombre tant que les deux thèmes sont maintenus. Sonner reste en haut au centre dans l'existant ; ne pas masquer une action critique.
- Tout nouveau libellé couvre FR/EN. Ne jamais déduire automatiquement allergènes ou propriétés alimentaires.

## Sécurité et conventions de lecture de l'existant

Les conventions techniques ci-dessous décrivent le dépôt historique. Elles ne fixent pas la stack du socle neuf, qui reste à décider.

- Ne jamais afficher secrets ou données sensibles dans fichiers, logs ou livrables. Clés service Supabase et Stripe strictement serveur.
- Le service role contourne les RLS : vérifier explicitement identité, rôle, propriété et données d'entrée avant usage.
- Ne pas affirmer que les permissions déployées correspondent au dépôt sans vérification.
- Conserver src/proxy.ts pour Next.js 16 ; ne pas créer middleware.ts. Signaler un conflit sans suppression automatique.
- TypeScript strict ; éviter any hors exception justifiée. Alias @/, composants PascalCase, utilitaires camelCase ; Tailwind, React Hook Form et Zod sont les conventions existantes.
- Gérer erreurs et récupération : pas de panne convertie en état vide silencieux. Logs sans données sensibles, information utilisateur et revalidation après mutation réussie.
- Utiliser les patterns Next.js existants pour liens et images. Conserver NEXT_PUBLIC_BASE_URL ; ne pas réintroduire NEXT_PUBLIC_APP_URL.
- La mono-boutique est une intention historique à vérifier dans les données, pas une garantie SQL démontrée.

## Définition de terminé

Documentation : liens valides, preuves traçables, statuts explicites, absence de secrets et diff limité au périmètre autorisé.

Futur lot applicatif autorisé : acceptation satisfaite, tests adaptés, lint/build requis exécutés, permissions et erreurs vérifiées, parcours UX contrôlé, documentation actualisée. Ne pas déclarer terminé un travail seulement codé ; signaler les vérifications impossibles. Aucun test applicatif requis pour cette intervention exclusivement documentaire.
