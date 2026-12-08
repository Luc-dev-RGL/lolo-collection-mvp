// GET /api/produits — liste des créations (contrat §3).
// Filtres facultatifs : ?categorie=sac&disponible=true

import { obtenirBase, repondreJson, repondreErreur } from "../_lib/base.js";
import { COLONNES, CATEGORIES } from "../_lib/produits.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return repondreErreur(res, 405, "Cette adresse accepte uniquement la méthode GET.");
  }

  try {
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
    console.error("GET /api/produits : " + erreur.message);
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
