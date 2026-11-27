# Backlog de préparation et modèle d'exécution

Le [plan UX/UI avant pilote](15-plan-ux-ui.md) détaille les tranches, les composants et les critères de recette. Le [suivi](../../SUIVI.md) porte le point de reprise.

Périmètre et état d'autorisation des lots dans le [suivi](../../SUIVI.md). [Roadmap](08-roadmap-et-priorisation.md).

Les statuts et l'ordre courant sont uniquement dans [SUIVI.md](../../SUIVI.md). PREP-02 est séparée opérationnellement en PREP-02A (préparation des parcours) et PREP-02B (validation propriétaire). Les identifiants ci-dessous décrivent les ensembles de travail, pas un ordre d'exécution automatique.

## Tâches de préparation

| ID | Objectif / contexte | Modules ou preuves | Dépendances | Acceptation / vérification documentaire |
|---|---|---|---|---|
| PREP-01 | Confronter risques d'accès aux règles réelles et qualifier l'héritage | Supabase SQL/RLS/Storage, auth, inventaire des données, comptes et médias | Accès de lecture si disponible | Matrice public/propriétaire/autre propriétaire/admin ; preuves, limites et éléments éventuellement à reprendre |
| PREP-02 | Concevoir parcours autonome et consultation | Onboarding, catalogue, vitrine historiques comme références | Cadrage | Maquettes fonctionnelles avec vide/erreur/chargement ; étapes et critères approuvés |
| PREP-03 | Décider traduction et coût | Textes FR/EN, corrections, fournisseurs | Exemples de menus | Comparaison qualité/coût/données/échec ; règles de correction et ADR soumis |
| PREP-04 | Définir socle neuf et reprise | Modèles, utilitaires, composants historiques | PREP-01/02/03 | Matrice reprendre/adapter/réécrire/écarter avec raisons ; architecture, emplacement et stratégie d'initialisation d'une base vide proposés |
| PREP-05 | Fixer conformité UI | Référentiel shadcn, inventaire composants | PREP-02 | Référence identifiable, tokens et extensions centralisés, matrice accessibilité |
| PREP-06 | Préparer pilote et exploitation | [Procédure pilote et mise en service](14-pilote-et-mise-en-service.md) | Architecture validée | Scénarios, métriques, limites, bascule et retour arrière documentés |

Contraintes communes : lecture/analyse seulement sauf autorisation distincte ; aucun test destructif ou appel de traduction facturable sans périmètre autorisé. Pas de maquette avec DA par restaurant. Les preuves de permissions ne doivent contenir ni secret ni données sensibles. Aucun test applicatif réalisé pour préparer ces documents.

Definition of Done des investigations : livrable lié, sources et limites identifiées, options/recommandation séparées de décision, questions restantes visibles. Une proposition technique n'est pas acceptée avant validation propriétaire.

## Lot initial proposé pour GATE-DEV

**H1-DB local** — Créer le sous-projet autonome `apps/bento/` avec socle Next.js/TypeScript sous Node, son verrou de dépendances et l'outillage local Supabase. Poser les migrations versionnées de base pour identité, restaurant, catégorie, plat et première projection publique. Prévoir les politiques qui isolent les données par propriétaire et n'autorisent au public que la projection publiée. Préparer des données fictives séparées des migrations. Les autres modules entreront avec leurs parcours verticaux.

**Périmètre d'autorisation soumis** — Fichiers et dépendances du sous-projet, migrations et vérifications uniquement sur une base locale isolée, documentation de reproduction. Le provisionnement distant, les comptes fournisseurs, DNS, services payants et migrations de données historiques relèvent de lots distincts. Les fichiers et scripts applicatifs historiques restent des références.

**Recette de sortie** — Installation reproductible avec les versions retenues, lint et build du sous-projet, rejeu des migrations sur base vide, contrôle public et propriétaires A/B avec fixtures, vérification de la frontière de privilège et des refus attendus. Si un écran de base est nécessaire pour le build, ses styles utilisent les design tokens. Consigner les commandes et résultats. Médias, SMTP, traduction, ouverture et administration opérationnelle suivent des lots dédiés.

## H1-01 proposé — Publier un premier plat

**Périmètre à autoriser** — Dans `apps/bento/`, connecter un propriétaire local à Auth avec un compte de recette déjà créé. Permettre la création ou la reprise d'un brouillon, la saisie du nom du restaurant, d'une catégorie et d'un premier plat au prix valide, puis l'aperçu privé, la publication explicite et l'ouverture de la carte publique sans compte. Proposition pour le pilote : prix en EUR, affiché selon la locale et converti en centimes côté serveur sans flottants. Générer un slug stable à la création et gérer la collision. En cas de plusieurs restaurants, éviter de choisir un brouillon silencieusement. Voir [parcours](04-parcours-ux.md), [architecture](05-architecture-et-donnees.md) et [référentiel UI](06-design-system.md).

**Critères d'acceptation**

1. Deux propriétaires fictifs réellement authentifiés ouvrent uniquement leurs propres brouillons. Après rechargement ou reconnexion, le guide retrouve la dernière étape et les valeurs confirmées. Une erreur de prix ou de réseau laisse une indication et permet de reprendre.
2. Le propriétaire distingue enregistrer, prévisualiser et publier. La publication transmet la révision prévisualisée. Un décalage déclenche une relecture explicite. Après un résultat réseau incertain, relire l'état avant de relancer. Deux envois de la même révision convergent.
3. Le public voit la seule version active à une URL stable et ne peut ni lire l'aperçu ni publier. Un slug inconnu et un brouillon seul donnent le même état d'indisponibilité de la carte. Une panne de lecture s'affiche comme une erreur. La gestion et l'aperçu privés sont distincts du cache public.
4. Les contrôles et erreurs existent en FR/EN. Dans l'interface EN, un plat dont le texte reste en français est marqué comme tel et sa langue est indiquée. La revue couvre clavier, focus, annonces de sauvegarde et d'erreur, largeur de 320 px CSS, zoom texte à 200 % et modes clair/sombre. Tous les styles viennent des design tokens. [Recette UI](06-design-system.md#matrice-de-recette).
5. Lint et build passent. La recette SQL reste verte, la recette Auth et PostgREST passe sur la pile locale et le scénario A/B/visiteur est vérifié dans l'interface. Rapporter l'accès, le résultat observable et les chemins d'échec.

Inscription publique, récupération, SMTP, QR, gestion en service, tags, filtres, formules, médias et traduction automatique restent dans les lots suivants. Le mandat est local. La confirmation de la devise pilote et l'autorisation de modifier le sous-projet relèvent du propriétaire.

## H1-02 proposé — Mettre à jour la carte pendant le service

**Objectif** — Depuis sa carte, le restaurateur retrouve ses plats, corrige un prix ou marque un plat épuisé, puis vérifie le résultat public sans republier le brouillon.

**Périmètre à autoriser** — Dans `apps/bento/` et sur Supabase local, lister les plats existants par catégorie. Permettre au propriétaire de modifier le prix en EUR, de marquer un plat épuisé ou de le remettre disponible, et de choisir l'affichage des plats épuisés. Conserver l'aperçu, le lien public et la publication groupée des changements éditoriaux. L'ajout ou le déplacement libre de plats et catégories, les filtres, les formules et la traduction suivent leurs propres lots.

**Proposition à valider** — Un réglage par restaurant, commun à ses deux langues, applicable immédiatement aux plats épuisés. Valeur initiale proposée : **Afficher le plat sans ouvrir son détail**. L'autre choix est **Masquer le plat**. Initialiser les plats existants comme disponibles. Un réglage par plat offrirait plus de souplesse, avec davantage de décisions pendant le service et d'états à expliquer. Voir [D17 et D24](11-journal-decisions.md#décisions-produit-et-organisation) et le [parcours de service](04-parcours-ux.md#3-modifier-un-prix-ou-marquer-un-plat-épuisé).

**Point de départ confirmé** — La [migration initiale](../../apps/bento/supabase/migrations/20261116000000_initial_menu.sql) et la [recette intégrée](../../apps/bento/tests/supabase.test.mjs) à `0c852f2` couvrent déjà le prix courant lu depuis le plat référencé par la version publiée. La disponibilité et le réglage public restent à ajouter. Prévoir une migration additive, un accès limité au propriétaire et des transitions explicites qui envoient l'état souhaité. En cas d'écriture concurrente divergente, signaler le conflit et relire l'état courant.

**Critères d'acceptation**

1. Le propriétaire retrouve un plat par catégorie et distingue ceux déjà en ligne de ceux du brouillon. Le visiteur voit un prix valide et une disponibilité actualisés dès l'enregistrement confirmé. Un plat inédit reste privé jusqu'à la publication. Republier le contenu éditorial conserve les valeurs courantes.
2. Dans les deux langues, un plat disponible ouvre son détail sans mention de disponibilité. Un plat épuisé visible porte le libellé prévu et son détail reste inaccessible au clavier comme au toucher. Un plat masqué disparaît de la carte. Le retour à la disponibilité restaure son affichage et son ouverture. Si tous les plats sont masqués, la page et l'URL restent accessibles avec un état vide explicite.
3. Une valeur invalide, une panne ou un conflit laisse une explication et permet la reprise. Une réponse incertaine déclenche une relecture avant une nouvelle tentative. Vérifier qu'un autre propriétaire et un visiteur ne peuvent modifier ni le prix, ni la disponibilité, ni le réglage du restaurant.
4. Contrôler FR/EN, clavier, focus, annonces, contraste clair/sombre et téléphone. Utiliser uniquement les design tokens. Rejouer les migrations sur base vide et sur les données fictives H1-01, puis exécuter lint, build, recette SQL, recette Auth/PostgREST et parcours A/B/visiteur.

## H1-03 proposé — Composer et filtrer la carte

**Objectif** — Permettre au restaurateur de publier une carte de plusieurs plats et catégories. Le visiteur trouve les plats qui correspondent aux critères alimentaires déclarés.

**Périmètre à autoriser** — Dans `apps/bento/` et sur Supabase local, ajouter, modifier et archiver catégories et plats dans le brouillon. Ajouter les nouveaux éléments à la fin de leur liste. Permettre au propriétaire de cocher les tags **Végétarien** et **Végétalien** séparément. L'aperçu privé reprend la carte complète et mène à la publication groupée. Sur la carte publique, ajouter le sommaire par catégorie, les filtres et le décompte en FR/EN. Les déplacements, le réordonnancement manuel, les formules, les photos et la traduction automatique relèvent de tranches suivantes. Voir [parcours de consultation](04-parcours-ux.md#4-consulter-et-filtrer-les-plats-lire-les-formules) et [matrice de recette UI](06-design-system.md#matrice-de-recette).

**Point de départ confirmé** — À `ae44605`, le [socle SQL](../../apps/bento/supabase/migrations/20261116000000_initial_menu.sql) représente déjà plusieurs catégories et plats, avec un ordre et un archivage. Le [guide](../../apps/bento/src/app/%5Blocale%5D/manage/%5BrestaurantId%5D/page.tsx) édite le premier plat et le parcours H1-02 liste tous les plats existants pour le service. Prévoir une migration additive pour les tags, leur révision éditoriale et leur inclusion dans la projection publiée. Les plats et publications antérieurs commencent sans tag. Conserver les prix, les disponibilités courantes et les URL existantes.

**Critères d'acceptation**

1. Deux catégories avec plusieurs plats peuvent être préparées et prévisualisées par leur propriétaire. Les noms, descriptions, tags et archives restent privés jusqu'à publication. Archiver une catégorie la retire avec ses plats de la publication suivante. Un brouillon en dessous du minimum publiable affiche une indication et laisse la dernière version publique accessible. Une soumission concurrente inadéquate demande de relire le brouillon.
2. Le visiteur trouve les catégories avec le sommaire. Les deux filtres cochés exigent les deux tags. Les options proposées correspondent aux plats visibles avant filtrage. Les catégories sans résultat quittent le sommaire et la liste. Le décompte s'actualise, un état sans résultat offre une réinitialisation, et le changement de langue conserve les filtres et la section si elle est encore présente.
3. Un plat épuisé laissé visible peut correspondre aux filtres et conserve un détail désactivé. Un plat masqué sort du sommaire et du décompte. Les tags restent déclaratifs et indépendants. Un texte ou le choix d'un tag ne remplit jamais automatiquement l'autre.
4. Vérifier A/B/visiteur sur Supabase local, la migration avec les données H1-02, la reconstruction du schéma, la concurrence de publication et les régressions de prix/disponibilité. Faire passer lint et build, puis vérifier FR/EN, le clavier, les annonces du décompte sans perte de focus, les thèmes clair et sombre, 320 px CSS et le téléphone en utilisant uniquement les design tokens.

## H1-04 proposé — Présenter les formules de la carte

**Objectif** — Permettre au restaurateur de publier une formule dont le visiteur comprend le prix, la composition, les choix et les éventuels suppléments sur la carte publique. Voir [parcours de consultation](04-parcours-ux.md#4-consulter-et-filtrer-les-plats-lire-les-formules).

**Périmètre à autoriser** — Dans `apps/bento/` et sur Supabase local, ajouter, modifier et archiver une formule dans le brouillon. Proposer trois champs pour le nom, le prix en EUR et la composition en texte multiligne, où le restaurateur peut décrire les choix et les suppléments. Prévisualiser et publier les formules avec le reste du contenu éditorial. Leur prix suit la publication. La traduction automatique relève du lot de traduction.

**Point de départ confirmé** — La projection catégorie/plat existe à `ae44605`. La [migration catalogue H1-03](../../apps/bento/supabase/migrations/20261117000100_catalogue_filters.sql) dans les changements locaux sur `6857bdf` enrichit cette projection avec les tags déclarés. Prévoir une évolution additive qui traite les publications existantes comme des cartes sans formule. La [conception des données](05-architecture-et-donnees.md) prévoit la publication atomique et l'isolation entre restaurants.

**Critères d'acceptation**

1. Le propriétaire peut enregistrer et prévisualiser une formule avec un prix valide, par exemple « Formule midi », 19 €, « Entrée + plat, dessert au choix +3 € ». Une erreur conserve la saisie. Un conflit invite à relire le brouillon. Le minimum publiable de la carte reste le même.
2. Sur une carte déjà publiée, un ajout, un changement de composition ou de prix et un archivage prennent effet après republication. L'autre propriétaire et le visiteur ne peuvent ni consulter le brouillon ni le modifier. La publication conserve les prix et la disponibilité courants des plats existants.
3. Le sommaire mène à la section Formules si elle contient des éléments publiés. Une formule reste lisible avec les deux filtres actifs ou sans plat correspondant. Le décompte porte sur les plats et le texte **Filtres appliqués aux plats / Filters apply to dishes** précise leur portée. La rubrique est omise si elle est vide. Le passage FR/EN conserve l'ancre des formules et les filtres disponibles. Les textes de formule encore en français sont identifiés comme tels en EN.
4. Rejouer les migrations sur base vide et sur une carte fictive publiée avec H1-03. Vérifier A/B/visiteur sur Supabase local, puis lint, build et recette navigateur FR/EN. Contrôler au clavier et sur téléphone le sommaire, le prix et une composition longue à 320 px CSS, en clair et sombre, avec les design tokens. Voir [matrice de recette](06-design-system.md#matrice-de-recette).

## H1-05 proposé — Traduire et corriger la carte

**Objectif** — Permettre à un visiteur de lire la carte en anglais dès que les traductions correspondantes sont disponibles et au restaurateur de corriger ces textes. Le [parcours validé](04-parcours-ux.md#5-suivre-la-traduction-et-corriger-langlais) définit le repli sur le français et le traitement des corrections après changement de la source.

**Point de départ confirmé** — Dans les changements locaux H1-04 sur `6857bdf`, le [rendu de la carte](../../apps/bento/src/components/menu-content.tsx) présente les libellés d'interface dans la langue choisie et marque les textes éditoriaux français en EN. La [migration H1-04](../../apps/bento/supabase/migrations/20261120000000_set_menus.sql) ajoute les formules à la projection publiée.

**Périmètre à autoriser** — Dans `apps/bento/` sur Supabase local, versionner les noms des catégories, les noms et descriptions des plats et les noms et compositions des formules. Conserver le nom du restaurant tel que saisi. Prévoir le suivi et la correction EN dans la gestion, la traduction différée par un service simulé en local et le rendu public limité à la publication active. Les règles et plafonds sont ceux de l'[ADR 0002](adr/0002-traduction-fr-en.md). L'activation d'Azure, les appels au fournisseur et la vérification de l'endpoint Europe relèvent de la recette fournisseur reportée par D41. Le pilote utilise la saisie EN manuelle selon D42.

**Critères d'acceptation**

1. Une sauvegarde de texte FR crée au plus une tâche de traduction par champ et version source. Publier reste possible pendant le traitement ou en cas d'échec. En EN, une carte sans traduction utilisable affiche le français avec indication de langue. L'anglais automatique apparaît dès qu'il correspond à la source publique active. Une mise à jour de prix ou de disponibilité ne relance aucun traitement.
2. Le restaurateur suit la traduction et la corrige en voyant le français correspondant. Une correction de la source déjà en ligne est visible dès l'enregistrement. Une correction liée à un brouillon reste privée jusqu'à publication. Après publication d'un changement FR, l'anglais corrigé est conservé et indiqué comme à revoir, avec accès au français. Le restaurateur peut confirmer, modifier ou demander explicitement une traduction de remplacement.
3. En cas de traitement concurrent ou de résultat tardif, préserver la traduction la plus récente et la correction manuelle. Borner les relances et réserver le volume de caractères avant traitement. Vérifier en simulation les plafonds mensuels de 15 000 caractères par restaurant et 1,5 million au total, ainsi que l'alerte à 80 % du total. Montrer l'échec ou la limite atteinte dans l'éditeur et laisser la correction manuelle disponible. [Flux et reprise PREP-03](13-traduction-fr-en.md#flux-données-et-reprise)
4. Rejouer les migrations sur base vide et sur une carte H1-04 déjà publiée. Vérifier l'isolation A/B/visiteur, l'absence de fuite d'un texte en brouillon et la conservation des formules, des filtres et des mises à jour de service. Exécuter lint, build et les recettes SQL, Auth/PostgREST et navigateur FR/EN. Choisir les contrôles d'accessibilité selon les changements, notamment les langues de fragments et les annonces d'état. [Matrice de recette](06-design-system.md#matrice-de-recette)

## H1-06 proposé — Informations pratiques et partage

**Objectif** — Le restaurateur complète les informations utiles à la visite et récupère le lien à partager depuis l'aperçu. Le client les consulte sur la page de la carte, en FR ou EN. Le [parcours de publication](04-parcours-ux.md#2-prévisualiser-publier-et-partager) et le [cadrage V1](01-cadrage-produit.md#mvp-validé) maintiennent les informations pratiques facultatives.

**Périmètre à autoriser** — Développer et vérifier dans `apps/bento/` sur Supabase local. Ajouter un écran **Informations du restaurant / Restaurant information** pour l'adresse, le téléphone, un lien de site et les horaires hebdomadaires. Prévoir plusieurs créneaux par jour pour les services coupés et un passage de minuit explicite. Les horaires sont exprimés dans le fuseau du restaurant. Soumettre les fermetures exceptionnelles, les photos et le QR à des lots ou décisions distincts. Le site du restaurant et l'URL publique de la carte sont deux liens différents.

**Point de départ confirmé** — Le [socle de publication](../../apps/bento/supabase/migrations/20261120000000_set_menus.sql) et la [lecture EN](../../apps/bento/supabase/migrations/20261120000100_translations.sql), dans l'arbre local sur `6857bdf`, utilisent la révision publique active. L'[aperçu](../../apps/bento/src/app/%5Blocale%5D/manage/%5BrestaurantId%5D/preview/page.tsx) propose déjà un lien après publication. Étendre la projection par migration additive, conserver les anciennes publications sans infos et réutiliser le contrôle de révision dans la mutation propriétaire. Un échec de publication conserve la version publique précédente. Les horaires structurés et coordonnées restent hors du traitement de traduction.

**Critères d'acceptation**

1. Le restaurateur peut enregistrer, relire et retirer chaque information. Les horaires distinguent jour fermé, jour non renseigné et créneaux indiqués. Un service coupé ainsi qu'un créneau qui se termine le lendemain s'affichent sans ambiguïté. Détecter les chevauchements, y compris le lendemain, et conserver la saisie quand une valeur est invalide. L'adresse reste lisible et sélectionnable, le téléphone peut être appelé si sa valeur est valide et le lien de site accepte une URL HTTPS validée côté serveur.
2. Le propriétaire voit immédiatement ses modifications dans l'aperçu privé. Le visiteur voit les seules informations de la version publiée, y compris après retrait ou republication. Les coordonnées et les horaires structurés sont communs à FR et EN, avec jours, formats et libellés adaptés à la langue. Le sommaire pointe vers **Infos pratiques / Visitor information** si la section est renseignée. L'adresse et les horaires restent accessibles avec les filtres actifs même à zéro plat, et le changement de langue conserve l'ancre et les filtres.
3. Après une publication confirmée, l'aperçu présente l'URL publique absolue, sélectionnable et ouvrable, avec une action **Copier le lien / Copy link**. L'origine configurée `NEXT_PUBLIC_BASE_URL` et le slug publié déterminent le lien. Une republication conserve l'URL de chaque langue. Un refus du presse-papiers laisse l'URL sélectionnable et s'annonce sans retirer le focus. En l'absence d'une origine valide, garder l'ouverture de la carte et signaler l'indisponibilité de la copie du lien absolu.
4. Rejouer les migrations sur base vide et sur une carte H1-05 publiée. Vérifier la confidentialité du brouillon pour A/B/visiteur, le rejet d'une révision obsolète et la conservation des traductions, filtres, formules, prix et disponibilités après publication. Lint, build, recette SQL, Auth/PostgREST et navigateur FR/EN. Contrôler au clavier la saisie et la copie ainsi que les textes longs à 320 px CSS et les thèmes clair/sombre, selon la [matrice de recette](06-design-system.md#matrice-de-recette).

## H1-07 proposé — Photos du restaurant et des plats

**Objectif** — Le restaurateur ajoute des photos à sa carte et vérifie leur rendu dans l'aperçu avant publication. Le client peut consulter la carte et comprendre les plats avec ou sans photo. [Cadrage V1](01-cadrage-produit.md#mvp-validé) et [parcours de consultation](04-parcours-ux.md#4-consulter-et-filtrer-les-plats-lire-les-formules).

**Périmètre à autoriser** — Dans `apps/bento/` sur Supabase local, ajouter, remplacer et retirer une photo facultative du restaurant et une par plat. Réutiliser l'éditeur de plat, la gestion du restaurant et l'aperçu. Prévoir un bucket privé, des références par restaurant et une migration additive. Pour le pilote, proposer les fichiers JPEG, PNG et WebP de 5 Mio maximum et 20 mégapixels avant traitement, redimensionnés à 1 600 px sur le côté le plus long. Vérifier le contenu réel, réencoder sans métadonnées et stocker sous un identifiant généré. Galerie, logo, QR, photos de formules et reprise des médias historiques relèvent de décisions distinctes.

**Point de départ confirmé** — Dans les changements locaux sur `6857bdf`, le [catalogue](../../apps/bento/src/components/catalogue-form.tsx) gère l'édition des plats et la [projection H1-06](../../apps/bento/supabase/migrations/20261120000200_practical_info.sql) lit une version active. Les migrations V1 présentes ne définissent pas de bucket pour les photos. L'ancien upload obtient une URL publique, avec des garanties Storage déployées à confirmer. La V1 suit le modèle privé de l'[architecture](05-architecture-et-donnees.md#modèle-logique-et-invariants-à-valider) et vérifie séparément les droits sur les fichiers et sur leurs références. [Audit historique](12-permissions-et-inventaire.md#sources-et-écarts-pour-la-v1).

**Critères d'acceptation**

1. Le propriétaire peut sélectionner une photo, voir le résultat, la remplacer ou la retirer. Indiquer les formats et limites avant le dépôt. Vérifier le type réel, la taille et les dimensions avant traitement. Un fichier invalide, trop volumineux ou un échec de stockage déclenche un message FR/EN et laisse intactes la photo précédente et la révision publique. Une édition concurrente renvoie un conflit explicite et ne remplace pas la photo confirmée dans l'autre onglet.
2. L'aperçu propriétaire suit le brouillon. La carte publique sert uniquement les photos référencées par la publication active et visibles selon les règles de la carte. Un remplacement utilise une nouvelle référence. Jusqu'à la republication, la version publique garde la photo précédente. Après retrait ou remplacement publié, l'ancienne adresse publique cesse de servir le fichier. Vérifier ce comportement avec une lecture déjà effectuée avant le retrait, y compris si le rendu passe par une optimisation d'images. Le bucket privé et les aperçus restent inaccessibles à une session anonyme et à l'autre propriétaire.
3. La photo reste facultative pour le minimum publiable. En cas d'image absente ou indisponible, les noms, prix, descriptions et actions restent lisibles. Rendre décoratives les images redondantes. Permettre une alternative textuelle FR/EN si l'image apporte une information utile. Vérifier clavier, focus après erreur, disposition à 320 px et thème clair/sombre sur des cartes avec et sans images. Appliquer D29 pour les essais manuels. [Matrice de recette](06-design-system.md#matrice-de-recette).
4. Vérifier une base vide et la mise à niveau d'une carte H1-06 publiée. Sur Supabase local, couvrir la lecture directe depuis Storage et depuis la route d'image avec A, B et un visiteur, avant publication, après remplacement et après retrait. Rejouer les scénarios de catalogue, filtres, traductions et informations pratiques concernés. Consigner lint, build, recette navigateur et comportement après échec partiel. La suppression physique des objets existants passe par une décision distincte sur leur conservation.

## H1-08 proposé — Inscription et récupération de compte restaurateur

**Objectif** — Permettre au restaurateur de créer et confirmer son accès, puis de retrouver sa carte après oubli du mot de passe. Le [parcours de première publication](04-parcours-ux.md#1-créer-la-première-carte) garde la création du restaurant après l'accès au compte.

**Périmètre à autoriser** — Dans `apps/bento/` et sur Supabase local, ajouter l'inscription par adresse e-mail et mot de passe, la confirmation de l'adresse par lien, le renvoi d'une confirmation et la réinitialisation du mot de passe. Ajouter les écrans et les courriels FR/EN, et activer la confirmation dans la configuration de recette. Utiliser des adresses fictives et Mailpit pour tous les envois. L'ouverture des inscriptions pour le pilote, le choix de l'expéditeur et le SMTP réel restent à décider avant la mise en service. [Préparation du pilote](14-pilote-et-mise-en-service.md#répétition-avant-bascule).

**Point de départ confirmé** — Dans l'arbre local sur `6857bdf`, la [connexion](../../apps/bento/src/app/actions.ts) utilise Supabase Auth pour des comptes existants et reprend les chemins de gestion admis. La [configuration](../../apps/bento/supabase/config.toml) prévoit le service de courriel local sur le port 55324. La [recette actuelle](../../apps/bento/README.md#recette-auth-et-api) crée ses comptes fictifs sans confirmation. Adapter ses fixtures Auth à la confirmation activée et préserver les parcours des comptes déjà confirmés.

**Critères d'acceptation**

1. Un nouveau restaurateur saisit son adresse et son mot de passe, reçoit le message local et confirme l'adresse. Avant confirmation, l'écran indique comment consulter son e-mail ou redemander un lien. Après confirmation, le restaurateur peut se connecter et ouvrir le guide dans la langue choisie. La demande répétée et la saisie d'une adresse déjà inscrite produisent une réponse qui préserve la confidentialité du compte.
2. Le formulaire **Mot de passe oublié / Forgot password** affiche le même accusé pour une adresse existante ou inconnue. Un lien valide ouvre le choix d'un nouveau mot de passe, après vérification du contexte de récupération. Le nouveau mot de passe donne accès au brouillon existant et l'ancien ne permet plus de se connecter. Un lien expiré, invalide ou déjà utilisé explique comment redemander un lien. Un échec ou une limite d'envoi propose une reprise sans divulguer l'existence du compte.
3. Les retours d'e-mail utilisent une origine configurée et des chemins FR/EN autorisés. Le retour à l'écran de gestion réutilise la liste des chemins internes et les contrôles propriétaire, y compris après reconnexion. Les mots de passe, liens de confirmation et jetons sont absents des journaux et des preuves de recette. L'inscription et la récupération ne modifient ni les propriétaires des restaurants ni les publications.
4. Sur Auth et Mailpit locaux, couvrir inscription, double demande, renvoi, confirmation, mot de passe oublié et reprise avec deux comptes fictifs. Vérifier l'isolation du brouillon et les redirections en FR/EN, y compris après expiration ou réutilisation d'un lien. Rejouer les recettes Auth/PostgREST/Storage des lots précédents avec la confirmation active. Vérifier clavier, focus après erreur et remplissage automatique du mot de passe. Consigner lint, build et recette navigateur. [Matrice de recette](06-design-system.md#matrice-de-recette).

## H1-09 proposé — Vérifier la traduction avec Azure Translator

**Objectif** — Vérifier que le fournisseur retenu traduit une carte de restaurant de façon utilisable avant de le raccorder au pilote. H1-05 a validé la publication et la correction EN sur Supabase local avec un simulateur. Le [choix D18](adr/0002-traduction-fr-en.md) fixe Azure Translator F0 et les plafonds Bento.

**Périmètre à autoriser** — Préparer l'adaptateur serveur FR vers EN dans `apps/bento/`, puis le vérifier sur une pile locale isolée avec réponses simulées. Si une ressource F0 de recette existe et que son usage est autorisé, effectuer un essai réel limité au [corpus fictif PREP-03](13-traduction-fr-en.md#corpus-fictif-et-protocole-de-qualité). La création d'une ressource, une dépense, l'envoi de contenus de restaurateurs et l'activation sur le pilote relèvent de décisions distinctes.

**Point de départ confirmé** — Le [simulateur H1-05](../../apps/bento/scripts/translate-local.mjs), dans les changements locaux sur `6857bdf`, consomme les tâches versionnées. Le [contrat de traitement](../../apps/bento/supabase/migrations/20261120000100_translations.sql) contrôle les relances, les plafonds et la publication du résultat. Microsoft documente un point d'accès Europe pour la traduction de texte standard. L'éligibilité de la ressource de recette et son accès à ce point restent à vérifier. [Régions Microsoft](https://learn.microsoft.com/en-gb/azure/ai-services/translator/region-support) · [API Texte v3](https://learn.microsoft.com/en-us/azure/ai-services/translator/text-translation/reference/v3/translate).

**Critères d'acceptation**

1. Traiter uniquement les textes éditoriaux FR autorisés. Utiliser un point d'accès Europe et des paramètres serveur contrôlés. Interrompre le traitement si la configuration est invalide ou si la destination attendue fait défaut. Garder les secrets et textes de carte hors des journaux. Les prix, disponibilités, tags et coordonnées restent hors requête.
2. Vérifier que la traduction s'applique à la version publiée correspondante, que le français reste consultable pendant un échec et que les corrections manuelles survivent aux résultats tardifs. Simuler refus de configuration, panne temporaire, limite fournisseur et réponse invalide. Vérifier les plafonds D18, l'alerte et les relances bornées sans chercher à épuiser le quota Azure.
3. Si l'essai réel est autorisé, relever le niveau F0 et le point d'accès de la ressource, puis exécuter le corpus fictif dans une pile isolée. Consigner volume, latence, erreurs et classement des sorties selon PREP-03. Pour soumettre le fournisseur au pilote, le corpus doit passer sans erreur critique sur les mentions sensibles. L'éligibilité et la qualité restent à confirmer tant que cette recette n'a pas été exécutée.
4. Exécuter la recette locale de l'adaptateur, du traitement et du rendu FR/EN. Vérifier qu'une suspension de l'adaptateur laisse les cartes publiées et la correction manuelle utilisables. Consigner la configuration reproductible et les limites avant toute demande de mise en service.

## H1-REC proposé — Clarifier l'anglais manuel dans la gestion

**Objectif** — Le restaurateur doit comprendre qu'il peut saisir l'anglais dès maintenant et que la carte EN affiche le français pour un champ non traduit. La recette avec le traitement arrêté a affiché « En cours » pour un champ vide.

**Périmètre à autoriser** — Adapter en local l'écran **Traductions** et son action serveur au mode manuel du pilote (D42). Rendre le mode explicite en FR et EN et désactiver la demande automatique dans ce mode. Conserver la saisie et la confirmation EN, le statut « À revoir », le repli FR et la capacité de rebasculer vers la traduction automatique pour une recette ultérieure. La mise en service relève de H1-DOM.

**Acceptation** — Vérifier l'état d'un champ non traduit, l'enregistrement au clavier, les corrections en ligne et en brouillon, les libellés FR/EN et le refus côté serveur d'une demande automatique en mode manuel. Rejouer le scénario simulé en mode automatique. Contrôler la gestion et la carte en clair et sombre, à 320 px, puis poursuivre la recette intégrée sur téléphone réel et avec un lecteur d'écran. [Matrice de recette](06-design-system.md#matrice-de-recette)

## H1-HOST proposé — Préparer les comptes et les photos pour la recette hébergée

**Objectif** — Préparer l'inscription, la récupération du compte et les photos à fonctionner sur une URL HTTPS et un projet Supabase de recette dédiés.

**Point de départ confirmé** — Dans l'arbre sur `6857bdf`, les [retours Auth](../../apps/bento/src/lib/account.ts) et le [client Storage](../../apps/bento/src/lib/photo-storage.ts) exigent la pile locale. Les parcours ont été vérifiés en local lors de H1-REC.

**Périmètre à autoriser** — Adapter l'application et documenter la configuration serveur. Préserver la recette Supabase/Mailpit locale. Prévoir une origine HTTPS explicite pour les retours de compte et une cible Supabase de recette explicite pour Auth et Storage. Garder les clés privilégiées côté serveur. La création des ressources, l'envoi d'e-mails réels et toute opération de déploiement demandent des autorisations distinctes.

**Acceptation** — Vérifier localement le rejet d'une origine ou d'une configuration inattendue, les chemins de confirmation et de récupération FR/EN et les parcours existants sur Mailpit. Vérifier que les photos restent privées avant publication, que l'accès est cloisonné entre restaurateurs et que les anciennes URL cessent de fonctionner après retrait. Pour la répétition hébergée, rejouer les parcours sur la cible dédiée avec des comptes et médias fictifs et un destinataire de recette autorisé. [Répétition avant bascule](14-pilote-et-mise-en-service.md#répétition-avant-bascule)

## Modèle pour chaque futur ticket de développement

- **Identifiant / Epic / priorité / effort relatif**
- **Objectif et valeur utilisateur**
- **Contexte fonctionnel et scénario**
- **Périmètre inclus / exclu**
- **Modules concernés et références historiques éventuelles**
- **Décisions approuvées / ADR liés**
- **Contraintes techniques, données, permissions et coût**
- **Exigences shadcn, FR/EN, responsive et accessibilité**
- **Dépendances**
- **Critères d'acceptation observables** (étant donné / quand / alors)
- **Tests attendus** : comportement, erreurs, accès, régression pertinente
- **Déploiement/migration/retour arrière si concernés**
- **Definition of Done** : critères et tests passés, contrôles UX réalisés, documentation actualisée, limites signalées
- **Statut et preuve de validation**

## Découpage futur proposé

Tranches verticales : publier un premier plat ; mettre à jour prix/épuisé ; consulter et filtrer ; comprendre une formule ; traduire et corriger ; partager. Ne pas reconstruire tout le frontend puis tout le backend. Chaque tranche inclut données, accès, UI et validation nécessaires.

Avant migration sensible : état initial, sauvegarde/restauration testée, répétition sur environnement isolé, critères d'arrêt et approbation. Absence de données à reprendre ne dispense pas de protéger les ressources existantes.

Le backlog historique reste dans [BACKLOG.md](../../BACKLOG.md), hors périmètre d'exécution automatique.
