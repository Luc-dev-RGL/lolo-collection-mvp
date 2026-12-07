# MISE EN LIGNE — de zéro à un site en ligne

Ce guide décrit les étapes pour passer du code du projet à un **site accessible par Internet**, avec sa base de données. Il se lit comme une recette : suivre les étapes dans l'ordre.

## 1. Les comptes à préparer (gratuits)

| Service | Pour quoi faire | Adresse |
|---|---|---|
| GitHub | Ranger le code du projet | github.com |
| Neon | Héberger la base de données | neon.tech |
| Vercel | Mettre le site et l'API en ligne | vercel.com |

Se connecter à Vercel **avec le compte GitHub** (bouton « Continue with GitHub ») : les deux services se parlent ensuite tout seuls.

## 2. Étape A — créer la base de données sur Neon

1. Créer un compte sur neon.tech, puis un projet nommé `lolo-collection`.
2. Dans le tableau de bord, copier la **chaîne de connexion** (« connection string ») : elle commence par `postgres://`. C'est l'adresse secrète de la base.
3. La coller dans le fichier `.env` local (ligne `DATABASE_URL=...`) et dans les variables d'environnement de Vercel (étape C).

## 3. Étape B — créer les tables

Depuis la racine du projet (avec `DATABASE_URL` rempli dans `.env`) :

```bash
npm run db:init
```

Cette commande exécute le script SQL fourni par le chantier 2 (création de la table `produits`). Elle peut être relancée sans risque : elle ne crée que ce qui manque.

## 4. Étape C — connecter le projet à Vercel

1. Sur vercel.com : **Add New Project**, choisir le dépôt `lolo-collection-mvp`.
2. Vercel détecte Vite tout seul ; ne rien changer aux réglages de fabrication.
3. Dans **Settings → Environment Variables**, ajouter :
   - `DATABASE_URL` → la chaîne de connexion Neon ;
   - `CLE_ADMIN` → le mot de passe de l'espace d'administration.
4. Cliquer **Deploy**. Après une à deux minutes, Vercel affiche l'adresse du site (ex. `lolo-collection-mvp.vercel.app`).

## 5. Étape D — mettre à jour le site après chaque fusion

Dès qu'une Pull Request est fusionnée dans `main`, Vercel **reconstruit et publie le site automatiquement**. Il n'y a rien à faire. Avant la fusion, chaque PR a aussi son propre site d'essai temporaire (« preview ») : c'est là qu'on teste le travail du chantier.

Mise en ligne manuelle possible depuis l'ordinateur :

```bash
npx vercel --prod
```

## 6. Le test final avant d'annoncer le site (recette)

Vérifier, sur le site en ligne :

- [ ] la page d'accueil affiche les créations avec photos, noms et prix ;
- [ ] le filtre par catégorie fonctionne ;
- [ ] la fiche détail d'une création s'ouvre et affiche la photo ;
- [ ] le bouton WhatsApp ouvre une conversation pré-remplie avec le nom de la création ;
- [ ] l'espace d'administration demande le mot de passe et refuse un mauvais mot de passe ;
- [ ] une création ajoutée avec une photo depuis son disque apparaît bien sur le site public ;
- [ ] le site s'affiche correctement sur un téléphone.

## 7. Dépannage courant

| Symptôme | Cause probable | Solution |
|---|---|---|
| « Function invocation failed » sur les routes `/api` | `DATABASE_URL` absente ou fausse dans Vercel | Vérifier les variables d'environnement, puis redéployer. |
| Le catalogue est vide mais aucune erreur | La table `produits` n'existe pas | Relancer `npm run db:init`. |
| Erreur de connexion PostgreSQL avec Neon | La chaîne ne contient pas `?sslmode=require` | Compléter la chaîne de connexion. |
| Le site affiche une vieille version | La fusion n'a pas déclenché la reconstruction | Vérifier l'onglet « Deployments » sur Vercel. |
