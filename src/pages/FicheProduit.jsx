import { useEffect, useState } from "react";
import { obtenirProduit } from "../services/api.js";
import BoutonWhatsApp from "../composants/BoutonWhatsApp.jsx";

const GARANTIES = [
  "Fait main avec passion",
  "Paiement à la livraison en toute sécurité",
  "Livraison rapide partout",
];

export default function FicheProduit({ id, numeroWhatsApp }) {
  const [produit, setProduit] = useState(null);
  const [etat, setEtat] = useState("chargement");

  useEffect(() => {
    if (!Number.isInteger(id) || id < 1) {
      setEtat("introuvable");
      return;
    }
    obtenirProduit(id)
      .then((p) => {
        if (p) {
          setProduit(p);
          setEtat("ok");
        } else {
          setEtat("introuvable");
        }
      })
      .catch(() => setEtat("erreur"));
  }, [id]);

  if (etat === "chargement") {
    return (
      <section className="page centre">
        <p className="note">Chargement de la création…</p>
      </section>
    );
  }

  if (etat !== "ok") {
    return (
      <section className="page centre">
        <h1>Création introuvable</h1>
        <p className="note">
          {etat === "erreur"
            ? "Impossible de contacter le serveur. Réessayez dans un instant."
            : "Cette création n'existe pas ou a été retirée."}
        </p>
        <a className="bouton-principal" href="#/catalogue">
          Retour au catalogue
        </a>
      </section>
    );
  }

  return (
    <section className="page">
      <p className="fil-d-ariane">
        <a href="#/">Accueil</a> &gt; <a href="#/catalogue">Catalogue</a> &gt;{" "}
        {produit.nom}
      </p>
      <div className="fiche">
        <div className="fiche-photo">
          {produit.photo_presente ? (
            <img
              src={"/api/produits/" + produit.id + "/photo"}
              alt={produit.nom}
            />
          ) : (
            <div className="carte-photo-vide grand">LOLO</div>
          )}
        </div>
        <div className="fiche-infos">
          <h1>{produit.nom}</h1>
          <p className="fiche-prix">
            {produit.prix.toLocaleString("fr-FR")} FCFA
          </p>
          <p className="fiche-dispo">
            {produit.disponible
              ? "Disponible — commandez-la avant qu'elle ne parte !"
              : "Indisponible pour le moment."}
          </p>
          <BoutonWhatsApp
            texte="Commander sur WhatsApp"
            numero={numeroWhatsApp}
            message={
              "Bonjour, je souhaite commander la création « " +
              produit.nom +
              " » à " +
              produit.prix.toLocaleString("fr-FR") +
              " FCFA."
            }
          />
        </div>
      </div>
      <div className="garanties trois">
        {GARANTIES.map((g) => (
          <div key={g} className="garantie">
            <h3>{g}</h3>
          </div>
        ))}
      </div>
      <div className="fiche-description">
        <h2>Description</h2>
        <p>{produit.description || "Aucune description pour le moment."}</p>
      </div>
    </section>
  );
}
