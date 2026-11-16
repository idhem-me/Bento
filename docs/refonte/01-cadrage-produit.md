# Vision et périmètre V1

Statut : décisions principales et arbitrages PREP-02B validés par le propriétaire ; mesures de succès proposées. Voir [journal](11-journal-decisions.md).

## Vision et JTBD

Permettre aux petits restaurateurs de publier et actualiser une carte bilingue sans compétence technique ni travail de design, et aux clients de la comprendre facilement sur tout écran.

Cible : petits restaurants indépendants. Client final sans compte. Un restaurateur testeur est envisagé, pas encore engagé.

Besoins déclarés, à éprouver sur le terrain :
- Remplacer menu PDF et présence web difficile à maintenir.
- Modifier rapidement carte, prix et disponibilité pendant le service.
- Accueillir des visiteurs étrangers sans traduction manuelle systématique.
- Comprendre plats, prix et formules ; filtrer selon ses préférences ; trouver les informations pratiques.

L'UX prime : simplicité, fluidité, compréhension, lisibilité, accessibilité. La grille Bento ne constitue pas une contrainte esthétique.

## MVP validé

| Capacité | Limite |
|---|---|
| Création autonome | Tutoriel et aperçu avant publication explicite. Minimum : nom du restaurant, catégorie contenant un plat nommé et prix valide |
| Présence publique | Une page : carte, photos, horaires, adresse, téléphone, liens utiles |
| Catalogue | Catégories, plats, prix, descriptions, photos, tags |
| Consultation | Catégories et filtres végétarien/végétalien déclarés par le restaurateur ; deux filtres actifs exigent les deux tags |
| Formules | Prix, composition et choix possibles présentés ; aucun configurateur d'achat |
| Disponibilité | Disponible : plat cliquable sans mention de disponibilité. Épuisé : plat visible avec ouverture désactivée, ou masqué, au choix du restaurateur |
| Mises à jour | Prix et disponibilité d'un plat en ligne appliqués dès l'enregistrement. Publication groupée des autres changements éditoriaux |
| Langues | Interface FR/EN ; anglais automatique publié sans validation obligatoire et corrigeable. Après modification du français, conserver l'anglais corrigé, le signaler à revoir et donner accès au français |
| Évolution | Prévoir d'autres langues sans les livrer maintenant |
| Design | Commun à tous, shadcn/ui ; aucun réglage couleur/police/disposition ; logo et photos comme contenu |
| Offre | Socle gratuit ; facturation après validation d'usage |

## Exclusions

Panier, commandes, paiement, livraison opérationnelle, abonnements, commissions, stocks chiffrés, ingrédients/recettes, import automatique PDF/photo, recherche avancée, site multipage et éditeur graphique.

Les filtres d'exclusion d'allergènes ne sont pas validés. Ne pas les confondre avec les préférences alimentaires, ni inventer des attributs à partir des textes.

Exclusion ne signifie pas suppression du code : retrait ou désactivation à analyser et autoriser séparément. Le propriétaire a ensuite décidé une reconstruction à neuf avec récupération sélective de code/logique utile. Les sources historiques restent disponibles pendant la préparation ; aucun nouveau socle applicatif n'est créé ici.

## Contraintes déclarées

Aucun utilisateur actuel ni donnée à reprendre selon le propriétaire ; inventaire à confirmer. Aucune échéance. Capacité : 1 à 2 heures/jour et plusieurs heures le week-end. Budget : gratuit initialement, réévaluation à l'adoption. La V1 vise une base de données neuve et le domaine `bento.mtmd.fr`. Le propriétaire déclare disposer du domaine `mtmd.fr` et d'un hébergement Hostinger. Le fournisseur cible et l'état du déploiement restent à confirmer.

## Mesures proposées

Observer réussite sans assistance et durée de première publication ; temps/erreurs de mise à jour ; compréhension des formules ; usage des filtres ; compréhension en anglais ; corrections de traduction ; retour pour actualiser la carte.

Pas de taux d'adoption ou durée cible arbitraire. Le pilote détecte des obstacles, pas une preuve de marché. Voir [validation](10-risques-et-validation.md).
