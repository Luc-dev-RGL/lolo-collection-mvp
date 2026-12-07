# GESTION DES PHOTOS — choix retenu : images depuis le disque local

## 1. La décision, en une phrase

**Les photos ne passent par aucun service d'hébergement d'images : chaque photo est choisie sur le disque de l'ordinateur depuis l'espace d'administration, puis enregistrée directement dans la base de données du site.**

## 2. Pourquoi ce choix

| Avantage | Explication |
|---|---|
| Simplicité | Un outil externe en moins à créer, à payer et à expliquer à l'équipe. |
| Autonomie | LOLO ajoute une photo comme elle joindrait une image à un message : elle choisit un fichier sur son ordinateur. |
| Tout au même endroit | Les informations et les photos vivent dans la même base de données Neon : une seule chose à sauvegarder. |
| Suffisant pour un MVP | Quelques dizaines de créations, des photos de moins de 2 Mo : la base de données tient cela sans difficulté. |

## 3. Le parcours complet d'une photo

1. **Choix sur le disque local** — dans le formulaire d'administration, LOLO clique sur « Choisir une photo » et sélectionne le fichier sur son ordinateur (JPG, PNG ou WebP).
2. **Compression automatique dans le navigateur** — avant l'envoi, le site réduit automatiquement la photo (côté plus long à 1000 pixels, qualité ajustée) pour qu'elle pèse au plus 2 Mo.
3. **Envoi à l'API** — la photo compressée est transformée en texte encodé (`base64`) et envoyée à `POST /api/produits/{id}/photo`.
4. **Enregistrement dans la base** — l'API vérifie l'image, puis l'écrit dans les colonnes `photo_base64` et `photo_type` de la table `produits` (Neon).
5. **Affichage dans le catalogue** — le site public appelle `GET /api/produits/{id}/photo`, qui renvoie l'image ; le navigateur la garde en mémoire cache pour la journée.

## 4. Les limites à respecter (et pourquoi)

| Limite | Valeur | Raison |
|---|---|---|
| Taille après compression | 2 Mo maximum | Vercel refuse les requêtes de plus de 4,5 Mo ; garder de la marge. |
| Formats acceptés | JPG, PNG, WebP | Formats fiables sur tous les navigateurs. |
| Dimensions après compression | 1000 pixels côté long | Suffisant pour un écran de téléphone ou d'ordinateur. |
| Photos par création | 1 (la principale) | Périmètre MVP ; plusieurs photos = amélioration future. |

## 5. Ce que l'équipe ne doit PAS faire

- Ne pas stocker d'images dans le dépôt Git (le dépôt est fait pour le code ; les images alourdiraient chaque téléchargement du projet).
- Ne pas coder une clé ou une URL de service d'hébergement d'images : le MVP n'en utilise aucun.
- Ne pas renvoyer les photos dans les réponses JSON des listes : toujours passer par la route photo dédiée, sinon la liste du catalogue devient lente.

## 6. Si le catalogue grandit (plus tard)

Si un jour le nombre de photos rend la base trop lourde, la solution suivante sera étudiée : passer les photos vers un stockage dédié (par exemple Vercel Blob) et ne garder dans la base que l'adresse de chaque photo. Cette évolution **ne change rien** au contrat d'API décrit dans `docs/CONTRAT_API.md` : les routes restent identiques, seul l'entreposage interne change.
