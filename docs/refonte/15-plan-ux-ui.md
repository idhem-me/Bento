# Améliorer les parcours et le design system Bento

Le chantier se place entre H1-HOST et la reprise du pilote. Le propriétaire fournira le Figma. La direction artistique sera commune aux restaurants, qui apportent leurs logos, photos et contenus.

## Étapes et validations proposées

| Étape | Travail | Résultat à examiner |
|---|---|---|
| 1 · Inventaire | À réception, relever la version du Figma, ses variables, variantes, écrans et prototypes. Rapprocher chaque usage des [composants Bento](../../apps/bento/src/components/) et des [parcours](04-parcours-ux.md). | Tableau reliant nœud Figma, parcours, fichier, token, état manquant, décision et scénario de vérification. |
| 2 · Direction artistique | Examiner une carte sur téléphone et grand écran avec prix, formule, texte long et photo facultative, puis un formulaire restaurateur en erreur. | Le propriétaire valide la hiérarchie, la densité, la typographie et la palette dans les deux thèmes avant généralisation. |
| 3 · Composants | Pour chaque usage, choisir entre réemploi, adaptation de variante, composition et création. Partir du [référentiel Base UI / Nova](06-design-system.md). Documenter et justifier toute extension de primitive. | Fiche par composant avec variantes, contenus FR/EN, tokens, comportement responsive, clavier, mouvement et états applicables. |
| 4 · Intégration par parcours | Proposer successivement carte publique, accès et première publication, puis gestion quotidienne. Intégrer chaque composant avec son premier usage. | Pour chaque lot, faire valider les écrans, composants et critères avant développement. Vérifier rendu réel, lint et build du lot. |
| 5 · Recette intégrée | Parcourir les écrans modifiés en français et en anglais, en clair et sombre, avec contenu fictif. | Consigner les résultats et écarts. Soumettre le rendu au propriétaire avant décision distincte sur la reprise du pilote. |

## Parcours et résultats attendus

| Usage | Situations à couvrir | Critère observable |
|---|---|---|
| Lire et filtrer la carte | Catégories, détail, formule, informations pratiques, repli français, photo absente, plat épuisé visible ou masqué. Cumuler les deux filtres alimentaires, puis réinitialiser depuis zéro résultat. | Le prix reste lisible, un épuisé visible ne s’ouvre pas. Le filtre garde le focus et annonce le résultat. Les formules restent accessibles. Fermer un détail restitue le focus au plat. |
| Accéder à son espace | Inscription, confirmation, renvoi, connexion, récupération et lien expiré. | Chaque issue présente une action de suite ou de reprise dans la langue du parcours. |
| Publier sa première carte | Commencer ou reprendre un brouillon, saisir catégorie, plat et prix, prévisualiser FR/EN, publier et partager. | L’erreur identifie le champ à corriger. Un échec de publication préserve la carte publique. Si la copie échoue, le lien reste sélectionnable. |
| Gérer le service | Modifier prix ou disponibilité avec réponse immédiate, lente ou en échec. | L’effet sur la carte en ligne est explicite. Le succès suit l’enregistrement effectif et la saisie peut être reprise après erreur. |
| Modifier le contenu | Éditer informations pratiques, formules, photos et anglais manuel. Modifier le français après correction de l’anglais. | Le restaurateur distingue le brouillon du contenu en ligne. La photo devient publique après publication. L’anglais corrigé est conservé et signalé à revoir. |

## États et micro-animations

- Designer et frontend indiquent pour chaque contrôle les états applicables parmi repos, survol, focus visible, pression, sélection, désactivation, lecture seule et erreur. Pour une opération, couvrir aussi vide initial, zéro résultat, modification en cours, attente, double activation, succès, échec et nouvelle tentative.
- Pour chaque transition, préciser déclencheur, état initial et final, propriété animée, durée et courbe issues des tokens, interruption et variante avec mouvement réduit. Pour un filtre, la sélection et le décompte restent perceptibles sans animation. Pour un détail, spécifier aussi la fermeture rapide et le retour du focus.
- QA vérifie les parcours touchés au clavier, au tactile et au lecteur d’écran, les contrastes des deux thèmes, le reflow à 320 pixels CSS, le zoom à 200 %, les textes longs et la réduction des animations. Associer chaque anomalie à un écran, un état et une action reproductible. WCAG 2.2 AA reste la cible à vérifier.

## Base éditable et playground

Le point de départ est le design system déjà développé dans Bento. Dupliquer le [shadcncraft Free Starter Kit dans Figma](https://www.figma.com/community/file/1534076420225325960), référencé dans la [documentation shadcn/ui](https://ui.shadcn.com/docs/figma). Choisir Nova et rapprocher les variables du kit des tokens Bento pour les thèmes clair et sombre. Identifier les écarts avant de personnaliser la copie.

Le playground de l’application est accessible sur les routes `/fr/playground` et `/en/playground`. Chaque composant créé ou modifié pour le chantier doit y présenter une instance réelle, avec données fictives et états applicables. Le catalogue initial réunit la carte, les formulaires de gestion et le compte. Les actions de démonstration sont locales.
