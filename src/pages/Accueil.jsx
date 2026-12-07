// Page d'accueil minimale : un titre et un texte d'attente,
// en attendant les créations réelles du chantier 4.
export default function Accueil({ onAllerCatalogue }) {
  return (
    <section className="page-accueil">
      <h1>LOLO COLLECTION</h1>
      <p>
        Créations faites main au crochet. Le catalogue est en préparation :
        il présentera bientôt chaque création avec sa photo, sa description
        et son prix, avec un bouton WhatsApp pour commander.
      </p>
      <button className="bouton" onClick={onAllerCatalogue}>
        Voir le catalogue
      </button>
    </section>
  )
}
