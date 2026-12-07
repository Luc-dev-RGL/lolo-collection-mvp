import { useState } from 'react'
import EnTete from './composants/EnTete.jsx'
import Accueil from './pages/Accueil.jsx'
import Catalogue from './pages/Catalogue.jsx'

// Composant racine : gère quelle page est affichée.
// Pour le MVP, une navigation simple par état suffit ; le chantier 4
// remplira la page Catalogue avec les vraies créations venues de l'API.
export default function App() {
  const [page, setPage] = useState('accueil')

  return (
    <div className="app">
      <EnTete page={page} onNaviguer={setPage} />
      <main>
        {page === 'accueil' && <Accueil onAllerCatalogue={() => setPage('catalogue')} />}
        {page === 'catalogue' && <Catalogue onRetourAccueil={() => setPage('accueil')} />}
      </main>
    </div>
  )
}
