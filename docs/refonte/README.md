# Tableau de bord de la refonte

Le [plan UX/UI avant pilote](15-plan-ux-ui.md) détaille les tranches, les composants et les critères de recette. Le [suivi](../../SUIVI.md) porte le point de reprise.

**Reprise opérationnelle : [SUIVI.md](../../SUIVI.md).** Les statuts courants et la prochaine tâche y sont centralisés ; ce document sert d'index documentaire. Son avancement ci-dessous décrit l'initialisation, pas une seconde file de travail à maintenir.

Mise à jour : 14 novembre 2026. Branche récupérée : main. Commit : dde70cd96fb2c715d805be1c14f64172f2bfecb7, identique à l'audit initial. Le clonage était propre avant les modifications documentaires.

## Avancement

| Phase | État |
|---|---|
| DISCOVER | Audit statique initial disponible ; exécution et configuration réelle non vérifiées |
| DEFINE | Cadrage et arbitrages PREP-02B validés |
| DESIGN | Maquettes textuelles disponibles ; socle technique validé en PREP-04 |
| PRIORITIZE | Trajectoire qualitative provisoire |
| DELIVERY | Socle H1-DB local livré ; recette intégrée à exécuter et premier parcours proposé |

La reconstruction se fait dans `apps/bento/` avec reprise sélective. Les sources historiques restent disponibles comme référence. La décision D21 autorise le socle H1-DB local. Le suivi précise les autorisations qui restent à recueillir.

## Ordre de lecture

1. [Mission](00-mission-et-gouvernance.md) et [cadrage](01-cadrage-produit.md).
2. [Audit](02-audit-existant.md), [permissions et inventaire PREP-01](12-permissions-et-inventaire.md), [risques et validation](10-risques-et-validation.md).
3. [Journal](11-journal-decisions.md) et [discovery](03-discovery-et-hypotheses.md).
4. [Parcours UX](04-parcours-ux.md), [architecture](05-architecture-et-donnees.md), [design system](06-design-system.md).
5. [Traduction FR/EN](13-traduction-fr-en.md), [business](07-business-model.md), [roadmap](08-roadmap-et-priorisation.md), [backlog](09-backlog-execution.md), [pilote et mise en service](14-pilote-et-mise-en-service.md).

[Consignes communes](../../AGENTS.md) · [Profils des agents](agents/README.md) · [ADR](adr/README.md).

## Prochain jalon

La validation des parcours et des règles de publication, de traduction et de filtrage est consignée dans le [journal](11-journal-decisions.md#arbitrages-prep-02b). Le [suivi](../../SUIVI.md) donne le point de reprise et le backlog détaille les investigations préparatoires.

Le fournisseur de traduction, le socle, la référence UI et sa recette sont validés. Les styles V1 utilisent exclusivement les design tokens. La [recette Auth et API](../../apps/bento/README.md#recette-auth-et-api) et le [premier parcours H1-01](09-backlog-execution.md#h1-01-proposé--publier-un-premier-plat) sont prêts pour la suite. L'offre Hostinger et le devenir des routes historiques restent à confirmer.

## Sources de vérité

Le cadrage décrit ce qui est retenu ; le journal explique pourquoi et avec quel statut ; l'audit décrit ce que le code montre ; la roadmap propose l'ordre d'intervention. Un document de conception ne vaut pas validation.

[AUDIT historique](../../AUDIT.md) et [BACKLOG historique](../../BACKLOG.md) restent conservés. Les procédures techniques sont liées depuis le [README racine](../../README.md).

## Vérification de la préparation documentaire

Contrôle du 14 novembre 2026 : 23 nouveaux documents dans ce dossier, README racine et AGENTS.md actualisés ; 135 liens locaux vérifiés sans cible manquante ; UTF-8 et recherche de motifs de secrets sans anomalie détectée dans ces 25 documents. Ce contrôle limité n'est pas un audit complet de secrets du dépôt.

Le diff confirme 1 086 fichiers hérités retirés, uniquement dans .agents, .claude, .cursor, _bmad, CLAUDE.md et skills-lock.json. Aucun changement de code applicatif, dépendances, configurations, AUDIT.md, BACKLOG.md ou procédures historiques. git diff --check passe. Aucun test applicatif, installation, migration, commit, push ou déploiement effectué.
