# Parcours et architecture de l'information

**16 novembre 2026 · PREP-02B.** Le propriétaire a validé les règles de publication, le minimum publiable, les filtres et la reprise de l'anglais corrigé, avec un amendement pour les plats épuisés. Les maquettes, libellés et détails d'interaction servent de base de conception. Voir le [cadrage](01-cadrage-produit.md) et le [journal](11-journal-decisions.md#arbitrages-prep-02b).

**Confirmé dans les sources historiques.** L'[audit](02-audit-existant.md) sur `dde70cd` relève un guide vitrine puis catalogue, une page publique et un QR généré côté navigateur. Les sources [onboarding](../../src/lib/onboarding-flow.ts) et [vitrine](../../src/lib/fetchPublicShopPagePayload.ts) sont présentes à la référence de départ `8ced5cc`. **À confirmer** sur le terrain, la facilité d'usage et les besoins de partage. Les écrans ci-dessous décrivent le socle neuf.

## Architecture de l'information

| Espace | Navigation proposée |
|---|---|
| Création | **Restaurant → Premiers plats → Aperçu et publication**. Le guide affiche la progression et permet de rouvrir une étape. |
| Gestion | **Carte** pour catégories, plats, formules, prix et disponibilité. **Restaurant** pour identité et infos pratiques. **Traductions** pour retrouver les textes anglais à corriger. **Aperçu et partage** pour prévisualiser, publier et copier le lien public. |
| Page publique | Nom du restaurant, langue et raccourci vers les infos pratiques. Sommaire des catégories, filtres, plats, formules et infos pratiques sur la même page. Accès sans compte. |

Sur téléphone, chaque écran de gestion occupe une colonne et l'aperçu s'ouvre dans une vue dédiée. Au bureau, l'éditeur et l'aperçu peuvent être côte à côte si chacun reste lisible. La page publique conserve le même ordre sur les deux formats et revient sur une colonne au zoom si nécessaire. L'interface a des libellés FR/EN. Les exemples ci-dessous utilisent une carte fictive.

## 1. Créer la première carte

1. Après création du compte, le restaurateur ouvre **Créer ma carte / Create my menu**. Si le compte exige une confirmation, l'écran indique la marche à suivre et permet de redemander un lien expiré.
2. Il renseigne le nom du restaurant et les informations pratiques qu'il souhaite publier, puis enregistre. Il peut revenir compléter une étape déjà enregistrée.
3. Il ajoute une catégorie, puis un premier plat nommé et chiffré. Description, tags déclarés et photo peuvent être ajoutés ensuite. Il enregistre et ouvre l'aperçu FR ou EN.
4. Après reconnexion, le guide retrouve l'étape incomplète et la dernière saisie confirmée.

```text
2 sur 3 · Ajouter des plats       2 of 3 · Add dishes
Catégorie · Nom du plat · Prix    Category · Dish name · Price
[Enregistrer le brouillon]        [Save draft]
[Voir l’aperçu]                   [Preview]
```

- **Vide** — Proposer l'ajout d'une catégorie, puis d'un plat. Les champs publics facultatifs absents sont omis de l'aperçu.
- **Chargement** — Garder le formulaire affiché pendant l'enregistrement et suspendre les envois répétés.
- **Erreur et reprise** — Signaler le prix invalide près du champ. Si la sauvegarde échoue, conserver la saisie à l'écran et permettre de réessayer. En cas de session expirée, revenir à l'étape après reconnexion et restaurer le dernier brouillon confirmé. Signaler la saisie locale encore non enregistrée avant de quitter.
- **Résultat observable** — En rouvrant le guide, le restaurateur retrouve le plat et son prix dans le brouillon et l'aperçu privé.

## 2. Prévisualiser, publier et partager

1. Le restaurateur ouvre l'aperçu marqué **Brouillon / Draft**. Le bloc de publication signale les éléments manquants et renvoie à leur saisie. Le minimum validé est le nom du restaurant et une catégorie contenant un plat nommé avec un prix valide. Les infos pratiques, les photos et l'achèvement de la traduction restent facultatifs à cette étape.
2. Il choisit **Publier la carte / Publish menu**. Après confirmation, l'interface affiche le lien public et permet de le copier. Le même lien sert pour les mises à jour. Un QR pourrait encoder le lien une fois publié, sous réserve de validation de cette capacité.
3. Après la première publication, l'aperçu distingue **Brouillon / Draft** et **En ligne / Live**. Les ajouts, retraits et modifications éditoriales se préparent en brouillon. **Publier les modifications / Publish changes** les applique ensemble. Les actions directes sur prix, disponibilité et anglais sont décrites dans les sections suivantes.

```text
Aperçu [Brouillon | En ligne]      Preview [Draft | Live]
[FR] [EN]                          [FR] [EN]
[Publier la carte]                 [Publish menu]
[Copier le lien] après succès      [Copy link] on success
```

- **Vide** — Avant toute publication, expliquer ce qui manque. Une URL réservée affiche une carte indisponible sans exposer le brouillon.
- **Chargement** — Garder l'aperçu et annoncer **Publication en cours / Publishing**.
- **Erreur et reprise** — Garder le brouillon et, si elle existe, la dernière version publique. Après une coupure au moment de publier, relire l'état avant de relancer. Si la copie échoue, garder le lien visible et sélectionnable.
- **Résultat observable** — Depuis une session sans compte, le lien affiche uniquement la carte publiée. Le français est consultable dès la publication et l'anglais apparaît automatiquement lorsqu'il est prêt pour le contenu en ligne.

## 3. Modifier un prix ou marquer un plat épuisé

1. Dans **Carte / Menu**, le restaurateur retrouve le plat par catégorie. Sur téléphone, prix et disponibilité sont accessibles depuis la ligne du plat. Au bureau, ils sont visibles dans la liste.
2. Il choisit **Modifier le prix / Edit price**, saisit la valeur et enregistre. Pour un plat en ligne, l'action est libellée **Mettre à jour le prix en ligne / Update live price**. Pour un plat inédit, le prix entre dans le brouillon.
3. Il choisit **Marquer épuisé / Mark as sold out** ou **Remettre disponible / Mark as available**. Le restaurateur choisit le comportement public d'un plat épuisé parmi **Afficher sans ouverture du détail / Show without opening details** et **Masquer / Hide**. Pour un plat publié, le résultat est immédiat après enregistrement confirmé. Un plat inédit suit ce même comportement à sa première publication.
4. Prix et disponibilité d'un plat en ligne ont une seule valeur courante. Une publication éditoriale ultérieure conserve les modifications effectuées pendant le service. Le prix d'une formule suit la publication de sa composition dans cette proposition. La portée et la valeur initiale du choix d'affichage restent à préciser dans la conception de l'interface.

```text
Soupe du jour / Soup of the day    8,50 € / €8.50
[Modifier le prix / Edit price]   [Marquer épuisé / Mark as sold out]
Après confirmation / On success   Épuisé / Sold out
```

- **Vide** — Proposer l'ajout d'un plat si la catégorie est vide. Identifier les plats encore privés.
- **Chargement** — Garder la dernière valeur confirmée et afficher la progression sur la ligne du plat.
- **Erreur et reprise** — Préserver le prix saisi. Si le résultat de l'envoi est incertain, relire la valeur enregistrée. Si un autre onglet a modifié le même champ, montrer la valeur courante et laisser le restaurateur décider de réappliquer la sienne.
- **Résultat observable** — Après succès, le plat disponible ouvre son détail sans mention de disponibilité. Le plat épuisé est soit visible avec son ouverture désactivée, soit absent de la carte selon le choix du restaurateur. La remise en disponibilité restaure l'ouverture du détail et réaffiche le plat s'il était masqué.

## 4. Consulter et filtrer les plats, lire les formules

1. Le client ouvre la carte, choisit FR ou EN et utilise le sommaire pour atteindre une catégorie, les formules ou les infos pratiques. Le changement de langue conserve la section et les filtres disponibles. Les catégories servent de raccourcis sur la page.
2. Le plat visible présente son nom et son prix, suivis de sa description, de ses tags et de sa photo si elle existe. Le plat disponible est cliquable sans indication de disponibilité. Quand le restaurateur laisse un plat épuisé visible, le client lit **Épuisé / Sold out**, avec un contraste suffisant, et son détail est désactivé au clavier comme au toucher. En mode masqué, le plat est absent de la page.
3. Le client coche **Végétarien / Vegetarian** ou **Végétalien / Vegan**, proposés selon les tags présents parmi les plats visibles avant filtrage. Les deux critères cochés montrent les plats qui portent les deux tags. Le restaurateur peut déclarer les deux sur un même plat. Le nombre de résultats et **Effacer les filtres / Clear filters** restent visibles. Un plat épuisé visible peut correspondre aux filtres. Un plat masqué est exclu des résultats et du décompte. Le sommaire masque les catégories sans résultat.
4. Une formule présente son prix, sa composition, les choix éventuels et les suppléments en texte. Sous filtrage, la section reste accessible et indique **Filtres appliqués aux plats / Filters apply to dishes**. Le contenu ne sert à déduire aucun allergène ni propriété alimentaire.
5. Le client accède aux horaires, à une éventuelle fermeture exceptionnelle, à l'adresse, au téléphone et aux liens publiés. Les sections vides sont omises du sommaire et de la page.

```text
Restaurant · [FR] [EN]             [Infos pratiques / Visitor information]
[Entrées / Starters]               [Formules / Set menus]
[ ] Végétarien / Vegetarian        [ ] Végétalien / Vegan
Soupe du jour / Soup of the day    8,50 € / €8.50 · Épuisé / Sold out
Formule midi / Lunch set            19 € · Entrée + plat / Starter + main
```

- **Vide** — Sans correspondance, afficher **Aucun plat ne correspond / No dishes match** et une action de réinitialisation. Si tous les plats sont masqués, afficher **Aucun plat affiché pour le moment / No dishes shown at the moment** et garder les formules et infos pratiques accessibles lorsqu'elles existent.
- **Chargement** — Garder visibles l'identité et les infos déjà reçues. Annoncer le chargement de la carte ou le calcul des résultats si l'attente est perceptible.
- **Erreur et reprise** — Afficher **Carte momentanément indisponible / Menu temporarily unavailable** et permettre de réessayer dans la même langue. Les infos pratiques déjà reçues restent consultables.
- **Résultat observable** — Avec un plat uniquement végétarien et un autre portant les deux tags, cocher les deux ne garde que le second. Réinitialiser rétablit la liste. Le client peut toujours lire le prix et la composition d'une formule.

## 5. Suivre la traduction et corriger l'anglais

1. La sauvegarde d'un nouveau texte français déclenche une traduction automatique. **Traductions / Translations** indique les états **En cours / Translating**, **Automatique / Automatic**, **Corrigée / Edited**, **À revoir / Needs review** et **Échec / Failed** par texte. Une traduction est rattachée à la version du français qu'elle traduit.
2. Le restaurateur ouvre le texte concerné et édite l'anglais en regard du français, en dessous sur téléphone ou côte à côte au bureau. Si le français affiché est celui en ligne, l'enregistrement met la correction anglaise en ligne. Si le texte français est en brouillon, son anglais reste privé jusqu'à publication de cette version.
3. Si le français est modifié après correction, conserver le texte corrigé et le marquer **À revoir** dans le brouillon. Lorsque la nouvelle version française devient publique, afficher la correction conservée avec **Traduction à vérifier / Translation may be outdated** et un accès au français. Dans l'éditeur, le restaurateur peut confirmer le texte, le corriger ou demander explicitement son remplacement par une traduction automatique.
4. Sans anglais utilisable pour un texte publié, la page EN affiche le passage français avec **Disponible en français / Available in French**. Les contrôles et les données comme le prix et la disponibilité restent lisibles en EN. L'anglais généré apparaît automatiquement pour la version publique correspondante dès qu'il est prêt. Un résultat tardif pour un ancien texte ou pour un texte corrigé entre-temps ne l'écrase pas.

```text
Traductions / Translations · Soupe du jour
Source FR / French source         [Soupe de courge et gingembre]
Texte EN / English text           [Pumpkin soup] · À revoir / Needs review
[Enregistrer la correction / Save correction]
```

- **Vide** — Si aucun texte source n'existe, proposer la création de contenu. Si seul l'anglais manque, laisser la saisie manuelle ouverte.
- **Chargement** — Garder le français et la correction éventuelle visibles pendant la génération.
- **Erreur et reprise** — Indiquer si la génération a échoué ou si le quota est atteint. Permettre la saisie manuelle et la relance lorsque la génération redevient disponible. Sur échec d'enregistrement, garder la saisie à l'écran et la dernière valeur confirmée en ligne.
- **Résultat observable** — Après une correction enregistrée, un client EN voit le texte corrigé. Si le restaurateur publie ensuite un changement FR, l'anglais corrigé reste visible et signalé jusqu'à sa revue.

## Vérifications proposées pour le pilote

| Situation | Observation attendue |
|---|---|
| Mobile et ordinateur, FR et EN, carte longue avec et sans photos | Navigation, saisie et filtres accessibles au tactile. Les textes longs se replient sans masquer les prix. Au zoom de contrôle, les actions restent accessibles sans défilement horizontal de la page. |
| Clavier et lecteur d'écran | Ordre logique, focus visible, contrôles nommés, langue de chaque passage et annonce des erreurs, confirmations et résultats. Le filtre garde le focus après actualisation de la liste. |
| Thèmes maintenus | Contraste des textes, prix, états épuisés et focus en clair et sombre si les deux thèmes sont retenus. |
| Réseau lent, coupure et reprise | Seules les actions confirmées sont annoncées comme réussies. La reprise restaure le dernier état enregistré. |

Voir la [matrice de validation](10-risques-et-validation.md). Ces observations restent à vérifier sur une application et en pilote.

## Points à préciser avant le découpage du premier lot

Le QR, les détails de compte, la portée du choix d'affichage des plats épuisés et sa valeur initiale restent à préciser. Le fournisseur et les quotas relèvent de PREP-03. Les [arbitrages PREP-02B](11-journal-decisions.md#arbitrages-prep-02b) conservent les décisions et les options étudiées.
