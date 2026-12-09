import BoutonWhatsApp from "../composants/BoutonWhatsApp.jsx";

const ETAPES = [
  {
    titre: "1. Partagez votre idée",
    texte: "Expliquez-moi votre projet, vos envies, vos inspirations.",
  },
  {
    titre: "2. Échange & devis",
    texte: "Nous discutons des détails, je vous propose un devis.",
  },
  {
    titre: "3. Réalisation",
    texte: "Je réalise votre pièce avec soin et passion.",
  },
  {
    titre: "4. Livraison",
    texte: "Vous recevez votre création à l'adresse souhaitée.",
  },
];

export default function Personnalisation() {
  return (
    <section className="page">
      <div className="page-en-tete colonne">
        <h1>Une création unique, pensée pour vous</h1>
        <p className="page-sous-titre">
          Vous avez une idée précise en tête ? Une couleur particulière, un
          modèle en mesure ou un style spécifique ? Je réalise pour vous des
          pièces personnalisées, rien que pour vous.
        </p>
      </div>

      <h2 className="sous-titre-centre">Comment ça marche ?</h2>
      <div className="etapes">
        {ETAPES.map((etape) => (
          <div key={etape.titre} className="etape">
            <h3>{etape.titre}</h3>
            <p>{etape.texte}</p>
          </div>
        ))}
      </div>

      <div className="bandeau-cta">
        <h2>Prête à créer votre pièce unique ?</h2>
        <p>
          Contactez-moi dès maintenant sur WhatsApp pour discuter de votre
          projet.
        </p>
        <BoutonWhatsApp
          texte="Me contacter sur WhatsApp"
          message="Bonjour, je souhaite faire réaliser une création personnalisée."
        />
      </div>
    </section>
  );
}
