import { NUMERO_WHATSAPP } from "../config.js";

// Bouton « Commander sur WhatsApp » : ouvre une conversation pré-remplie.
// Voir docs/CONTRAT_API.md et la maquette (écran 03).
export default function BoutonWhatsApp({ texte, message, classe }) {
  const lien =
    "https://wa.me/" +
    NUMERO_WHATSAPP +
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
