# CONTRAT D'API — LOLO COLLECTION

Ce document est **la convention écrite** entre le site (partie visible) et le serveur (partie qui répond). Tant que les deux équipes respectent ce contrat, elles peuvent travailler **en parallèle** sans attendre l'autre.

> **Modification du 9 décembre (proposée au chantier 4, validée par le porteur) :** les catégories deviennent les cinq catégories métier de la maquette : `sac`, `top`, `ensemble`, `bonnet`, `accessoire`. Aucune migration de base de données nécessaire (la colonne est un simple texte).

> **Modification du 9 décembre (proposée dans l'issue #5, à valider à la revue du chantier 5) :** ajout des réglages de la boutique — routes `GET /api/parametres` et `PUT /api/parametres` (§3) et table `parametres` (§5). Ces quatre réglages (numéro WhatsApp, numéro affiché, e-mail, ville) ne contiennent aucun secret et permettent à LOLO de configurer elle-même son numéro WhatsApp depuis l'administration.

## 1. Les conventions générales

- Toutes les adresses commencent par `/api/`.
- Les données voyagent au format **JSON** (un format de texte structuré, lisible par les machines : `{ "nom": "Sac rosa", "prix": 15000 }`).
- Les réponses utilisent les **codes HTTP** standards :
  - `200` — tout s'est bien passé ;
  - `201` — création réussie ;
  - `400` — la demande est mal formée ;
  - `401` — mot de passe d'administration manquant ou faux ;
  - `404` — la création demandée n'existe pas ;
  - `500` — erreur côté serveur.
- En cas d'erreur, le corps de la réponse est : `{ "erreur": "message en français compréhensible" }`.
- Les routes marquées **[ADMIN]** exigent l'en-tête `Authorization: Bearer <CLE_ADMIN>` (le même mot de passe que la variable d'environnement `CLE_ADMIN`).

## 2. Le modèle « Produit »

| Champ | Type | Description |
|---|---|---|
| `id` | nombre | Identifiant unique, attribué par la base de données. |
| `nom` | texte (≤ 100 car.) | Nom de la création, ex. « Sac Rosalia » |
| `description` | texte (≤ 2000 car.) | Description libre (couleur, matière, dimensions, entretien, délai...). |
| `categorie` | texte | Une valeur parmi : `sac`, `top`, `ensemble`, `bonnet`, `accessoire` |
| `prix` | nombre entier | Prix en francs CFA |
| `disponible` | booléen | `true` si la création est encore en vente |
| `photo_presente` | booléen | `true` si une photo est enregistrée pour cette création |
| `cree_le` | date-heure | Date de création (renseignée automatiquement) |
| `maj_le` | date-heure | Date de dernière modification (renseignée automatiquement) |

> La photo elle-même n'est jamais renvoyée dans le JSON : elle est servie séparément (voir §4) pour ne pas alourdir les listes.

## 3. Les routes du catalogue et de l'administration

### `GET /api/produits` — liste des créations

Paramètres de filtre facultatifs : `categorie` (une des catégories), `disponible` (`true`/`false`).

Réponse `200` :
```json
{
  "produits": [
    {
      "id": 1,
      "nom": "Sac Rosalia",
      "description": "Sac en crochet fait main, élégant et pratique.",
      "categorie": "sac",
      "prix": 15000,
      "disponible": true,
      "photo_presente": true,
      "cree_le": "2026-12-10T09:00:00Z",
      "maj_le": "2026-12-10T09:00:00Z"
    }
  ]
}
```

### `GET /api/produits/{id}` — détail d'une création

Réponse `200` : un objet produit (même structure que ci-dessus, hors liste).
Réponse `404` : `{ "erreur": "Création introuvable" }`

### `POST /api/produits` — ajouter une création **[ADMIN]**

Corps attendu (sans la photo, ajoutée ensuite) :
```json
{
  "nom": "Panier tressé",
  "description": "Panier de rangement au crochet, raphia naturel.",
  "categorie": "accessoire",
  "prix": 8000,
  "disponible": true
}
```
Réponse `201` : l'objet produit créé avec son `id`.

### `PUT /api/produits/{id}` — modifier une création **[ADMIN]**

Même corps que `POST` (champs partiels acceptés). Réponse `200` : l'objet mis à jour.

### `DELETE /api/produits/{id}` — retirer une création **[ADMIN]**

Réponse `200` : `{ "supprime": true }`. Supprime aussi la photo associée.

### `POST /api/admin/connexion` — vérifier le mot de passe **[ADMIN]**

Corps : `{ "cle": "mot-de-passe-saisi" }`. Réponse `200` : `{ "valide": true }`. Réponse `401` sinon. Sert à l'écran de connexion de l'espace d'administration.

### `GET /api/parametres` — réglages publics de la boutique *(ajout chantier 5)*

Renvoie uniquement les quatre réglages non secrets :
```json
{
  "parametres": {
    "numero_whatsapp": "2250701020304",
    "numero_affiche": "+225 07 01 02 03 04",
    "email_contact": "contact@lolocollection.ci",
    "ville": "Abidjan, Côte d'Ivoire"
  }
}
```
Une valeur vide signifie « pas encore configuré » : le site public retombe alors sur `src/config.js`.

### `PUT /api/parametres` — modifier les réglages **[ADMIN]** *(ajout chantier 5)*

Corps : champs partiels acceptés, ex. `{ "numero_whatsapp": "2250701020304" }`.
Réponse `200` : les réglages complets après enregistrement. Le site public les affiche immédiatement.

## 4. Les routes des photos (chantier 5)

### `POST /api/produits/{id}/photo` — envoyer une photo **[ADMIN]**

- La photo est choisie sur le disque local, compressée dans le navigateur (max 10 Mo), puis envoyée en JSON : `{ "photo_base64": "chaîne..." }`.
- Réponse `201` : `{ "photo_presente": true }`.
- Réponse `400` si le contenu n'est pas une image valide ou dépasse la taille autorisée.
- Une nouvelle photo **remplace** l'ancienne.

### `GET /api/produits/{id}/photo` — afficher une photo

- Répond avec l'image binaire (type `image/jpeg`, `image/png` ou `image/webp`) et des en-têtes de cache (`Cache-Control: public, max-age=86400`).
- Réponse `404` si aucune photo.

## 5. La base de données attendue

Table `produits` (PostgreSQL) :

```sql
CREATE TABLE produits (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(100)  NOT NULL,
  description   TEXT          NOT NULL DEFAULT '',
  categorie     VARCHAR(30)   NOT NULL DEFAULT 'autre',
  prix          INTEGER       NOT NULL CHECK (prix >= 0),
  disponible    BOOLEAN       NOT NULL DEFAULT TRUE,
  photo_base64  TEXT,
  photo_type    VARCHAR(30),
  cree_le       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  maj_le        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
```

Table `parametres` (PostgreSQL) *(ajout chantier 5)* :

```sql
CREATE TABLE parametres (
  cle     VARCHAR(50)  PRIMARY KEY,
  valeur  TEXT         NOT NULL DEFAULT '',
  maj_le  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```
Elle est semée avec les quatre clés vides : `numero_whatsapp`, `numero_affiche`, `email_contact`, `ville`. Tant qu'une valeur reste vide, le site public utilise `src/config.js`.

> La valeur par défaut `autre` de la colonne produits.categorie reste en place (aucune migration). Via l'API, la catégorie est toujours fournie explicitement — par défaut `accessoire`.

Toute modification du schéma ou des routes de ce contrat doit d'abord être proposée dans l'issue du chantier concernée et validée par le porteur du projet.
