// Outils partagés par toutes les routes de l'API (chantier 3).
// Les fichiers et dossiers qui commencent par « _ » ne sont pas exposés
// comme routes par Vercel : ils servent uniquement de bibliothèque interne.

import pg from "pg";

// Réserve de connexions, créée une seule fois par instance.
// max: 1 → Neon gratuit limite le nombre de connexions simultanées :
// une seule connexion par instance de fonction évite tout refus.
let reserve = null;

export function obtenirBase() {
  if (!reserve) {
    reserve = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 1,
    });
  }
  return reserve;
}

// Réponse JSON conforme au contrat : un code HTTP et des données.
export function repondreJson(res, code, donnees) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(donnees));
}

// En cas d'erreur, le contrat impose la forme { "erreur": "message en français" }.
export function repondreErreur(res, code, message) {
  repondreJson(res, code, { erreur: message });
}

// Lit le corps de la demande, quel que soit le format fourni par la
// plateforme (objet déjà décodé, texte, ou rien). Renvoie un objet,
// ou null si le JSON est illisible.
export function lireCorps(req) {
  const brut = req.body;
  if (brut === undefined || brut === null || brut === "") return {};
  if (typeof brut === "object" && !Buffer.isBuffer(brut)) return brut;
  try {
    const texte = Buffer.isBuffer(brut) ? brut.toString("utf8") : String(brut);
    return texte.trim() === "" ? {} : JSON.parse(texte);
  } catch {
    return null;
  }
}

// Vérifie l'en-tête « Authorization: Bearer <CLE_ADMIN> » exigé par les
// routes [ADMIN] du contrat.
export function adminValide(req) {
  const cleAdmin = process.env.CLE_ADMIN;
  if (!cleAdmin) return false;
  const entete = req.headers.authorization || "";
  const cle = entete.startsWith("Bearer ") ? entete.slice(7).trim() : "";
  return cle === cleAdmin;
}
