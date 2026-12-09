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
import { obtenirParametres } from "./services/api.js";
import { NUMERO_WHATSAPP, NUMERO_AFFICHE, EMAIL_CONTACT, VILLE } from "./config.js";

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
  // Réglages enregistrés par LOLO dans l'administration (chantier 5).
  // null tant qu'ils ne sont pas chargés : les pages utilisent alors les
  // valeurs provisoires de src/config.js.
  const [parametres, setParametres] = useState(null);

  useEffect(() => {
    const suivre = () => setRoute(lireRoute());
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, []);

  function chargerParametres() {
    obtenirParametres()
      .then(setParametres)
      .catch(() => setParametres(null)); // pas grave : secours sur config.js
  }

  useEffect(chargerParametres, []);

  // Valeur enregistrée par LOLO si elle existe, sinon valeur provisoire.
  const reglages = {
    numero_whatsapp:
      (parametres && parametres.numero_whatsapp) || NUMERO_WHATSAPP,
    numero_affiche: (parametres && parametres.numero_affiche) || NUMERO_AFFICHE,
    email_contact: (parametres && parametres.email_contact) || EMAIL_CONTACT,
    ville: (parametres && parametres.ville) || VILLE,
  };

  return (
    <div className="app">
      <EnTete page={route.page} />
      <main>
        {route.page === "accueil" && <Accueil numeroWhatsApp={reglages.numero_whatsapp} />}
        {route.page === "catalogue" && <Catalogue />}
        {route.page === "produit" && (
          <FicheProduit id={route.id} numeroWhatsApp={reglages.numero_whatsapp} />
        )}
        {route.page === "personnalisation" && <Personnalisation />}
        {route.page === "a-propos" && <APropos />}
        {route.page === "contact" && <Contact reglages={reglages} />}
        {route.page === "administration" && (
          <Administration reglages={reglages} surParametresChange={chargerParametres} />
        )}
      </main>
      <PiedDePage reglages={reglages} />
    </div>
  );
}
