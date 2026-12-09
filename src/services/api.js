// La seule porte d'entrée vers le serveur (l'API construite au chantier 3).
// Toutes les pages passent par ce fichier : si une adresse change un jour,
// il n'y a qu'ici à corriger.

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
