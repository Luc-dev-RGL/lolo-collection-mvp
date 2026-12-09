import { NUMERO_AFFICHE, EMAIL_CONTACT, VILLE } from "../config.js";

const LIENS = [
  { nom: "Accueil", chemin: "#/" },
  { nom: "Catalogue", chemin: "#/catalogue" },
  { nom: "Personnalisation", chemin: "#/personnalisation" },
  { nom: "À propos", chemin: "#/a-propos" },
  { nom: "Contact", chemin: "#/contact" },
];

export default function PiedDePage() {
  return (
    <footer className="pied">
      <div className="pied-colonnes">
        <div className="pied-marque">
          <span className="marque-titre">LOLO</span>
          <span className="marque-sous-titre">COLLECTION</span>
          <p>
            LOLO COLLECTION est une marque ivoirienne qui raconte le crochet à
            travers des pièces minimales, raffinées et authentiques.
          </p>
        </div>
        <div>
          <h4>Liens rapides</h4>
          {LIENS.map((lien) => (
            <a key={lien.chemin} href={lien.chemin}>
              {lien.nom}
            </a>
          ))}
        </div>
        <div>
          <h4>Contact</h4>
          <p>{NUMERO_AFFICHE}</p>
          <p>{EMAIL_CONTACT}</p>
          <p>{VILLE}</p>
        </div>
      </div>
      <p className="pied-copie">
        © {new Date().getFullYear()} LOLO COLLECTION. Tous droits réservés.
      </p>
    </footer>
  );
}
