export default function Administration() {
  return (
    <section className="page centre">
      <h1>Espace d'administration</h1>
      <p className="page-sous-titre">
        Cet espace arrive au chantier 5 : LOLO pourra ajouter ses créations,
        enregistrer leurs photos depuis son ordinateur et gérer le catalogue,
        protégé par son mot de passe.
      </p>
      <p className="note">
        Le tableau de bord complet de la maquette (statistiques, demandes,
        messages) est planifié dans les chantiers suivants.
      </p>
      <a className="bouton-principal" href="#/catalogue">
        Retour au catalogue
      </a>
    </section>
  );
}
