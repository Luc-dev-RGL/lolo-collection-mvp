import { NUMERO_AFFICHE, EMAIL_CONTACT, VILLE } from "../config.js";
import BoutonWhatsApp from "../composants/BoutonWhatsApp.jsx";

export default function Contact() {
  return (
    <section className="page centre">
      <h1>Contact</h1>
      <p className="page-sous-titre">
        Une question, une commande sur mesure ? Écrivez-nous, réponse rapide
        garantie sur WhatsApp.
      </p>
      <div className="contact-bloc">
        <p>{NUMERO_AFFICHE}</p>
        <p>{EMAIL_CONTACT}</p>
        <p>{VILLE}</p>
      </div>
      <BoutonWhatsApp
        texte="Discuter sur WhatsApp"
        message="Bonjour, je souhaite des informations sur vos créations."
      />
    </section>
  );
}
