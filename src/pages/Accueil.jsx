import { useEffect, useState } from "react";
import { listerProduits } from "../services/api.js";
import CarteProduit from "../composants/CarteProduit.jsx";
import BoutonWhatsApp from "../composants/BoutonWhatsApp.jsx";

const ATOUTS = [
  { titre: "Fait main avec passion", texte: "Chaque pièce est réalisée à la main, une par une." },
  { titre: "Matières de qualité", texte: "Des matériaux durables, soigneusement sélectionnés." },
  { titre: "Modèles reproductibles", texte: "Des modèles uniques ou personnalisables sur demande." },
];

const GARANTIES = [
  { titre: "À votre écoute", texte: "Une question, une envie ? Écrivez-nous sur WhatsApp." },
  { titre: "Paiement à la livraison", texte: "Payez en toute sécurité à la réception de votre commande." },
  { titre: "Livraison rapide", texte: "Partout en Côte d'Ivoire & International." },
];

export default function Accueil({ numeroWhatsApp }) {
  const [phares, setPhares] = useState(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    listerProduits({ disponible: true })
      .then((liste) => setPhares(liste.slice(0, 5)))
      .catch(() => {
        setPhares([]);
        setErreur(true);
      });
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-texte">
          <p className="hero-sur-titre">Fait main avec passion</p>
          <h1>
            L'art du crochet, <em>la beauté du fait main.</em>
          </h1>
          <p className="hero-texte-suite">
            Des modèles uniques, faits main avec passion, reproductibles et
            personnalisables selon vos envies.
          </p>
          <div className="hero-actions">
            <a className="bouton-principal" href="#/catalogue">
              Découvrir le catalogue
            </a>
            <BoutonWhatsApp
              texte="Me contacter"
              message="Bonjour, je souhaite des informations sur vos créations."
              classe="bouton-secondaire"
              numero={numeroWhatsApp}
            />
          </div>
        </div>
        <div className="hero-illustration">LOLO</div>
      </section>

      <section className="atouts">
        {ATOUTS.map((atout) => (
          <div key={atout.titre} className="atout">
            <h3>{atout.titre}</h3>
            <p>{atout.texte}</p>
          </div>
        ))}
      </section>

      <section className="section">
        <div className="titre-ligne">
          <h2>Nos créations phares</h2>
          <a className="lien-voir" href="#/catalogue">
            Voir tout le catalogue
          </a>
        </div>
        {phares === null ? (
          <p className="note">Chargement des créations…</p>
        ) : phares.length === 0 ? (
          <p className="note">
            {erreur
              ? "Impossible de charger le catalogue. Réessayez dans un instant."
              : "Les premières créations arrivent bientôt."}
          </p>
        ) : (
          <div className="grille">
            {phares.map((produit) => (
              <CarteProduit key={produit.id} produit={produit} />
            ))}
          </div>
        )}
      </section>

      <section className="garanties">
        {GARANTIES.map((g) => (
          <div key={g.titre} className="garantie">
            <h3>{g.titre}</h3>
            <p>{g.texte}</p>
          </div>
        ))}
      </section>
    </>
  );
}
