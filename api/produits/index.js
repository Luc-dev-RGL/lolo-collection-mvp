// GET  /api/produits — liste des créations (contrat §3).
// POST /api/produits — ajouter une création [ADMIN] (chantier 5).
// Filtres facultatifs : ?categorie=sac&disponible=true

import {
  obtenirBase,
  repondreJson,
  repondreErreur,
  lireCorps,
  adminValide,
} from "../_lib/base.js";
import { COLONNES, CATEGORIES, extraireChamps } from "../_lib/produits.js";

export default async function handler(req, res) {
  try {
    // ----- Ajout (admin) — route prévue au contrat §3, implémentée au chantier 5 -----
    if (req.method === "POST") {
      if (!adminValide(req)) {
        return repondreErreur(res, 401, "Mot de passe d'administration manquant ou faux.");
      }
      const corps = lireCorps(req);
      if (corps === null) {
        return repondreErreur(res, 400, "Corps de la demande illisible (JSON attendu).");
      }
      const extraction = extraireChamps(corps, false);
      if (extraction.erreur) {
        return repondreErreur(res, 400, extraction.erreur);
      }
      const champs = extraction.champs;
      const resultat = await obtenirBase().query(
        "INSERT INTO produits (nom, description, categorie, prix, disponible) " +
          "VALUES ($1, $2, $3, $4, $5) RETURNING " + COLONNES,
        [
          champs.nom,
          champs.description,
          champs.categorie,
          champs.prix,
          champs.disponible,
        ]
      );
      return repondreJson(res, 201, resultat.rows[0]);
    }

    if (req.method !== "GET") {
      return repondreErreur(res, 405, "Cette adresse accepte uniquement GET et POST.");
    }

    // ----- Liste (public) -----
    const { categorie, disponible } = req.query;
    const conditions = [];
    const valeurs = [];

    if (categorie !== undefined) {
      if (!CATEGORIES.includes(categorie)) {
        return repondreErreur(
          res,
          400,
          "Catégorie de filtre inconnue. Valeurs acceptées : " + CATEGORIES.join(", ") + "."
        );
      }
      valeurs.push(categorie);
      conditions.push("categorie = $" + valeurs.length);
    }

    if (disponible !== undefined) {
      if (disponible !== "true" && disponible !== "false") {
        return repondreErreur(res, 400, "Le filtre disponible doit valoir true ou false.");
      }
      valeurs.push(disponible === "true");
      conditions.push("disponible = $" + valeurs.length);
    }

    let sql = "SELECT " + COLONNES + " FROM produits";
    if (conditions.length > 0) sql += " WHERE " + conditions.join(" AND ");
    sql += " ORDER BY cree_le DESC";

    const resultat = await obtenirBase().query(sql, valeurs);
    return repondreJson(res, 200, { produits: resultat.rows });
  } catch (erreur) {
    console.error("/api/produits (" + req.method + ") : " + erreur.message);
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
