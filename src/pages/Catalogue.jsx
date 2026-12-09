import { useEffect, useState } from "react";
import { listerProduits } from "../services/api.js";
import CarteProduit from "../composants/CarteProduit.jsx";

// Les cinq catégories métier de la maquette (contrat §2).
const CATEGORIES = [
  { valeur: "", nom: "Tous" },
  { valeur: "sac", nom: "Sacs" },
  { valeur: "top", nom: "Tops" },
  { valeur: "ensemble", nom: "Ensembles" },
  { valeur: "bonnet", nom: "Bonnets" },
  { valeur: "accessoire", nom: "Accessoires" },
];

export default function Catalogue() {
  const [produits, setProduits] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [categorie, setCategorie] = useState("");
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    listerProduits()
      .then(setProduits)
      .catch(() => {
        setProduits([]);
        setErreur(true);
      });
  }, []);

  const visibles = (produits || []).filter(
    (p) =>
      (categorie === "" || p.categorie === categorie) &&
      (recherche.trim() === "" ||
        p.nom.toLowerCase().includes(recherche.trim().toLowerCase()))
  );

  return (
    <section className="page">
      <div className="page-en-tete">
        <div>
          <h1>Catalogue</h1>
          <p className="page-sous-titre">Découvrez toutes nos créations.</p>
        </div>
        <input
          className="recherche"
          type="search"
          placeholder="Rechercher une création…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      <div className="filtres">
        {CATEGORIES.map((c) => (
          <button
            key={c.valeur}
            className={"filtre" + (categorie === c.valeur ? " actif" : "")}
            onClick={() => setCategorie(c.valeur)}
          >
            {c.nom}
          </button>
        ))}
      </div>

      {produits === null ? (
        <p className="note">Chargement des créations…</p>
      ) : visibles.length === 0 ? (
        <p className="note">
          {erreur
            ? "Impossible de charger le catalogue. Réessayez dans un instant."
            : "Aucune création ne correspond. Revenez bientôt !"}
        </p>
      ) : (
        <div className="grille">
          {visibles.map((produit) => (
            <CarteProduit key={produit.id} produit={produit} />
          ))}
        </div>
      )}
    </section>
  );
}
