// GET /api/parametres — réglages publics de la boutique (contrat §3).
// PUT /api/parametres — modifier les réglages [ADMIN].
//
// Ces quatre réglages ne contiennent aucun secret : LOLO les modifie
// elle-même depuis l'administration (onglet Paramètres), le site public
// les affiche immédiatement. Valeur vide = pas encore configuré :
// les pages publiques retombent alors sur src/config.js.

import {
  obtenirBase,
  repondreJson,
  repondreErreur,
  lireCorps,
  adminValide,
} from "../_lib/base.js";
import { extraireReglages, lireReglages } from "../_lib/parametres.js";

export default async function handler(req, res) {
  const base = obtenirBase();

  try {
    // ----- Lecture publique -----
    if (req.method === "GET") {
      const reglages = await lireReglages(base);
      return repondreJson(res, 200, { parametres: reglages });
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
      const extraction = extraireReglages(corps);
      if (extraction.erreur) {
        return repondreErreur(res, 400, extraction.erreur);
      }
      const noms = Object.keys(extraction.champs);
      if (noms.length === 0) {
        return repondreErreur(res, 400, "Aucun réglage à modifier n'a été fourni.");
      }
      for (const cle of noms) {
        await base.query(
          "INSERT INTO parametres (cle, valeur) VALUES ($1, $2) " +
            "ON CONFLICT (cle) DO UPDATE SET valeur = $2, maj_le = NOW()",
          [cle, extraction.champs[cle]]
        );
      }
      const reglages = await lireReglages(base);
      return repondreJson(res, 200, { parametres: reglages });
    }

    return repondreErreur(res, 405, "Cette adresse accepte uniquement GET et PUT.");
  } catch (erreur) {
    console.error("/api/parametres (" + req.method + ") : " + erreur.message);
    // Cas fréquent juste après la fusion : la table « parametres »
    // n'existe pas encore tant que « npm run db:init » n'a pas été relancé.
    if (erreur.message.includes("parametres")) {
      return repondreErreur(
        res,
        500,
        "La table « parametres » n'existe pas encore : relancez « npm run db:init »."
      );
    }
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
