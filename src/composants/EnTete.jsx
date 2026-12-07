// Bandeau du haut du site : le nom de la marque et les liens de navigation.
export default function EnTete({ page, onNaviguer }) {
  return (
    <header className="entete">
      <span className="marque">LOLO COLLECTION</span>
      <nav>
        <button
          className={page === 'accueil' ? 'lien actif' : 'lien'}
          onClick={() => onNaviguer('accueil')}
        >
          Accueil
        </button>
        <button
          className={page === 'catalogue' ? 'lien actif' : 'lien'}
          onClick={() => onNaviguer('catalogue')}
        >
          Catalogue
        </button>
      </nav>
    </header>
  )
}
