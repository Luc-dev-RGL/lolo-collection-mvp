# LOLO COLLECTION — Catalogue numérique des créations crochet (MVP)

Bienvenue dans le dépôt officiel du projet **LOLO COLLECTION**. Ce document présente le projet, la manière dont il est organisé et les premiers pas à suivre pour travailler dessus. Il est rédigé pour être compris par toute l'équipe, y compris les personnes qui découvrent le développement web.

> **Version actuelle du code : 0.7.0** — chantier 7 (design et identité visuelle : charte rosé & prune). Ce Readme est actualisé à chaque progression du projet.

## 1. Le projet en deux mots

LOLO COLLECTION vend des créations faites main au crochet. Aujourd'hui, les photos et les prix circulent par WhatsApp, de façon désordonnée. L'objectif de ce projet est de créer un **catalogue en ligne simple** : la cliente visite le site, découvre les créations avec une photo, une description et un prix, puis clique sur un bouton WhatsApp pour commander directement auprès de LOLO.

Le **MVP** (« Minimum Viable Product », c'est-à-dire la première version utile et utilisable du produit) se limite volontairement à l'essentiel :

- un **catalogue public** : liste des créations, page de détail, filtre par catégorie ;
- un **espace d'administration** : LOLO ajoute ou modifie une création et choisit sa photo **directement depuis son ordinateur** ;
- un **bouton WhatsApp** sur chaque création pour lancer la commande.

Ne font pas partie du MVP : le paiement en ligne, les comptes clients, les avis, la livraison automatisée, l'application mobile.

## 2. Comment le site est construit (les grands choix, expliqués)

| Outil | Son rôle, en clair |
|---|---|
| **React + Vite** | La technique qui fabrique les pages du site (ce que voit la visiteuse). |
| **Vercel** | Le service qui **met le site en ligne** sur Internet. À chaque mise à jour du code, le site se met à jour tout seul. |
| **Neon** | Le service qui héberge la **base de données** : l'endroit où sont rangées, de façon organisée, toutes les informations des créations (nom, prix, description...). |
| **PostgreSQL** | Le « langage d'organisation » de cette base de données. Neon l'utilise pour nous. |
| **API serverless** | Le « serveur de cuisine » : le catalogue et l'administration lui demandent les données, il va chercher dans la base et répond. Il vit chez Vercel, il n'y a rien à gérer. |
| **Photos locales** | Pas de service d'hébergement d'images. La photo est choisie **sur le disque de l'ordinateur**, compressée, puis enregistrée **dans la base de données**. Détail dans `docs/GESTION_IMAGES.md`. |
| **CLE_ADMIN** | La clé secrète qui sert de **mot de passe de l'administration**. À définir dans `.env` **et** chez Vercel (12 caractères minimum). |
| **WhatsApp Click to Chat** | Le bouton qui ouvre une conversation WhatsApp pré-remplie : « Bonjour, je souhaite commander cette création ». |

## 3. Organisation du travail et état d'avancement

Le projet est réalisé **par une équipe, chacun sur sa branche** (voir `docs/CONTRIBUTING.md` pour les règles complètes). Le découpage en sept **chantiers** est décrit dans le dossier de réalisation du projet et dans les issues GitHub. Ce tableau est actualisé à chaque progression :

| Chantier | Sujet | Branche | État |
|---|---|---|---|
| 1 | Préparation du projet et mise en ligne du squelette | `chantier-1-preparation` | **Terminé** |
| 2 | Base de données | `chantier-2-base-de-donnees` | **Terminé** |
| 3 | API serverless | `chantier-3-api` | **Terminé** |
| 4 | Catalogue public | `chantier-4-catalogue` | **Terminé** |
| 5 | Administration et photos locales | `chantier-5-administration` | **Terminé** |
| 6 | Tests, recette et mise en ligne officielle | `chantier-6-mise-en-ligne` | À venir (issue #6) |
| 7 | Design & identité visuelle — charte rosé & prune | `chantier-7-design` | **Terminé** |

## 4. Démarrage sur son ordinateur

Prérequis : [Node.js](https://nodejs.org) (version 20 ou plus) installé.

```bash
# 1. Récupérer le projet
git clone https://github.com/Luc-dev-RGL/lolo-collection-mvp.git
cd lolo-collection-mvp

# 2. Installer les outils du projet
npm install

# 3. Créer son fichier de configuration local
cp .env.example .env
# puis ouvrir .env et remplir :
#   - DATABASE_URL : l'adresse de la base Neon (avec sslmode=require)
#   - CLE_ADMIN    : le mot de passe de l'administration (12 caractères minimum)

# 4. Préparer la base de données (crée les tables produits et parametres)
npm run db:init

# 5. Lancer le site en mode essai
npm run dev
```

Le fichier `.env` contient les **variables d'environnement** : des valeurs secrètes ou propres à votre machine (comme l'adresse de la base de données) que le programme lit au démarrage. **Ce fichier ne doit jamais être envoyé sur GitHub** — il est ignoré par Git grâce au `.gitignore`.

Sur Vercel, les deux mêmes valeurs (`DATABASE_URL` et `CLE_ADMIN`) doivent être ajoutées dans **Settings → Environment Variables**, puis un **Redeploy** relancé.

## 5. L'espace d'administration et les Paramètres (chantier 5)

L'administration se trouve à l'adresse **`#/administration`** (par exemple `https://<site>.vercel.app/#/administration`). Elle est protégée par un mot de passe : la clé `CLE_ADMIN`, la même valeur que dans `.env` et chez Vercel.

Elle comporte deux onglets :

- **Créations** : ajouter une création, la modifier, la rendre disponible ou indisponible, la supprimer (avec confirmation), et lui associer une **photo**. La photo est choisie sur le disque, compressée automatiquement dans le navigateur pour rester légère (environ 2 Mo maximum), puis enregistrée dans la base de données. Le serveur refuse toute photo de plus de 10 Mo.
- **Paramètres** : LOLO règle elle-même ses coordonnées, sans toucher au code : **numéro WhatsApp**, **numéro affiché**, **e-mail de contact** et **ville**. Les pages publiques (boutons WhatsApp, page Contact, pied de page) utilisent immédiatement ces valeurs. Si une valeur est vide, le site retombe sur les valeurs provisoires du fichier `src/config.js`.

Aucune donnée secrète ne circule par les routes Paramètres : ce sont uniquement les coordonnées destinées à l'affichage public.

## 6. Le design du site (nouveau au chantier 7)

L'identité visuelle est définie entièrement dans `src/index.css` et se voit dès la page d'accueil :

- **Palette « rosé & prune »** : fond crème rosé, prune pour les titres, boutons et liens, rosé poudré pour les liserés et badges, prix en rosé foncé. Les contenus se posent sur des **cartes blanches** aux coins arrondis, avec des ombres douces.
- **Polices** : **Quicksand** (titres) et **Nunito Sans** (texte), chargées automatiquement par le CSS — rien à installer. Les petites mentions « fait main » (sur-titre de l'accueil, vignette LOLO) sont en écriture manuscrite (Caveat).
- **Bandeau d'accueil** : pastel rosé avec texte brun-prune et sur-titre manuscrit « Fait main en Côte d'Ivoire ».
- **Accessibilité** : contour de focus visible quand on navigue au clavier, et mise en page adaptée aux téléphones (moins de 760 px).
- **Textes revus** : la mention générique « Fait main avec passion » a été remplacée par des formulations plus concrètes (« 100 % fait main », « Fait main en Côte d'Ivoire »).

## 7. Les documents de référence

| Document | Contenu |
|---|---|
| `docs/CONTRIBUTING.md` | Les règles du jeu pour travailler en équipe sur les branches. |
| `docs/CONTRAT_API.md` | La liste exacte des « questions » que le site peut poser au serveur et les réponses attendues (produits, photos, paramètres). |
| `docs/GESTION_IMAGES.md` | Comment fonctionnent les photos choisies sur le disque local. |
| `docs/DEPLOIEMENT.md` | Pas à pas pour créer la base Neon et mettre le site en ligne sur Vercel. |

## 8. Contacts et responsabilité

- **Porteur du projet** : Luc-dev-RGL (décisions finales, validation des mises en ligne).
- **Équipe** : trois contributeurs. Chaque chantier a un responsable désigné, indiqué dans l'issue correspondante.

## 9. La structure des dossiers

| Dossier | Ce qu'il contient |
|---|---|
| `src/pages/` | Les pages du site : accueil, catalogue, fiche produit, personnalisation, à propos, contact et **administration** (`Administration.jsx`). |
| `src/composants/` | Les morceaux d'interface réutilisés dans plusieurs pages (bouton WhatsApp, pied de page...). |
| `src/index.css` | La **charte visuelle complète** du site (couleurs, polices, cartes, boutons) — chantier 7. |
| `src/services/` | Les fonctions qui appellent le serveur (`api.js`) : catalogue **et** identification de l'administratrice. |
| `api/` | Les routes du serveur : produits (`api/produits/`), **photos** (`api/produits/[id]/photo.js`) et **paramètres** (`api/parametres/`) — voir `docs/CONTRAT_API.md`. |
| `scripts/` | Les scripts d'entretien : `db-init.js`, lancé par `npm run db:init`, crée et prépare les tables `produits` et `parametres`. |
| `docs/` | Les documents de référence de l'équipe. |
