// GET    /api/produits/{id} — détail d'une création (contrat §3)
// PUT    /api/produits/{id} — modifier une création [ADMIN]
// DELETE /api/produits/{id} — retirer une création [ADMIN]

import {
  obtenirBase,
  repondreJson,
  repondreErreur,
  lireCorps,
  adminValide,
} from "../_lib/base.js";
import { COLONNES, extraireChamps } from "../_lib/produits.js";

function lireIdentifiant(req) {
  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id < 1) return null;
  return id;
}

export default async function handler(req, res) {
  const id = lireIdentifiant(req);
  if (id === null) {
    return repondreErreur(res, 400, "Identifiant de création invalide.");
  }

  const base = obtenirBase();

  try {
    // ----- Détail (public) -----
    if (req.method === "GET") {
      const resultat = await base.query(
        "SELECT " + COLONNES + " FROM produits WHERE id = $1",
        [id]
      );
      if (resultat.rows.length === 0) {
        return repondreErreur(res, 404, "Création introuvable");
      }
      return repondreJson(res, 200, resultat.rows[0]);
    }

    // ----- Modification (admin) -----
    if (req.method === "PUT") {
      if (!adminValide(req)) {
        return repondreErreur(res, 401, "Mot de passe d'administration manquant ou faux.");
      }
      const corps = lireCorps(req);
      if (corps === null) {
        return repondreErreur(res, 400, "Corps de la demande illisible (JSON attendu).");
      }
      const extraction = extraireChamps(corps, true);
      if (extraction.erreur) return repondreErreur(res, 400, extraction.erreur);

      const noms = Object.keys(extraction.champs);
      if (noms.length === 0) {
        return repondreErreur(res, 400, "Aucun champ à modifier n'a été fourni.");
      }
      // Les noms de colonnes viennent uniquement de notre propre vérification
      // (nom, description, categorie, prix, disponible) — pas de risque d'injection.
      const morceaux = noms.map((nomChamp, rang) => nomChamp + " = $" + (rang + 1));
      const valeurs = noms.map((nomChamp) => extraction.champs[nomChamp]);
      const resultat = await base.query(
        "UPDATE produits SET " + morceaux.join(", ") +
          ", maj_le = NOW() WHERE id = $" + (noms.length + 1) +
          " RETURNING " + COLONNES,
        [...valeurs, id]
      );
      if (resultat.rows.length === 0) {
        return repondreErreur(res, 404, "Création introuvable");
      }
      return repondreJson(res, 200, resultat.rows[0]);
    }

    // ----- Suppression (admin) -----
    if (req.method === "DELETE") {
      if (!adminValide(req)) {
        return repondreErreur(res, 401, "Mot de passe d'administration manquant ou faux.");
      }
      // La photo est enregistrée dans la table elle-même :
      // supprimer la ligne supprime aussi la photo (contrat §3).
      const resultat = await base.query("DELETE FROM produits WHERE id = $1", [id]);
      if (resultat.rowCount === 0) {
        return repondreErreur(res, 404, "Création introuvable");
      }
      return repondreJson(res, 200, { supprime: true });
    }

    return repondreErreur(res, 405, "Méthode non autorisée sur cette adresse.");
  } catch (erreur) {
    console.error("/api/produits/" + id + " (" + req.method + ") : " + erreur.message);
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
