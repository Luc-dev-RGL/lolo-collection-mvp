// Une création dans une grille (accueil ou catalogue).
// Le prix est affiché au format français : 15 000 FCFA.
export default function CarteProduit({ produit }) {
  return (
    <a className="carte-produit" href={"#/produit/" + produit.id}>
      <div className="carte-photo">
        {produit.photo_presente ? (
          <img
            src={"/api/produits/" + produit.id + "/photo"}
            alt={produit.nom}
            loading="lazy"
          />
        ) : (
          <div className="carte-photo-vide">LOLO</div>
        )}
      </div>
      <h3>{produit.nom}</h3>
      <p className="carte-prix">
        {produit.prix.toLocaleString("fr-FR")} FCFA
      </p>
    </a>
  );
}
