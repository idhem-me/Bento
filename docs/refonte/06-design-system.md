# UX/UI et référentiel shadcn

Statut : audit statique initial et règles produit validées ; conformité réelle et conception détaillée à établir.

## Décision produit

Design commun à tous les restaurants, sans éditeur de disposition, couleurs ou polices personnalisables. L'identité vient du nom, logo, photos et contenus. L'UX prime ; aucune obligation de conserver une grille japonisante ou un nombre fixe de colonnes.

## Référence et faits

[Bento components.json](../../components.json) déclare base-nova, CSS variables, base neutre et Lucide. [Tokens](../../src/app/globals.css) et [primitives](../../src/components/ui) existent.

Référence officielle inspectée pendant l'audit : shadcn-ui/ui au commit e62c9435fff729a175f38983dee73b2cb4f6a069. La référence devra être vérifiée et choisie pour la reconstruction, sans mise à jour aveugle vers latest.

- [Button officiel](https://github.com/shadcn-ui/ui/blob/e62c9435fff729a175f38983dee73b2cb4f6a069/apps/v4/registry/bases/base/ui/button.tsx) : variantes standard ; [Bento](../../src/components/ui/button.tsx) ajoute neutral par défaut.
- [Drawer officiel](https://github.com/shadcn-ui/ui/blob/e62c9435fff729a175f38983dee73b2cb4f6a069/apps/v4/registry/bases/base/ui/drawer.tsx) repose sur Base UI ; [Bento](../../src/components/ui/drawer.tsx) utilise Vaul. Écart constaté, pas preuve de défaut à lui seul.
- [Documentation des thèmes](https://ui.shadcn.com/docs/theming) : tokens sémantiques ; valeurs Bento à définir centralement.

## Cartographie initiale

| Existant / besoin | Référence | Traitement proposé pour le nouveau produit |
|---|---|---|
| Boutons, champs, badges, cartes, tableaux | Primitives officielles correspondantes | Partir du référentiel choisi ; ne reprendre adaptations qu'avec justification |
| Dialog/Sheet/Drawer | Composants officiels | Vérifier focus, fermeture, lecture et cohérence mobile |
| Navigation sur mesure | Sidebar, Sheet, Collapsible selon parcours | Choisir après architecture de l'information |
| Filtres / sélection | Contrôles officiels adaptés à la sémantique | Ne pas recopier les boutons d'onglets de commandes |
| Formulaires | Field/Input/Label et validation accessible | Composer les patterns disponibles sans doublon |
| États vides/chargement/erreur | Empty, Skeleton, Alert selon version | Messages utiles, distinction panne/absence de contenu |
| Carte restaurant, formule, QR | Compositions métier | Assemblage de primitives ; extension spécifique justifiée |
| Éditeur de disposition et thèmes boutique | Hors V1 | Ne pas intégrer au nouveau parcours |

Aucune bibliothèque concurrente à ajouter par défaut. L'inventaire doit être complété avant réutilisation.

## Problèmes observables dans le code historique

[Checkout](../../src/components/checkout/CheckoutForm.tsx) : retour icône sans nom accessible explicite, erreurs sans association explicite sur certains champs, radios/CTA personnalisés malgré primitives disponibles. Ce parcours hors V1 ne doit pas être reconstruit, mais révèle des patterns à ne pas copier.

[QR](../../src/components/shop/QRCodeDisplay.tsx), [Dialog](../../src/components/ui/dialog.tsx), [notifications](../../src/components/order/OrderList.tsx) : libellés FR ou EN non homogènes. Couleurs CTA codées hors tokens dans [constants](../../src/lib/constants.ts).

Contrastes, tactile, focus effectif et responsive n'ont pas été testés en rendu.

## Responsabilité shadcn versus Bento

shadcn : primitives, conventions, états, variantes et patterns de composition. Bento : information, textes, parcours, valeurs de tokens, hiérarchie, règles de traduction et compositions métier. Un composant accessible ne garantit pas l'accessibilité de son assemblage.

Centraliser tokens de texte, surface, bordure, focus et statut. Ne pas figer ici une palette ou police finale. Cible de validation proposée : WCAG 2.2 AA, clavier, lecteur d'écran, zoom, mobile, textes longs FR/EN et thèmes maintenus.

Ordre de conception proposé : primitives/formulaires → onboarding/catalogue → carte publique/filtres/formules → traduction/partage → surfaces secondaires nécessaires. Livrer ensuite par parcours vertical, pas tout le frontend séparément du backend.
