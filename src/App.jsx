import { useEffect, useState } from "react";
import EnTete from "./composants/EnTete.jsx";
import PiedDePage from "./composants/PiedDePage.jsx";
import Accueil from "./pages/Accueil.jsx";
import Catalogue from "./pages/Catalogue.jsx";
import FicheProduit from "./pages/FicheProduit.jsx";
import Personnalisation from "./pages/Personnalisation.jsx";
import APropos from "./pages/APropos.jsx";
import Contact from "./pages/Contact.jsx";
import Administration from "./pages/Administration.jsx";

// Mini-routeur sans bibliothèque : l'adresse après le « # » décide de la
// page affichée (ex. #/catalogue, #/produit/3). Avantage : aucune
// configuration serveur, ça marche partout.
function lireRoute() {
  const morceaux = window.location.hash.replace(/^#\/?/, "").split("/");
  switch (morceaux[0]) {
    case "catalogue":
      return { page: "catalogue" };
    case "produit":
      return { page: "produit", id: Number(morceaux[1]) };
    case "personnalisation":
      return { page: "personnalisation" };
    case "a-propos":
      return { page: "a-propos" };
    case "contact":
      return { page: "contact" };
    case "administration":
      return { page: "administration" };
    default:
      return { page: "accueil" };
  }
}

export default function App() {
  const [route, setRoute] = useState(lireRoute());

  useEffect(() => {
    const suivre = () => setRoute(lireRoute());
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, []);

  return (
    <div className="app">
      <EnTete page={route.page} />
      <main>
        {route.page === "accueil" && <Accueil />}
        {route.page === "catalogue" && <Catalogue />}
        {route.page === "produit" && <FicheProduit id={route.id} />}
        {route.page === "personnalisation" && <Personnalisation />}
        {route.page === "a-propos" && <APropos />}
        {route.page === "contact" && <Contact />}
        {route.page === "administration" && <Administration />}
      </main>
      <PiedDePage />
    </div>
  );
}
