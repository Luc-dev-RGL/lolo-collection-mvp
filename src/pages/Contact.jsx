import { NUMERO_AFFICHE, EMAIL_CONTACT, VILLE, NUMERO_WHATSAPP } from "../config.js";
import BoutonWhatsApp from "../composants/BoutonWhatsApp.jsx";

// Réglages enregistrés par LOLO dans l'administration (chantier 5) ;
// en leur absence, on retombe sur src/config.js.
export default function Contact({ reglages }) {
  const r = reglages || {
    numero_affiche: NUMERO_AFFICHE,
    email_contact: EMAIL_CONTACT,
    ville: VILLE,
    numero_whatsapp: NUMERO_WHATSAPP,
  };
  return (
    <section className="page centre">
      <h1>Contact</h1>
      <p className="page-sous-titre">
        Une question, une commande sur mesure ? Écrivez-nous, réponse rapide
        garantie sur WhatsApp.
      </p>
      <div className="contact-bloc">
        <p>{r.numero_affiche}</p>
        <p>{r.email_contact}</p>
        <p>{r.ville}</p>
      </div>
      <BoutonWhatsApp
        texte="Discuter sur WhatsApp"
        message="Bonjour, je souhaite des informations sur vos créations."
        numero={r.numero_whatsapp}
      />
    </section>
  );
}
