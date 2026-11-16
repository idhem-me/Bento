# ADR 0002 — Traduction automatique FR/EN

- Date — 16 novembre 2026.
- Statut — Accepté par le propriétaire le 16 novembre 2026.
- Référence — O03 du [journal](../11-journal-decisions.md) et [comparatif PREP-03](../13-traduction-fr-en.md).

## Contexte et preuves

Bento V1 doit publier une carte FR/EN sans validation obligatoire de l'anglais et préserver les corrections manuelles. Le budget de départ est nul. Les offres comparées et les hypothèses de volume sont documentées dans PREP-03. La qualité des sorties fournisseur, la latence et la configuration du futur compte restent à vérifier.

## Options

- **Azure Translator F0** — Quota mensuel récurrent de texte standard et endpoint NMT Europe documenté. Il faut confirmer l'éligibilité du compte et mesurer la qualité. [Tarif](https://azure.microsoft.com/fr-fr/pricing/details/translator/), [régions](https://learn.microsoft.com/en-gb/azure/ai-services/translator/region-support).
- **Google Cloud Translation Advanced NMT** — Glossaire et endpoint UE, avec crédit récurrent plus faible et facturation active requise. [Tarifs](https://cloud.google.com/products/translate/pricing), [activation](https://docs.cloud.google.com/translate/docs/setup).
- **DeepL API Developer** — Option de comparaison avec contexte pour les libellés courts et quota total d'essai. Le budget Growth et les conditions du plan restent à examiner pour un usage récurrent. [Offres](https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-plans).

## Recommandation

Commencer le pilote avec Azure Translator F0, texte standard FR vers EN et endpoint Europe sous réserve de confirmation. Mettre un plafond mensuel Bento de 15 000 caractères par restaurant et 1,5 million au total, avec alerte à 80 % du total. Utiliser un seul fournisseur actif et garder les textes et états en base Bento pour permettre une transition ultérieure.

## Décision

Le propriétaire valide Azure Translator F0 pour le pilote et les plafonds mensuels de 15 000 caractères par restaurant et 1,5 million au total, avec une alerte à 80 %. L'endpoint Europe reste à confirmer avec le compte du pilote. La création de ressources et l'intégration relèvent du lot autorisé correspondant. Toute dépense ou montée en gamme requiert un arbitrage distinct.

## Conséquences et validation

- Stocker la version FR, la traduction liée, sa provenance et son état. Séparer la génération du rendu public et préserver chaque correction manuelle en cas d'échec ou de bascule.
- Vérifier avec le corpus fictif la fidélité des intitulés et des mentions sensibles. Tester aussi quota épuisé, relance, modification du français pendant une requête et correction avant un résultat tardif, dans un environnement isolé.
- En cas d'incident, suspendre les nouvelles requêtes. Garder les versions en ligne, l'accès en français et la correction manuelle. Réexaminer le fournisseur si la qualité ou la disponibilité est insuffisante ou si les plafonds gênent durablement le pilote.
