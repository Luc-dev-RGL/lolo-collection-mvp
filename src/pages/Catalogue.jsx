// Page catalogue volontairement vide pour le chantier 1 :
// la grille de créations arrivera au chantier 4 (branchement sur l'API).
export default function Catalogue({ onRetourAccueil }) {
  return (
    <section className="page-catalogue">
      <h1>Catalogue</h1>
      <p className="vide">
        Aucune création pour le moment. Les créations de LOLO apparaîtront ici
        une fois le catalogue connecté à la base de données (chantier 4).
      </p>
      <button className="lien-retour" onClick={onRetourAccueil}>
        Retour à l'accueil
      </button>
    </section>
  )
}
