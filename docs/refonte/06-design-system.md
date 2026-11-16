# UX/UI et référentiel shadcn

**16 novembre 2026 · PREP-05 · Référence, thèmes et recette validés.** Le propriétaire demande l'usage exclusif des design tokens pour les styles de la V1. Le [cadrage](01-cadrage-produit.md) valide une identité commune. Le restaurateur fournit nom, logo, photos et contenu. La disposition suit l'ordre de lecture des [parcours validés](04-parcours-ux.md).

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

**Validation du 16 novembre** — Base UI/Nova, modes clair et sombre, cible WCAG 2.2 AA et styles exclusivement pilotés par les design tokens. La palette et la typographie sont des valeurs de départ à vérifier en rendu. Les vérifications d'application restent à réaliser dans le futur lot autorisé.
