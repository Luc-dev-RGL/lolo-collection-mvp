// Réglages de la boutique (chantier 5), partagés par la lecture publique
// et la modification admin. Suit docs/CONTRAT_API.md §3 (routes
// /api/parametres) et §5 (table parametres).
//
// Ces quatre clés ne contiennent aucun secret : elles sont renvoyées
// telles quelles aux visiteurs. Une valeur vide signifie « pas encore
// configuré » — le site public retombe alors sur src/config.js.

export const CLES = ["numero_whatsapp", "numero_affiche", "email_contact", "ville"];

// Longueurs maximales par clé (messages d'erreur en français).
const LIMITES = {
  numero_whatsapp: 20,
  numero_affiche: 30,
  email_contact: 100,
  ville: 100,
};

// Extrait et vérifie les réglages d'un corps de demande (champs partiels
// acceptés). Renvoie { champs } ou { erreur } avec un message en français.
export function extraireReglages(corps) {
  const champs = {};

  // numero_whatsapp — chiffres uniquement, indicateur du pays inclus :
  // c'est ce numéro qui est utilisé dans les liens wa.me.
  if ("numero_whatsapp" in corps) {
    const numero = typeof corps.numero_whatsapp === "string" ? corps.numero_whatsapp.trim() : "";
    if (numero !== "" && !/^[0-9]{6,20}$/.test(numero)) {
      return {
        erreur:
          "Le numéro WhatsApp ne doit contenir que des chiffres (indicateur du pays inclus), de 6 à 20 chiffres — ex. 2250701020304.",
      };
    }
    champs.numero_whatsapp = numero;
  }

  // numero_affiche — texte libre court, affiché aux visiteurs.
  if ("numero_affiche" in corps) {
    const affiche = typeof corps.numero_affiche === "string" ? corps.numero_affiche.trim() : "";
    if (affiche.length > LIMITES.numero_affiche) {
      return { erreur: "Le numéro affiché ne doit pas dépasser 30 caractères." };
    }
    champs.numero_affiche = affiche;
  }

  // email_contact — doit contenir un « @ » si renseigné.
  if ("email_contact" in corps) {
    const email = typeof corps.email_contact === "string" ? corps.email_contact.trim() : "";
    if (email.length > LIMITES.email_contact) {
      return { erreur: "L'adresse e-mail ne doit pas dépasser 100 caractères." };
    }
    if (email !== "" && !email.includes("@")) {
      return { erreur: "L'adresse e-mail semble incorrecte (le signe @ manque)." };
    }
    champs.email_contact = email;
  }

  // ville — texte libre court.
  if ("ville" in corps) {
    const ville = typeof corps.ville === "string" ? corps.ville.trim() : "";
    if (ville.length > LIMITES.ville) {
      return { erreur: "La ville ne doit pas dépasser 100 caractères." };
    }
    champs.ville = ville;
  }

  return { champs };
}

// Lit les réglages en base et renvoie toujours les quatre clés
// (valeur vide si elles n'existent pas encore dans la table).
export async function lireReglages(base) {
  const { rows } = await base.query("SELECT cle, valeur FROM parametres");
  const reglages = {};
  for (const cle of CLES) reglages[cle] = "";
  for (const ligne of rows) {
    if (CLES.includes(ligne.cle)) reglages[ligne.cle] = ligne.valeur;
  }
  return reglages;
}
