# LOLO COLLECTION — Catalogue numérique des créations crochet (MVP)

Bienvenue dans le dépôt officiel du projet **LOLO COLLECTION**. Ce document présente le projet, la manière dont il est organisé et les premiers pas à suivre pour travailler dessus. Il est rédigé pour être compris par toute l'équipe, y compris les personnes qui découvrent le développement web.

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
| **WhatsApp Click to Chat** | Le bouton qui ouvre une conversation WhatsApp pré-remplie : « Bonjour, je souhaite commander cette création ». |

## 3. Organisation du travail

Le projet est réalisé **par une équipe, chacun sur sa branche** (voir `docs/CONTRIBUTING.md` pour les règles complètes). Le découpage en six **chantiers** est décrit dans le dossier de réalisation du projet et dans les issues GitHub :

| Chantier | Sujet | Branche |
|---|---|---|
| 1 | Préparation du projet et mise en ligne du squelette | `chantier-1-preparation` |
| 2 | Base de données | `chantier-2-base-de-donnees` |
| 3 | API serverless | `chantier-3-api` |
| 4 | Catalogue public | `chantier-4-catalogue` |
| 5 | Administration et photos locales | `chantier-5-administration` |
| 6 | Tests et mise en ligne | `chantier-6-mise-en-ligne` |

## 4. Démarrage sur son ordinateur

Prérequis : [Node.js](https://nodejs.org) (version 20 ou plus) installé.

```bash
# 1. Récupérer le projet
git clone https://github.com/Luc-dev-RGL/lolo-collection-mvp.git
cd lolo-collection-mvp

# 2. Installer les outils du projet
npm install

# 3. Créer son fichier de configuration local
cp .env.example .env      # puis ouvrir .env et remplir les valeurs

# 4. Lancer le site en mode essai
npm run dev
```

Le fichier `.env` contient les **variables d'environnement** : des valeurs secrètes ou propres à votre machine (comme l'adresse de la base de données) que le programme lit au démarrage. **Ce fichier ne doit jamais être envoyé sur GitHub** — il est ignoré par Git grâce au `.gitignore`.

## 5. Les documents de référence

| Document | Contenu |
|---|---|
| `docs/CONTRIBUTING.md` | Les règles du jeu pour travailler en équipe sur les branches. |
| `docs/CONTRAT_API.md` | La liste exacte des « questions » que le site peut poser au serveur et les réponses attendues. |
| `docs/GESTION_IMAGES.md` | Comment fonctionnent les photos choisies sur le disque local. |
| `docs/DEPLOIEMENT.md` | Pas à pas pour créer la base Neon et mettre le site en ligne sur Vercel. |

## 6. Contacts et responsabilité

- **Porteur du projet** : Luc-dev-RGL (décisions finales, validation des mises en ligne).
- **Équipe** : cinq contributeurs, dont plusieurs agents IA. Chaque chantier a un responsable désigné, indiqué dans l'issue correspondante.

## 7. La structure des dossiers

| Dossier | Ce qu'il contient |
|---|---|
| `src/pages/` | Les pages du site (accueil, catalogue). |
| `src/composants/` | Les morceaux d'interface réutilisés dans plusieurs pages. |
| `src/services/` | Les fonctions qui appellent le serveur (remplies au chantier 4). |
| `api/` | Les routes du serveur (construites au chantier 3 — voir `docs/CONTRAT_API.md`). |
| `scripts/` | Les petits scripts d'entretien, comme `npm run db:init`. |
| `docs/` | Les documents de référence de l'équipe. |