# Mission initiale et gouvernance

Statut : mission consolidée avec les décisions du propriétaire. Date : 14 novembre 2026.

## Ambition

Transformer progressivement Bento en produit professionnel, maintenable, agréable à utiliser et potentiellement commercialisable. Examiner raison d'être, besoins, périmètre, UX/UI, architecture, connexions, sécurité, qualité, design system et modèle économique. La mission ne se réduit ni à un redesign ni à un refactoring.

Références : [Bento](https://github.com/idhem-me/Bento) et [shadcn/ui](https://github.com/shadcn-ui/ui). Le [cadrage](01-cadrage-produit.md) recentre la V1 sur la carte bilingue.

## Méthode et décisions de sortie

Double Diamond : comprendre et définir le problème, puis concevoir et préparer une solution testable. Product Discovery et Lean vérifient les besoins ; une exécution Agile future livre de petites tranches verticales. Ne pas enchaîner automatiquement les phases.

| Phase | Livrables attendus | Jalon de validation |
|---|---|---|
| DISCOVER | Inventaire fonctions, règles, données, stack, intégrations, UI, tests, déploiement ; concept, maturité, risques sourcés | Compréhension corrigée et investigations identifiées |
| DEFINE | Questions produit/UX/fonctionnel/technique/business/organisation ; vision, cible, JTBD, objectifs, MVP, exclusions | Problème, cible et périmètre validés |
| DESIGN | Cartographie, information, parcours, Epics et acceptation ; AS-IS/TO-BE, accès, migration, tests ; composants/tokens ; canvas business | Comportements et arbitrages approuvés |
| PRIORITIZE | MoSCoW, impact/effort, risques/dépendances ; RICE si données suffisantes ; horizons et critères de sortie | Initiatives retenues et ordre validé |
| DELIVERY | Tâches petites, tests, DoD, points de contrôle des migrations | Autorisation d'un lot précis puis validation du résultat |

Confronter les axes fonctionnel, technique, UX et business ; expliciter les désaccords. [Responsabilités des six agents](agents/README.md).

## Preuves et gouvernance

- Confirmé : observable dans une source citée. Identifier séparément les déclarations du propriétaire.
- Probable : déduction dont on explicite conditions et vérification.
- À confirmer : dépendance à une configuration, un test ou une réponse manquante.
- Processus : Constat → Hypothèse → Options → Recommandation → Décision → Exécution → Validation.
- Questions de discovery : lots de 5 à 8 lorsque plusieurs décisions sont liées ; pourquoi, décision dépendante, options, recommandation et limites. Explorer avant de demander un fait disponible dans le dépôt.
- [Journal](11-journal-decisions.md) : question, options, avantages/inconvénients, recommandation, décision, conséquences, statut. [ADR](adr/README.md) pour choix techniques structurants.

## Consignes impératives de départ

Pas de développement pendant la planification ; pas de modification applicative, dépendances ou configurations dans la préparation documentaire. Aucun commit, push ou déploiement sans autorisation. Aucune suppression sans analyse et validation. La présence de code ou de Stripe ne prouve pas une préparation production. Ne divulguer aucun secret. Ne pas ajouter technologie ou bibliothèque UI sans bénéfice démontré. Respecter shadcn et distinguer ses conventions des choix Bento.

Ne pas construire immédiatement un SaaS mature. Pas de microservices ni de nouvelle stack par défaut. Comparer amélioration progressive, refactorisation par modules et reconstruction ciblée, avec avantages, limites, risques et coût relatif. Pas de scores artificiels ou dates sans capacité connue. Simplicité, sécurité, qualité, expérience et valeur business guident les arbitrages.

## Restitutions et documentation

La restitution DISCOVER couvre concept, état des lieux, forces/faiblesses, cinq chantiers, questions, trajectoire provisoire et prochain jalon. Elle est consolidée dans l'audit, la discovery et la roadmap.

Les quinze documents initialement suggérés sont regroupés : résumé/vision/MVP dans le cadrage ; audit/cartographie dans l'audit ; architecture actuelle/cible dans l'architecture ; UX dans parcours et design system ; priorisation/roadmap ensemble. Business, backlog, risques, décisions et ADR restent distincts. Les sujets futurs restent explicitement ouverts : pas de résultats inventés.
