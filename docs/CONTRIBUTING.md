# GUIDE DE CONTRIBUTION — LOLO COLLECTION

Le projet est réalisé **en équipe** : chaque membre travaille sur **sa propre branche**, puis propose ses changements pour relecture. Ce document fixe les règles. Elles valent pour les personnes comme pour les agents IA.

## 1. Le vocabulaire de base

- **Dépôt** (repository) : le coffre-fort du projet, ici sur GitHub. Il garde tout l'historique du code.
- **Branche** : une copie de travail parallèle. Chaque chantier avance sur sa branche, sans risquer de casser la version principale.
- **`main`** : la branche principale. Elle contient toujours une version qui fonctionne. **Personne ne travaille directement dessus.**
- **Commit** : un enregistrement de modifications, avec un message qui explique ce qui a été fait.
- **Pull Request (PR)** : la demande « voici mon travail, relisez-le et acceptez-le » pour fusionner une branche dans `main`.
- **Issue** : une fiche de travail sur GitHub. Chaque chantier du projet a son issue, avec ses tâches et ses critères d'acceptation.

## 2. La règle d'or : un chantier, une branche

| Chantier | Nom de branche |
|---|---|
| 1 — Préparation du projet | `chantier-1-preparation` |
| 2 — Base de données | `chantier-2-base-de-donnees` |
| 3 — API serverless | `chantier-3-api` |
| 4 — Catalogue public | `chantier-4-catalogue` |
| 5 — Administration et photos | `chantier-5-administration` |
| 6 — Tests et mise en ligne | `chantier-6-mise-en-ligne` |

```bash
# Exemple : créer sa branche à partir de main
git checkout main
git pull origin main
git checkout -b chantier-3-api
```

Ne jamais créer une branche à partir d'une autre branche de chantier : toujours partir de `main` à jour.

## 3. Les messages de commit

Commencer par un mot-clé qui dit le type de changement :

- `feat:` nouvelle fonctionnalité — exemple : `feat: ajout du filtre par catégorie`
- `fix:` correction d'un bug — exemple : `fix: prix affiché deux fois sur la fiche`
- `docs:` documentation uniquement
- `refactor:` réorganisation du code sans changer le comportement
- `test:` ajout ou correction de tests

Écrire le message en français, court et précis. Un commit = un changement cohérent.

## 4. Le parcours d'une Pull Request

1. Finir le travail sur sa branche et vérifier que le site fonctionne (`npm run dev`).
2. Pousser la branche sur GitHub : `git push origin chantier-3-api`.
3. Ouvrir une **Pull Request** vers `main`, avec un titre clair et une description qui répond à :
   - ce qui a été fait ;
   - comment le tester ;
   - quelle(s) tâche(s) de l'issue cela ferme.
4. **Relecture obligatoire** : une autre personne de l'équipe relit le code et pose ses questions dans la PR.
5. Correction éventuelle, puis fusion (« squash and merge ») dans `main`.
6. La branche de chantier est supprimée après fusion.

## 5. La définition de « terminé »

Une tâche est terminée **uniquement si toutes ces conditions sont vraies** :

- [ ] le code fonctionne sur la machine du développeur ;
- [ ] le code respecte le contrat d'API (`docs/CONTRAT_API.md`) si des échanges avec le serveur sont concernés ;
- [ ] les valeurs secrètes ne sont écrites nulle part dans le code (elles vivent dans `.env`) ;
- [ ] la documentation concernée a été mise à jour ;
- [ ] une Pull Request relue par un pair a été fusionnée.

## 6. Les règles spécifiques aux agents IA

- Lire `README.md`, ce document et l'issue du chantier **avant** d'écrire la moindre ligne de code.
- Rester strictement dans le périmètre de son chantier ; ne pas « améliorer » le travail des autres branches.
- Ne jamais modifier `main`, jamais forcer un push (`git push --force` interdit).
- Ne jamais écrire une clé, un mot de passe ou une adresse de base de données réelle dans le code ou dans une PR.
- En cas d'incertitude sur un choix, l'écrire dans la PR plutôt que de décider seul.
- Si le contrat d'API doit évoluer, l'annoncer d'abord dans l'issue du chantier 3 et obtenir l'accord du porteur du projet.

## 7. En cas de problème

- Conflit Git (deux personnes ont modifié la même ligne) : mettre à jour sa branche avec `git pull origin main`, résoudre le conflit localement, repousser la PR.
- Site cassé après une fusion : prévenir immédiatement le porteur du projet ; ne pas tenter une correction rapide directement sur `main`.
