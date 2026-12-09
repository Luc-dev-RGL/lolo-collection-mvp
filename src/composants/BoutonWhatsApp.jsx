import { NUMERO_WHATSAPP } from "../config.js";

// Bouton « Commander sur WhatsApp » : ouvre une conversation pré-remplie.
// Voir docs/CONTRAT_API.md et la maquette (écran 03).
// « numero » : valeur réglée par LOLO dans l'administration (chantier 5) ;
// en son absence, on retombe sur la valeur provisoire de src/config.js.
export default function BoutonWhatsApp({ texte, message, classe, numero }) {
  const lien =
    "https://wa.me/" +
    (numero || NUMERO_WHATSAPP) +
    "?text=" +
    encodeURIComponent(message);
  return (
    <a
      className={"bouton-whatsapp " + (classe || "")}
      href={lien}
      target="_blank"
      rel="noreferrer"
    >
      {texte}
    </a>
  );
}
