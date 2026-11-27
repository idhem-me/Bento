# ADR 0003 — Socle neuf et frontière de publication

- Date — 16 novembre 2026.
- Statut — Accepté par le propriétaire le 16 novembre 2026.
- Référence — O04 du [journal](../11-journal-decisions.md), [architecture et matrice PREP-04](../05-architecture-et-donnees.md).

## Contexte

D14 et D16 fixent la reconstruction sélective, la base neuve et le domaine `bento.mtmd.fr`. PREP-01 relève les écarts entre activité d'une boutique, confidentialité du brouillon et droit sur ses fichiers. PREP-02B valide la publication explicite et la mise à jour immédiate des prix et disponibilités. D18 fixe Azure Translator F0 pour le pilote. Un hébergement Hostinger existe selon le propriétaire ; son forfait et ses ressources restent à confirmer.

## Options et recommandation

1. **Stack** — Next.js App Router, TypeScript et Node standard, interface shadcn/ui, projet Supabase neuf pour Auth/PostgreSQL/Storage. Une SPA avec API et services d'identité/stockage séparés ajoute des frontières à exploiter. Un VPS avec Supabase auto-hébergé donne plus de contrôle et demande une charge de maintenance plus élevée.
2. **Implantation** — Répertoire autonome `apps/bento/` dans le dépôt actuel. Un dépôt distinct est envisageable si le build ou les secrets ne peuvent pas être isolés. Une branche de longue durée crée un coût de rapprochement des changements.
3. **Hébergement** — Priorité à Hostinger si le forfait existant supporte Node.js et les tâches planifiées avec le budget prévu. Vercel Pro est une alternative à chiffrer et à autoriser en cas d'incompatibilité. Les preuves et limites des offres figurent dans le comparatif.
4. **Publication** — Contenu de gestion privé et projection publique activée atomiquement. Prix et disponibilité courants restent liés aux plats, indépendamment des versions éditoriales. Les médias et traductions visibles sont limités aux références publiques. Les écritures directes sur une carte publique et la duplication complète des tables sont les alternatives étudiées.

## Décision

Le propriétaire valide le socle Next.js/Node et Supabase neuf, un sous-projet autonome, la priorité à Hostinger sous réserve de compatibilité et la publication par version active. Le sous-projet est créé lors du lot initial GATE-DEV sous le nom `bento-v1`, puis renommé `apps/bento/` sur accord du propriétaire en D47. Le forfait Hostinger, l'environnement SMTP, les sauvegardes et les modalités de recette restent à confirmer en PREP-06.

## Conséquences et preuve de reprise

- Déployer un build dont la racine, la base et les secrets sont propres à V1. Conserver les sources historiques comme référence et décider séparément du sort d'un éventuel déploiement ancien.
- Vérifier le rejeu complet depuis une base vide, le scénario de restauration de base et de fichiers, et le cloisonnement public/A/B/admin. Les tests de publication couvrent la relecture d'une version active, l'échec de transaction, la concurrence et la persistance des mises à jour de service.
- Commencer les parcours persistants après preuve H1-DB. Pour H1-DOM, valider les liens publics et Auth ainsi que le retour arrière avant toute bascule.
