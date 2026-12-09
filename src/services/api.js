// La seule porte d'entrée vers le serveur (API des chantiers 3 et 5).
// Toutes les pages passent par ce fichier : si une adresse change un jour,
// il n'y a qu'ici à corriger.

// ----- Mot de passe d'administration (session) -----
// Le mot de passe saisi à l'écran de connexion est gardé dans la session
// du navigateur (sessionStorage : effacé à la fermeture de l'onglet) et
// renvoyé à chaque action d'administration via l'en-tête
// « Authorization: Bearer ». Il ne se trouve jamais dans le code du site.
const CLE_SESSION = "lolo_cle_admin";

export function definirCle(cle) {
  sessionStorage.setItem(CLE_SESSION, cle);
}

export function obtenirCle() {
  return sessionStorage.getItem(CLE_SESSION);
}

export function effacerCle() {
  sessionStorage.removeItem(CLE_SESSION);
}

// ----- Lecture publique -----
async function appeler(chemin) {
  const reponse = await fetch(chemin);
  if (!reponse.ok) {
    throw new Error("Le serveur a répondu avec le code " + reponse.status);
  }
  return reponse.json();
}

// Liste des créations. filtres = { categorie, disponible } — facultatifs.
export async function listerProduits(filtres = {}) {
  const params = new URLSearchParams();
  if (filtres.categorie) params.set("categorie", filtres.categorie);
  if (filtres.disponible !== undefined) {
    params.set("disponible", String(filtres.disponible));
  }
  const suffixe = params.toString() === "" ? "" : "?" + params.toString();
  const donnees = await appeler("/api/produits" + suffixe);
  return donnees.produits;
}

// Détail d'une création. Renvoie l'objet produit, ou null si introuvable.
export async function obtenirProduit(id) {
  try {
    return await appeler("/api/produits/" + id);
  } catch (erreur) {
    if (erreur.message.endsWith("404")) return null;
    throw erreur;
  }
}

// ----- Paramètres de la boutique (contrat §3, chantier 5) -----
// Valeur vide = réglage pas encore configuré : les pages publiques
// retombent alors sur src/config.js.
export async function obtenirParametres() {
  const donnees = await appeler("/api/parametres");
  return donnees.parametres;
}

// ----- Appels d'administration -----
// Renvoie la réponse JSON, ou lève une erreur française portant la
// propriété « code » (code HTTP) pour que le tableau de bord réagisse
// (401 = session expirée ou mot de passe changé).
async function appelerAdmin(chemin, methode, corps) {
  const cle = obtenirCle();
  if (!cle) {
    const erreur = new Error("Session expirée : reconnectez-vous.");
    erreur.code = 401;
    throw erreur;
  }
  const reponse = await fetch(chemin, {
    method: methode,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + cle,
    },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const erreur = new Error(
      donnees.erreur || "Le serveur a répondu avec le code " + reponse.status
    );
    erreur.code = reponse.status;
    throw erreur;
  }
  return donnees;
}

// Écran de connexion : vérifie le mot de passe (contrat §3).
export async function connexionAdmin(cle) {
  const reponse = await fetch("/api/admin/connexion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cle }),
  });
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw new Error(
      donnees.erreur || "Connexion impossible. Réessayez dans un instant."
    );
  }
  return true;
}

export async function enregistrerParametres(reglages) {
  const donnees = await appelerAdmin("/api/parametres", "PUT", reglages);
  return donnees.parametres;
}

export async function creerProduit(champs) {
  return appelerAdmin("/api/produits", "POST", champs);
}

export async function modifierProduit(id, champs) {
  return appelerAdmin("/api/produits/" + id, "PUT", champs);
}

export async function supprimerProduit(id) {
  return appelerAdmin("/api/produits/" + id, "DELETE");
}

// Envoi de la photo (contrat §4) : une adresse de données
// « data:image/jpeg;base64,… » produite par la compression dans le navigateur.
export async function envoyerPhoto(id, photoBase64) {
  return appelerAdmin("/api/produits/" + id + "/photo", "POST", {
    photo_base64: photoBase64,
  });
}
