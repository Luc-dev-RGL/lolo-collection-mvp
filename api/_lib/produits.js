// Description des champs « produit », partagée par les routes du catalogue
// et de l'administration. Suit docs/CONTRAT_API.md §2 (le modèle) et §5 (la table).
// Catégories métier de la maquette (modification du contrat validée au chantier 4).

export const CATEGORIES = ["sac", "top", "ensemble", "bonnet", "accessoire"];

// Les colonnes renvoyées au visiteur. La photo elle-même n'est jamais
// renvoyée dans le JSON (contrat §2) : on indique seulement si elle existe.
export const COLONNES =
  "id, nom, description, categorie, prix, disponible, " +
  "(photo_base64 IS NOT NULL) AS photo_presente, cree_le, maj_le";

// Extrait et vérifie les champs d'un corps de demande.
// partiel = false (création) : tout est exigé, valeurs par défaut appliquées.
// partiel = true (modification) : seuls les champs présents sont pris.
// Renvoie { champs } ou { erreur } avec un message en français.
export function extraireChamps(corps, partiel) {
  const champs = {};

  // nom — obligatoire, 100 caractères maximum (contrat §2).
  if (!partiel || "nom" in corps) {
    const nom = typeof corps.nom === "string" ? corps.nom.trim() : "";
    if (nom === "") return { erreur: "Le nom est obligatoire." };
    if (nom.length > 100) {
      return { erreur: "Le nom ne doit pas dépasser 100 caractères." };
    }
    champs.nom = nom;
  }

  // description — facultative, 2000 caractères maximum.
  if ("description" in corps) {
    const description = typeof corps.description === "string" ? corps.description : "";
    if (description.length > 2000) {
      return { erreur: "La description ne doit pas dépasser 2000 caractères." };
    }
    champs.description = description;
  } else if (!partiel) {
    champs.description = "";
  }

  // categorie — facultative, une des cinq valeurs autorisées.
  if ("categorie" in corps) {
    if (!CATEGORIES.includes(corps.categorie)) {
      return {
        erreur:
          "Catégorie inconnue. Valeurs acceptées : " + CATEGORIES.join(", ") + ".",
      };
    }
    champs.categorie = corps.categorie;
  } else if (!partiel) {
    champs.categorie = "accessoire";
  }

  // prix — obligatoire, nombre entier positif (en francs CFA).
  if (!partiel || "prix" in corps) {
    const prix = Number(corps.prix);
    if (!Number.isInteger(prix) || prix < 0) {
      return { erreur: "Le prix doit être un nombre entier positif (en francs CFA)." };
    }
    champs.prix = prix;
  }

  // disponible — facultatif, vrai ou faux.
  if ("disponible" in corps) {
    if (typeof corps.disponible !== "boolean") {
      return { erreur: "Disponible doit valoir true ou false." };
    }
    champs.disponible = corps.disponible;
  } else if (!partiel) {
    champs.disponible = true;
  }

  return { champs };
}
