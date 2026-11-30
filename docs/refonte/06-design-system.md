# UX/UI et référentiel shadcn

Le [plan UX/UI avant pilote](15-plan-ux-ui.md) détaille les tranches, les composants et les critères de recette. Le [suivi](../../SUIVI.md) porte le point de reprise.

**16 novembre 2026 · PREP-05 · Référence, thèmes et recette validés.** Le propriétaire demande l'usage exclusif des design tokens pour les styles de la V1. Le [cadrage](01-cadrage-produit.md) valide une identité commune. Le restaurateur fournit nom, logo, photos et contenu. La disposition suit l'ordre de lecture des [parcours validés](04-parcours-ux.md).

## Direction artistique retenue · 27 novembre 2026

**Révision du 30 novembre.** Le playground expose Système, Clair et Sombre ; le lien mémorise le choix et permet de partager une revue. Le mode Système suit la préférence de l’appareil. Les tokens distinguent le fond de page, la carte et la surface surélevée des panneaux et menus, selon la hiérarchie d’apparence des [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/dark-mode).

La typographie Inter, les libellés légers et le primaire monochrome reprennent la sobriété recherchée dans [Uber Base](https://base.uber.com/). Pour la carte de formule, l’interprétation Bento de [Wise Design](https://wise.design/) associe une surface sauge, un prix visible au repos et une révélation du détail en 220 ms. Le réglage de mouvement réduit rend cette ouverture immédiate. Rayons, espacements, surfaces, ombres et mouvement sont définis dans le référentiel CSS commun.

La variante Accent distingue la publication. Elle réutilise le bouton de base et associe ses quatre rôles (fond, texte, survol, pression) aux tokens de couleur d’accent du thème. Le focus, la désactivation, la taille et le mouvement suivent les règles communes des boutons.

**Boutons · révision propriétaire.** Le primaire utilise les tokens `button-primary` et `button-primary-text` : noir en clair, surface claire en sombre. Le secondaire porte un contour, le bouton lien un soulignement et le ghost un fond au survol. La largeur et la typographie sont communes aux quatre variantes. Le bleu reste disponible pour les sélections et le focus.

**Révision du catalogue** · Inter variable auto-hébergée est la police globale. Les CTA primaires et secondaires occupent la largeur disponible de leur conteneur. Le playground expose les primitives par usage : actions, champs, états et navigation. Le select Base UI gère les options et le clavier dans le catalogue et le formulaire d’informations pratiques. Le calendrier compose une grille de dates et un popover avec choix, effacement et navigation clavier. Le panneau inférieur emploie Drawer et la barre basse utilise les ancres du catalogue. Les échantillons remplacent les formulaires métier de la précédente revue. [Select officiel](https://ui.shadcn.com/docs/components/base/select), [composition Date Picker](https://ui.shadcn.com/docs/components/base/date-picker)

La base ci-dessous est appliquée au DS local. Les boutons répondent à la pression avec un déplacement de 1 px. Les changements de fond des contrôles durent 120 ms et le détail d’un plat apparaît sur 180 ms. La préférence de mouvement réduit rend ces changements immédiats. Durées, courbe et distances sont définies dans les tokens globaux.

Sur la carte, le premier regard va au nom du plat et au prix. Les photos apportent la couleur du restaurant. Dans la gestion, un bouton bleu franc signale le moment où le restaurateur publie sa carte. Une même famille typographique relie ces deux usages.

### Benchmark et traduction pour Bento

| Référentiel | Principe observé | Application proposée |
|---|---|---|
| [Uber Base · typographie](https://base.uber.com/6d2425e9f/p/976582-typography/b/98142c) | Une échelle modulaire donne une présence particulière aux grands titres. | Réserver le plus grand corps au nom du restaurant. Composer ensuite la carte comme une liste éditoriale, avec les prix alignés et de l’espace entre catégories. |
| [Apple HIG · boutons](https://developer.apple.com/design/human-interface-guidelines/buttons) | Un bouton rempli avec la couleur d’accent attire l’attention sur l’action privilégiée. Le bouton donne un retour à la pression. | « Publier la carte » porte l’accent. « Aperçu » reste secondaire et conserve la même hauteur tactile. Une carte publique de simple lecture peut se passer de bouton primaire. |
| [Radix Colors · rôles des nuances](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) | Les séparateurs discrets et les limites de contrôles interactifs occupent des rôles distincts dans l’échelle. | Séparer deux plats par un filet léger. Employer un contour plus lisible pour identifier un champ et un anneau distinct pour suivre le clavier. |

### Palette candidate pour Nova

État confirmé dans l’arbre local basé sur `6857bdf` : le [référentiel CSS](../../apps/bento/src/app/globals.css) définit déjà ces rôles dans deux thèmes, avec Inter et un bouton primaire monochrome. Le tableau ci-dessous est la proposition pour la revue DA. Le tableau PREP-05 plus bas conserve la base de départ.

| Token sémantique | Clair | Sombre | Usage |
|---|---|---|---|
| `background` / `card` | #F9F9F7 / #FFFFFF | #151618 / #202124 | Fond légèrement chaud et panneau de formulaire |
| `foreground` / `muted-foreground` | #191A1D / #585B61 | #F5F5F3 / #B9BBC2 | Nom, prix / description |
| `border` / `input` | #E5E5E1 / #82848A | #343539 / #80838B | Filet décoratif / contour nécessaire au repérage |
| `primary` / `primary-foreground` | #185ADB / #FFFFFF | #82ACFF / #111318 | Bouton de publication et son texte |
| `primary-hover` / `primary-pressed` | #164FC2 / #1245AC | #98BAFF / #719EF5 | Survol / pression du bouton |
| `ring` | #185ADB | #82ACFF | Anneau externe décalé du contrôle |

Les composants consomment les rôles du référentiel commun. Le thème suit la préférence système. L’erreur conserve ses rôles dédiés et un message près du champ. Calcul sRGB de la proposition au repos : texte du CTA **5,96:1** en clair et **8,22:1** en sombre. Le contour du champ atteint **3,55:1** sur le fond clair et **4,24:1** sur le panneau sombre. Les filets décoratifs peuvent rester discrets puisque le titre, la proximité et l’espacement structurent aussi les groupes.

### Typographie, densité et revue

**Profils mobile et bureau.** Chaque profil du playground possède sa préférence de densité S/M/L, initialement M, mémorisée dans le navigateur. Sous 40 rem et dans l’aperçu mobile, le sélecteur modifie le profil mobile. À partir de 40 rem en pleine largeur, il modifie le profil bureau. Les rôles de typographie et d’espacement sont communs ; les tokens de profil définissent les planchers de hauteur de contrôle et de corps de saisie. Sur petit écran ou appareil tactile, ils valent 2,75 rem et 1 rem. Les portails héritent du profil au niveau racine.

Après revue de la densité S, ses espacements passent à 6 px entre libellé et champ, 10 px entre contrôles et 14 px de marge intérieure des cartes. Les groupes d’un formulaire sont séparés de 20 px. Les valeurs sont portées par les tokens de densité partagés.

**Densités S/M/L · 30 novembre.** Les libellés utilisent 12/13/14 px, les boutons 13/14/15 px et la saisie 15/16/18 px à l’échelle de texte par défaut. En tactile, la saisie garde un minimum de 1 rem. Les tokens `field-gap`, `item-gap` et `card-gap` règlent respectivement la proximité libellé/champ, l’intervalle entre contrôles et le rythme interne des cartes. Les options ouvertes héritent de la densité du playground.

**Ajustement des champs après revue du sélecteur.** Les tokens `field-inline` et `field-block` donnent respectivement 12/16/20 px sur les côtés et 6/10/14 px en hauteur pour Compact/Standard/Confort. Le texte, la zone multiligne, le select et le déclencheur du calendrier partagent ces espacements. Le chevron du select occupe une case de 16 px, conserve sa largeur et pivote à l’ouverture.

Les libellés de champs, de choix et de groupes utilisent `label-size` (0,8125 rem) et `label-weight` (400). Les valeurs saisies restent à 1 rem et les boutons utilisent une graisse de 450. Le catalogue propose une lecture en colonne de 390 px maximum via `?view=mobile`. Les exemples de gestion et de compte sont dépliés à l’ouverture.

**Révision des espacements du 27 novembre.** Carbon aligne les hauteurs des boutons et des champs associés et réserve une zone de fin aux sélecteurs. Spectrum nomme les espacements selon leur fonction et leur taille. Bento reprend les hauteurs minimales compact / standard / confort de 32 / 40 / 48 px à la taille de texte par défaut. Le padding horizontal du champ suit 8 / 12 / 16 px, le retrait du chevron 12 / 16 / 20 px, et l’intervalle entre groupes 16 / 24 / 32 px. Les boutons gardent un libellé de 14 px et les champs un texte de 16 px. Sur un appareil tactile la cible interactive des boutons et champs atteint au minimum 44 px. Le contour latéral discret et le bord inférieur plus lisible précèdent l’anneau de focus. Le playground permet de comparer les trois densités puis de les appliquer à la carte et aux formulaires. [Carbon, boutons](https://www.carbondesignsystem.com/building-blocks/core/components/button/specifications), [Carbon, sélecteurs](https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/specifications), [Spectrum, tokens](https://spectrum.adobe.com/page/design-tokens)

- **Police proposée** : [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), puis `system-ui, sans-serif` dans `font-body`. Une seule famille. Corps à 1 rem avec interligne 1,5, noms de plats en 600, titres de catégorie en 700 avec `text-section`. Réserver le resserrement des lettres aux grands titres. Examiner « Œufs à la crème », « Épuisé », « €12.50 » et « 12,50 € » avec la police chargée et avec son repli.
- **Carte sur téléphone** : une colonne, marge issue de `page-gutter`, rythme de ligne avec `space-3`, séparation des catégories avec `space-8`. Garder le montant entier. Si le nom et le prix se disputent la largeur, permettre au nom de revenir à la ligne puis au prix de passer sous le nom. Sans photo, le texte récupère la place. Sur grand écran, garder les prix proches des plats.
- **Interaction** : conserver `control-target` à 2,75 rem et `radius` à 0,625 rem. Un filtre sélectionné porte une coche et un état accessible. La pression change le fond immédiatement, y compris en mouvement réduit. Un échec de publication conserve la saisie, identifie le champ et donne une action de reprise.
- **À valider sur écrans** : carte et formulaire en erreur, en clair et sombre, à 320 px CSS et sur grand écran. Vérifier FR/EN, zoom à 200 %, focus visible, CTA pressé et contraste sur les surfaces réellement adjacentes. L’inventaire du Figma et la validation visuelle restent ouverts.

## Référence et inventaire

**Référence retenue pour Bento V1** — shadcn/ui, famille Base UI, style **Nova** (`base-nova`), base neutre, variables CSS, Tailwind et icônes Lucide. Le commit officiel `e62c9435fff729a175f38983dee73b2cb4f6a069` est la référence fixe de comparaison de l'audit. Les pages officielles vivantes documentent les compositions et peuvent évoluer. Au premier lot autorisé, consigner la version exacte de la CLI et de Base UI, le preset et la révision des sources effectivement importées. Vérifier la compatibilité avant de choisir les versions et conserver le verrou de dépendances du sous-projet. [Révision officielle](https://github.com/shadcn-ui/ui/commit/e62c9435fff729a175f38983dee73b2cb4f6a069), [thématisation et exemple Nova](https://ui.shadcn.com/docs/theming), [Base UI par défaut](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default).

**Confirmé dans l'historique à `c8a179f`.** La configuration déclare déjà Nova, base neutre, variables CSS et Lucide. Le verrou contient shadcn 4.2.0, Base UI 1.4.0, Vaul 1.1.2 et Sonner 2.0.7. L'inventaire couvre 22 fichiers UI, avec lecture ciblée des écarts utiles à la reprise. [Configuration](../../components.json), [verrou](../../package-lock.json), [primitives](../../src/components/ui).

| Groupe historique | Constat et traitement proposé dans le socle neuf |
|---|---|
| Button, Badge, Card, Avatar, Separator | Button privilégie une variante locale `neutral`. Partir des variantes officielles pour distinguer action principale, secondaire et destructive. Badge indique un état seulement si le texte apporte une information. Card structure un groupe d'informations. Avatar reste facultatif. [Button historique](../../src/components/ui/button.tsx), [Button officiel à la révision d'audit](https://raw.githubusercontent.com/shadcn-ui/ui/e62c9435fff729a175f38983dee73b2cb4f6a069/apps/v4/registry/bases/base/ui/button.tsx) |
| Checkbox, Switch, Select, Radio Group, Input, Textarea, Label | Employer les primitives au besoin et composer avec Field. Checkbox pour les filtres cumulables, Radio Group pour les choix exclusifs, Native Select si une liste simple le justifie. Une action de changement de statut conserve un résultat confirmé et annoncé. [Checkbox](https://ui.shadcn.com/docs/components/base/checkbox), [Field](https://ui.shadcn.com/docs/components/base/field), [Native Select](https://ui.shadcn.com/docs/components/base/native-select) |
| Dialog, Sheet, Drawer | Les fermetures de Dialog et Sheet historiques comportent le libellé `Close`. Le Drawer local s'appuie sur Vaul et la documentation officielle actuelle de la variante Base UI décrit son remplacement. Pour la V1, préférer une page pour les formulaires longs et Dialog pour un détail court. Sheet répond à un besoin de panneau ; Drawer est à justifier par l'usage et à vérifier sur mobile. [Dialog historique](../../src/components/ui/dialog.tsx), [Sheet historique](../../src/components/ui/sheet.tsx), [Drawer historique](../../src/components/ui/drawer.tsx), [Dialog officiel](https://ui.shadcn.com/docs/components/base/dialog), [Drawer officiel](https://ui.shadcn.com/docs/components/base/drawer) |
| Tabs, Dropdown Menu, Table, Tooltip | Des liens structurent la navigation entre les pages ou ancres. Réserver Tabs aux panneaux d'une même vue, Dropdown Menu aux actions secondaires, Table aux données réellement tabulaires. Toute indication indispensable reste visible sans survol. |
| Sonner, Skeleton, BentoSkeleton | Sonner est placé en haut au centre dans l'[existant](../../src/components/ui/sonner.tsx). Le nouveau socle emploie un seul système de notification si le besoin est confirmé. Le Toast officiel Base UI est candidat selon compatibilité. Conserver un retour durable près des actions de sauvegarde et de publication. Utiliser Skeleton pour la forme du chargement, Empty pour une absence de contenu et Alert pour une erreur qui demande une action. [Toast Base UI](https://ui.shadcn.com/docs/components/base/toast), [Empty](https://ui.shadcn.com/docs/components/base/empty), [Alert](https://ui.shadcn.com/docs/components/base/alert) |

## Tokens et extensions

Une seule source de design tokens consommée par la carte, la gestion et les primitives importées. Y définir couleurs de surface et d'état, typographie, espacements, tailles, seuils responsive, rayons, bordures, focus, ombres, opacités, couches et mouvement. Les valeurs brutes appartiennent aux définitions de tokens. Chaque usage passe par un nom sémantique, une variable ou un utilitaire Tailwind relié à un token du référentiel. Les modes clair et sombre changent les valeurs des mêmes tokens. Lors de la revue, rechercher les couleurs et mesures codées en dur, les classes arbitraires, les styles inline et les valeurs embarquées par les primitives ; corriger tout style visuel dont la valeur échappe au référentiel.

Valeurs de départ à vérifier en rendu : Inter avec repli système, lecture à `1rem`, interligne courant `1.5`, unité d'espacement `0.25rem` et rayon principal `0.625rem`. Les prix restent alignables et lisibles, les textes longs peuvent revenir à la ligne jusque dans les actions.

| Usage | Token | Clair | Sombre |
|---|---|---|---|
| Page | `background` | `#FFFFFF` | `#171717` |
| Carte ou panneau | `card` | `#FFFFFF` | `#262626` |
| Texte courant et prix | `foreground`, `card-foreground` | `#171717` | `#FAFAFA` |
| Surface secondaire et texte | `muted` / `muted-foreground` | `#F5F5F5` / `#525252` | `#262626` / `#D4D4D4` |
| Action principale | `primary` / `primary-foreground` | `#262626` / `#FFFFFF` | `#FAFAFA` / `#171717` |
| Contour d'un champ | `input` | `#737373` | `#A3A3A3` |
| Focus | `ring` | `#1D4ED8` | `#93C5FD` |
| Erreur, succès, avertissement | `destructive`, `success`, `warning` | `#B91C1C`, `#166534`, `#854D0E` | `#FCA5A5`, `#86EFAC`, `#FDE68A` |

Les 28 paires sRGB opaques sélectionnées pour le texte, les statuts et les contours satisfont les seuils de départ sur fond uni. Les états réels, par exemple un anneau rendu avec opacité, une bordure sur fond adjacent ou un bouton au survol, doivent être mesurés dans l'interface. L'épuisement repose sur un libellé et une différence d'interaction. Le texte d'un plat épuisé visible reste contrasté sans atténuer toute la ligne.

Pour une différence propre à Bento, utiliser d'abord une composition hors des primitives, comme une ligne de plat, un aperçu de carte ou un libellé de fermeture localisé avec la composition officielle. Une modification d'une primitive doit préciser le besoin, l'alternative étudiée, le diff par rapport à la source officielle, les deux langues et les états testés. Les tokens et extensions passent par la revue du lot. Aucun éditeur de style restaurant n'est prévu.

## Compositions par parcours

| Parcours | Primitives et comportements |
|---|---|
| Compte et création | Progression annoncée avec un titre d'étape et ordre de focus cohérent. Field, champs nommés, aides liées et erreurs près du champ. Autoriser gestionnaire de mots de passe et collage. À la reprise, l'étape et les données sauvegardées sont identifiables. |
| Aperçu et publication | Actions explicites **Enregistrer le brouillon / Save draft** et **Publier la carte / Publish menu**. Sur mobile, aperçu en page dédiée avec retour à l'éditeur. Au bureau, deux vues côte à côte quand l'ordre et l'espace restent lisibles. État publié confirmé dans la page. L'alerte d'échec précise comment réessayer et conserve la saisie. |
| Gestion de catalogue | Liste de plats avec nom, prix et boutons distincts. Le libellé accessible de l'action répétée inclut le plat. Une commande clavier ou tactile dédiée permet de réordonner si un glisser-déposer est ajouté. Un échec de mise à jour rend la valeur confirmée et l'action de reprise visibles. |
| Carte publique et filtres | Liens d'ancre et titres de catégories. FieldSet avec deux Checkbox nommées pour les filtres. Annoncer le nombre de résultats sans retirer le focus. Le détail d'un plat disponible s'ouvre au clavier et au toucher. Le plat épuisé visible se lit dans la liste avec **Épuisé / Sold out** et l'ouverture est désactivée. Le plat masqué est absent de la navigation, des résultats et du décompte. Formules et infos utiles accessibles dans la même page. |
| Langue, traduction et partage | Contrôle de langue compréhensible et état sélectionné. La page et les fragments dans l'autre langue portent la langue correspondante. Présenter FR et EN côte à côte seulement si la largeur le permet. Indiquer l'état de traduction et la correction à revoir en texte. Fournir un lien sélectionnable à côté de toute action de copie et du QR éventuel. |

## Matrice de recette

Cible **WCAG 2.2 AA**, sur des parcours complets avec contrôle manuel et automatisé. Choisir des cartes fictives avec textes longs, prix variés, photos absentes et états de panne. Les critères ci-dessous sont prioritaires pour Bento, puis l'applicabilité des autres critères A et AA sera revue sur les écrans livrés. Consigner version du build, scénario, langue, thème, dimensions, navigateur, technologie d'assistance, attendu et résultat. [Recommandation W3C](https://www.w3.org/TR/WCAG22/).

| Vérification | Méthode et résultat attendu | Critères prioritaires |
|---|---|---|
| Clavier et focus | Ouvrir la carte, se connecter, créer, prévisualiser, publier, filtrer et corriger au clavier seul. Vérifier lien d'évitement, ordre Tab et Maj+Tab, activation native, fermeture Échap des fenêtres modales, retour au déclencheur et focus visible. En-tête, toast ou barre fixe ne masquent pas le contrôle actif. | 2.1.1, 2.1.2, 2.4.1, 2.4.3, 2.4.7, 2.4.11 |
| Lecteur d'écran | Desktop avec NVDA et un navigateur compatible, mobile avec VoiceOver et Safari. Vérifier repères, titres, noms/états, annonces courtes de résultats et de sauvegarde, langue des fragments et libellés FR/EN. Un état visible épuisé est lu mais aucune action d'ouverture n'est proposée. Photos informatives décrites ; photos décoratives ignorées. | 1.1.1, 1.3.1, 2.4.6, 3.1.1, 3.1.2, 4.1.2, 4.1.3 |
| Tactile et gestes | Tester filtres, langue, prix, fermeture et publication sur appareil tactile, avec clavier virtuel déployé. Cible AA 24 × 24 px CSS ou exception prévue par le critère ; viser 44 × 44 px pour les commandes fréquentes. Prévoir une action simple en plus du glisser-déposer. | 2.5.3, 2.5.7, 2.5.8 |
| Zoom, reflow et texte | Tester redimensionnement à 200 %, largeur effective de 320 px CSS et surcharges d'espacement du texte du critère 1.4.12. En FR et EN, les prix, libellés, erreurs et commandes restent visibles et utilisables sans défilement horizontal de page. | 1.4.4, 1.4.10, 1.4.12 |
| Contraste et thèmes | Mesurer les états réels de lecture et d'action, y compris épuisé et focus, en clair et en sombre si maintenu. Texte courant ≥ 4,5:1, grand texte ≥ 3:1, indicateurs et bordures nécessaires aux contrôles ≥ 3:1 avec les couleurs adjacentes selon le critère applicable. Libellés et formes doublent les indications de couleur. | 1.4.1, 1.4.3, 1.4.11, 2.4.7 |
| Erreurs, Auth et reprises | Tester prix invalide, échec réseau, session expirée, traduction indisponible et publication réussie. L'erreur est lisible et rattachée au bon champ. La reprise conserve les données confirmées. Vérifier remplissage automatique et collage dans l'accès au compte. | 1.3.5, 3.3.1, 3.3.2, 3.3.3, 3.3.7, 3.3.8, 4.1.3 |

Automatiser les contrôles détectables de structure et d'accessibilité sur les écrans et états représentatifs. Garder les vérifications manuelles pour le focus, les annonces, la lecture et les interactions réelles. Un échec sur une action essentielle déclenche une correction puis un nouveau passage avant acceptation du parcours pour le pilote.

**Fréquence des essais manuels (D29)** — À chaque lot, sélectionner les contrôles de la matrice selon les changements et les preuves existantes. Cibler le lecteur d'écran sur les changements qui affectent la lecture, la navigation ou les annonces, et le téléphone réel sur ceux qui affectent la disposition ou l'interaction tactile sur mobile. Couvrir les deux en recette intégrée avant ouverture du pilote. [Journal des décisions](11-journal-decisions.md#décisions-produit-et-organisation)

**Validation du 16 novembre** — Base UI/Nova, modes clair et sombre, cible WCAG 2.2 AA et styles exclusivement pilotés par les design tokens. La palette et la typographie sont des valeurs de départ à vérifier en rendu. Les vérifications d'application restent à réaliser dans le futur lot autorisé.

La bibliothèque Bento existante est la base de personnalisation. Le [plan UX/UI](15-plan-ux-ui.md) donne le kit Figma éditable et les routes du playground bilingue.
