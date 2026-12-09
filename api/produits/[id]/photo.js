// GET  /api/produits/{id}/photo — afficher la photo d'une création (contrat §4).
// POST /api/produits/{id}/photo — envoyer ou remplacer la photo [ADMIN] (chantier 5).
//
// La photo est stockée dans la table « produits » elle-même (colonnes
// photo_base64 et photo_type) : aucun service externe, conformément à
// docs/GESTION_IMAGES.md. Une nouvelle photo remplace l'ancienne.

import {
  obtenirBase,
  repondreJson,
  repondreErreur,
  lireCorps,
  adminValide,
} from "../../_lib/base.js";

// Plafond du contrat (§4) : 10 Mo une fois la photo décodée. En pratique,
// le navigateur compresse la photo avant l'envoi (côté long 1000 px,
// moins de 2 Mo) : ce plafond est un garde-fou, pas la norme.
const TAILLE_MAX_OCTETS = 10 * 1024 * 1024;
const TYPES_ACCEPTES = ["image/jpeg", "image/png", "image/webp"];

function lireIdentifiant(req) {
  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id < 1) return null;
  return id;
}

// Accepte soit une adresse de données « data:image/jpeg;base64,.... »
// (ce que produit la compression dans le navigateur), soit un base64
// brut accompagné du champ « photo_type ». Renvoie { base64, type }
// ou { erreur } avec un message en français.
function lirePhoto(corps) {
  let brut = typeof corps.photo_base64 === "string" ? corps.photo_base64.trim() : "";
  if (brut === "") {
    return { erreur: "Aucune photo n'a été fournie (champ photo_base64 attendu)." };
  }
  if (brut.startsWith("data:")) {
    const virgule = brut.indexOf(",");
    if (virgule === -1) {
      return { erreur: "La photo envoyée est illisible (adresse de données incomplète)." };
    }
    const type = brut.slice(5, virgule);
    brut = brut.slice(virgule + 1);
    if (!TYPES_ACCEPTES.includes(type)) {
      return {
        erreur: "Format de photo non accepté. Formats acceptés : JPEG, PNG, WebP.",
      };
    }
    return { base64: brut, type };
  }
  const type = typeof corps.photo_type === "string" ? corps.photo_type.trim() : "";
  if (!TYPES_ACCEPTES.includes(type)) {
    return {
      erreur:
        "Pour un contenu base64 brut, le champ photo_type doit préciser le format : " +
        TYPES_ACCEPTES.join(", ") + ".",
    };
  }
  return { base64: brut, type };
}

export default async function handler(req, res) {
  const id = lireIdentifiant(req);
  if (id === null) {
    return repondreErreur(res, 400, "Identifiant de création invalide.");
  }

  const base = obtenirBase();

  try {
    // ----- Affichage (public) -----
    if (req.method === "GET") {
      const resultat = await base.query(
        "SELECT photo_base64, photo_type FROM produits WHERE id = $1",
        [id]
      );
      if (resultat.rows.length === 0) {
        return repondreErreur(res, 404, "Création introuvable");
      }
      const ligne = resultat.rows[0];
      if (!ligne.photo_base64) {
        return repondreErreur(res, 404, "Aucune photo pour cette création.");
      }
      res.statusCode = 200;
      res.setHeader("Content-Type", ligne.photo_type || "image/jpeg");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.end(Buffer.from(ligne.photo_base64, "base64"));
      return;
    }

    // ----- Envoi / remplacement (admin) -----
    if (req.method === "POST") {
      if (!adminValide(req)) {
        return repondreErreur(res, 401, "Mot de passe d'administration manquant ou faux.");
      }
      const corps = lireCorps(req);
      if (corps === null) {
        return repondreErreur(res, 400, "Corps de la demande illisible (JSON attendu).");
      }
      const photo = lirePhoto(corps);
      if (photo.erreur) {
        return repondreErreur(res, 400, photo.erreur);
      }

      const taille = Buffer.byteLength(photo.base64, "base64");
      if (taille > TAILLE_MAX_OCTETS) {
        return repondreErreur(
          res,
          400,
          "La photo est trop lourde (maximum 10 Mo après compression dans le navigateur)."
        );
      }

      const existe = await base.query("SELECT id FROM produits WHERE id = $1", [id]);
      if (existe.rows.length === 0) {
        return repondreErreur(res, 404, "Création introuvable");
      }

      await base.query(
        "UPDATE produits SET photo_base64 = $1, photo_type = $2, maj_le = NOW() WHERE id = $3",
        [photo.base64, photo.type, id]
      );
      // Une nouvelle photo remplace l'ancienne (contrat §4).
      return repondreJson(res, 201, { photo_presente: true });
    }

    return repondreErreur(res, 405, "Cette adresse accepte uniquement GET et POST.");
  } catch (erreur) {
    console.error("/api/produits/" + id + "/photo (" + req.method + ") : " + erreur.message);
    return repondreErreur(res, 500, "Erreur interne du serveur.");
  }
}
