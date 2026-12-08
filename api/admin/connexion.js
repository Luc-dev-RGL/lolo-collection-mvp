// POST /api/admin/connexion — vérifier le mot de passe admin (contrat §3).
// Sert à l'écran de connexion de l'espace d'administration (chantier 5).

import { repondreJson, repondreErreur, lireCorps } from "../_lib/base.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return repondreErreur(res, 405, "Cette adresse accepte uniquement la méthode POST.");
  }

  try {
    const cleAdmin = process.env.CLE_ADMIN;
    if (!cleAdmin) {
      // Configuration serveur incomplète : tant que CLE_ADMIN n'est pas
      // ajoutée dans Vercel (prévu au chantier 5), on l'explique clairement.
      return repondreErreur(
        res,
        500,
        "Serveur non configuré : la variable CLE_ADMIN n'existe pas encore."
      );
    }

    const corps = lireCorps(req);
    if (corps === null) {
      return repondreErreur(res, 400, "Corps de la demande illisible (JSON attendu).");
    }

    if (corps.cle === cleAdmin) {
      return repondreJson(res, 200, { valide: true });
    }
    return repondreErreur(res, 401, "Mot de passe incorrect.");
  } catch (erreur) {
    console.error("POST /api/admin/connexion : " + erreur.message);
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
