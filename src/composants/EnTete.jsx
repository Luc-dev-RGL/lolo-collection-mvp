const LIENS = [
  { nom: "Accueil", page: "accueil", chemin: "#/" },
  { nom: "Catalogue", page: "catalogue", chemin: "#/catalogue" },
  { nom: "Personnalisation", page: "personnalisation", chemin: "#/personnalisation" },
  { nom: "À propos", page: "a-propos", chemin: "#/a-propos" },
  { nom: "Contact", page: "contact", chemin: "#/contact" },
];

// Barre de navigation validée par le porteur (maquette, écran 01).
export default function EnTete({ page }) {
  return (
    <header className="entete">
      <a className="marque" href="#/">
        <span className="marque-titre">LOLO</span>
        <span className="marque-sous-titre">COLLECTION</span>
      </a>
      <nav className="navigation">
        {LIENS.map((lien) => (
          <a
            key={lien.page}
            className={"lien" + (page === lien.page ? " actif" : "")}
            href={lien.chemin}
          >
            {lien.nom}
          </a>
        ))}
      </nav>
      <a className="bouton-administration" href="#/administration">
        Administration
      </a>
    </header>
  );
}
