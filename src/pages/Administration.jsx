import { useEffect, useState } from "react";
import {
  listerProduits,
  creerProduit,
  modifierProduit,
  supprimerProduit,
  envoyerPhoto,
  connexionAdmin,
  obtenirParametres,
  enregistrerParametres,
  definirCle,
  obtenirCle,
  effacerCle,
} from "../services/api.js";

const CATEGORIES = [
  ["sac", "Sac"],
  ["top", "Top"],
  ["ensemble", "Ensemble"],
  ["bonnet", "Bonnet"],
  ["accessoire", "Accessoire"],
];

const FORMULAIRE_VIERGE = {
  id: null,
  nom: "",
  categorie: "accessoire",
  prix: "",
  description: "",
  disponible: true,
};

function labelCategorie(valeur) {
  const trouvee = CATEGORIES.find(([c]) => c === valeur);
  return trouvee ? trouvee[1] : valeur;
}

// ----- Compression de la photo dans le navigateur (issue #5) -----
// La photo choisie sur le disque est redimensionnée (côté long 1000 px)
// puis exportée en JPEG avec une qualité qui baisse jusqu'à passer
// sous 2 Mo. Résultat : même une photo de 4 Mo sélectionnée par erreur
// part légère — jamais rejetée.
const COTE_MAX = 1000;
const POIDS_MAX = 2 * 1024 * 1024; // 2 Mo

function compresserPhoto(fichier) {
  return new Promise((resolu, refuse) => {
    if (!fichier || !fichier.type.startsWith("image/")) {
      refuse(new Error("Le fichier choisi n'est pas une image."));
      return;
    }
    const lecteur = new FileReader();
    lecteur.onerror = () => refuse(new Error("Impossible de lire le fichier choisi."));
    lecteur.onload = () => {
      const image = new Image();
      image.onerror = () => refuse(new Error("Le fichier choisi n'est pas une image valide."));
      image.onload = () => {
        const echelle = Math.min(
          1,
          COTE_MAX / Math.max(image.naturalWidth, image.naturalHeight)
        );
        const canevas = document.createElement("canvas");
        canevas.width = Math.round(image.naturalWidth * echelle);
        canevas.height = Math.round(image.naturalHeight * echelle);
        const contexte = canevas.getContext("2d");
        contexte.fillStyle = "#ffffff"; // fond blanc si l'image est transparente
        contexte.fillRect(0, 0, canevas.width, canevas.height);
        contexte.drawImage(image, 0, 0, canevas.width, canevas.height);
        let qualite = 0.85;
        const exporter = () => {
          canevas.toBlob(
            (blob) => {
              if (!blob) {
                refuse(new Error("La compression de la photo a échoué."));
                return;
              }
              if (blob.size > POIDS_MAX && qualite > 0.35) {
                qualite -= 0.15;
                exporter();
                return;
              }
              const lecteurFin = new FileReader();
              lecteurFin.onerror = () =>
                refuse(new Error("La compression de la photo a échoué."));
              lecteurFin.onload = () => resolu(lecteurFin.result);
              lecteurFin.readAsDataURL(blob);
            },
            "image/jpeg",
            qualite
          );
        };
        exporter();
      };
      image.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });
}

export default function Administration({ reglages, surParametresChange }) {
  const [connecte, setConnecte] = useState(Boolean(obtenirCle()));
  const [vue, setVue] = useState("creations"); // « creations » ou « parametres »
  const [message, setMessage] = useState(null); // { type: "succes"|"echec", texte }
  const [occupe, setOccupe] = useState(false);

  // Créations
  const [produits, setProduits] = useState(null);
  const [formulaire, setFormulaire] = useState(null);
  const [photoApercu, setPhotoApercu] = useState(null); // photo compressée, pas encore envoyée

  // Paramètres
  const [motDePasse, setMotDePasse] = useState("");
  const [champsParametres, setChampsParametres] = useState({
    numero_whatsapp: "",
    numero_affiche: "",
    email_contact: "",
    ville: "",
  });

  function notifier(type, texte) {
    setMessage({ type, texte });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // En cas de 401 (session expirée ou mot de passe changé côté serveur),
  // retour automatique à l'écran de connexion.
  function gererErreur(erreur, texteParDefaut) {
    if (erreur && erreur.code === 401) {
      effacerCle();
      setConnecte(false);
      setFormulaire(null);
      notifier("echec", "Session expirée : reconnectez-vous.");
    } else {
      notifier("echec", erreur && erreur.message ? erreur.message : texteParDefaut);
    }
  }

  function chargerProduits() {
    listerProduits()
      .then(setProduits)
      .catch(() => setProduits([]));
  }

  useEffect(() => {
    if (connecte) chargerProduits();
  }, [connecte]);

  // ----- Connexion -----
  async function seConnecter(evenement) {
    evenement.preventDefault();
    if (!motDePasse.trim()) {
      notifier("echec", "Saisissez le mot de passe d'administration.");
      return;
    }
    setOccupe(true);
    try {
      await connexionAdmin(motDePasse);
      definirCle(motDePasse);
      setMotDePasse("");
      setConnecte(true);
      setMessage(null);
    } catch (erreur) {
      notifier("echec", erreur.message);
    } finally {
      setOccupe(false);
    }
  }

  function seDeconnecter() {
    effacerCle();
    setConnecte(false);
    setFormulaire(null);
    setPhotoApercu(null);
    setProduits(null);
    setVue("creations");
    setMessage(null);
    // On ramène à l'accueil : la déconnexion est immédiatement visible et le
    // tableau de bord se rouvrira sur l'écran de connexion à la prochaine visite.
    window.location.hash = "#/accueil";
  }

  // ----- Formulaire création -----
  function ouvrirAjout() {
    setPhotoApercu(null);
    setFormulaire({ ...FORMULAIRE_VIERGE });
    notifier("succes", "Remplissez la fiche, puis enregistrez pour pouvoir choisir la photo.");
  }

  function ouvrirModification(produit) {
    setPhotoApercu(null);
    setFormulaire({
      id: produit.id,
      nom: produit.nom,
      categorie: produit.categorie,
      prix: String(produit.prix),
      description: produit.description || "",
      disponible: produit.disponible,
    });
  }

  function fermerFormulaire() {
    setFormulaire(null);
    setPhotoApercu(null);
  }

  function changerChamp(nom, valeur) {
    setFormulaire((f) => ({ ...f, [nom]: valeur }));
  }

  async function enregistrerFormulaire(evenement) {
    evenement.preventDefault();
    if (!formulaire) return;
    const nom = formulaire.nom.trim();
    const prix = Number(formulaire.prix);
    if (nom === "") {
      notifier("echec", "Le nom est obligatoire.");
      return;
    }
    if (String(formulaire.prix).trim() === "") {
      notifier("echec", "Le prix est obligatoire (en francs CFA).");
      return;
    }
    if (!Number.isInteger(prix) || prix < 0) {
      notifier("echec", "Le prix doit être un nombre entier positif (en francs CFA).");
      return;
    }
    const champs = {
      nom,
      categorie: formulaire.categorie,
      prix,
      description: formulaire.description.trim(),
      disponible: formulaire.disponible,
    };
    setOccupe(true);
    try {
      if (formulaire.id) {
        await modifierProduit(formulaire.id, champs);
        setFormulaire(null);
        notifier("succes", "Création modifiée : le catalogue public est déjà à jour.");
      } else {
        const nouvelle = await creerProduit(champs);
        setFormulaire({ ...formulaire, id: nouvelle.id });
        notifier(
          "succes",
          "Création ajoutée ! Choisissez maintenant sa photo, puis enregistrez-la."
        );
      }
      chargerProduits();
    } catch (erreur) {
      gererErreur(erreur, "Enregistrement impossible. Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  // ----- Photo -----
  async function choisirPhoto(evenement) {
    const fichier = evenement.target.files && evenement.target.files[0];
    if (!fichier) return;
    try {
      const apercu = await compresserPhoto(fichier);
      setPhotoApercu(apercu);
      notifier("succes", "Photo prête : vérifiez l'aperçu, puis enregistrez-la.");
    } catch (erreur) {
      notifier("echec", erreur.message);
    }
    evenement.target.value = ""; // permet de re-choisir le même fichier
  }

  async function enregistrerPhoto() {
    if (!formulaire || !formulaire.id || !photoApercu) return;
    setOccupe(true);
    try {
      await envoyerPhoto(formulaire.id, photoApercu);
      setPhotoApercu(null);
      notifier("succes", "Photo enregistrée : elle apparaît dès maintenant sur le site.");
      chargerProduits();
    } catch (erreur) {
      gererErreur(erreur, "Envoi de la photo impossible. Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  async function basculerDisponibilite(produit) {
    setOccupe(true);
    try {
      await modifierProduit(produit.id, { disponible: !produit.disponible });
      chargerProduits();
    } catch (erreur) {
      gererErreur(erreur, "Modification impossible. Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  async function retirer(produit) {
    if (
      !window.confirm(
        "Retirer définitivement « " + produit.nom + " » ? Sa photo sera supprimée aussi."
      )
    ) {
      return;
    }
    setOccupe(true);
    try {
      await supprimerProduit(produit.id);
      if (formulaire && formulaire.id === produit.id) fermerFormulaire();
      notifier("succes", "Création retirée du catalogue.");
      chargerProduits();
    } catch (erreur) {
      gererErreur(erreur, "Suppression impossible. Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  // ----- Paramètres -----
  function ouvrirParametres() {
    setVue("parametres");
    setMessage(null);
    obtenirParametres()
      .then((p) => {
        setChampsParametres({
          numero_whatsapp: p.numero_whatsapp || "",
          numero_affiche: p.numero_affiche || "",
          email_contact: p.email_contact || "",
          ville: p.ville || "",
        });
      })
      .catch(() => {
        notifier(
          "echec",
          "Impossible de charger les réglages : relancez « npm run db:init » puis réessayez."
        );
      });
  }

  function changerParametre(nom, valeur) {
    setChampsParametres((c) => ({ ...c, [nom]: valeur }));
  }

  async function enregistrerReglages(evenement) {
    evenement.preventDefault();
    setOccupe(true);
    try {
      await enregistrerParametres({
        numero_whatsapp: champsParametres.numero_whatsapp.trim(),
        numero_affiche: champsParametres.numero_affiche.trim(),
        email_contact: champsParametres.email_contact.trim(),
        ville: champsParametres.ville.trim(),
      });
      surParametresChange();
      notifier(
        "succes",
        "Réglages enregistrés : le site les affiche déjà (boutons WhatsApp, Contact, pied de page)."
      );
    } catch (erreur) {
      gererErreur(erreur, "Enregistrement impossible. Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  // =============== Écran de connexion ===============
  if (!connecte) {
    return (
      <section className="page centre">
        <h1>Espace d'administration</h1>
        <p className="page-sous-titre">
          L'espace réservé à LOLO : ajouter, modifier et photographier ses
          créations, régler le numéro WhatsApp du site.
        </p>
        {message && (
          <p className={"admin-message " + (message.type === "succes" ? "succes" : "echec")}>
            {message.texte}
          </p>
        )}
        <form className="admin-connexion" onSubmit={seConnecter}>
          <input
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="Mot de passe d'administration"
            aria-label="Mot de passe d'administration"
            autoFocus
          />
          <button className="bouton-principal" type="submit" disabled={occupe}>
            {occupe ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <p className="note">
          Le mot de passe est la variable CLE_ADMIN configurée dans Vercel.
          Sans elle, aucune action d'administration n'est possible.
        </p>
      </section>
    );
  }

  // =============== Tableau de bord ===============
  const produitCourant =
    formulaire && formulaire.id && produits
      ? produits.find((p) => p.id === formulaire.id)
      : null;

  return (
    <section className="page">
      <div className="page-en-tete">
        <div>
          <h1>Tableau de bord</h1>
          <p className="page-sous-titre">
            Bienvenue LOLO : gérez vos créations et les réglages du site, tout
            se met à jour immédiatement pour vos clientes.
          </p>
        </div>
        <button className="bouton-secondaire" onClick={seDeconnecter}>
          Se déconnecter
        </button>
      </div>

      {message && (
        <p className={"admin-message " + (message.type === "succes" ? "succes" : "echec")}>
          {message.texte}
        </p>
      )}

      <div className="admin-onglets">
        <button
          className={"filtre" + (vue === "creations" ? " actif" : "")}
          onClick={() => {
            setVue("creations");
            setMessage(null);
          }}
        >
          Créations{produits ? " (" + produits.length + ")" : ""}
        </button>
        <button className={"filtre" + (vue === "parametres" ? " actif" : "")} onClick={ouvrirParametres}>
          Paramètres
        </button>
      </div>

      {vue === "creations" && (
        <>
          <div className="admin-barre">
            <button className="bouton-principal" onClick={ouvrirAjout} disabled={occupe}>
              + Ajouter une création
            </button>
            <p className="note">
              {produits ? produits.length + " création(s) au catalogue." : "Chargement…"}
            </p>
          </div>

          {formulaire && (
            <form className="admin-formulaire" onSubmit={enregistrerFormulaire}>
              <h3>{formulaire.id ? "Modifier la création" : "Nouvelle création"}</h3>
              <div className="admin-champ">
                <label htmlFor="admin-nom">Nom</label>
                <input
                  id="admin-nom"
                  type="text"
                  value={formulaire.nom}
                  onChange={(e) => changerChamp("nom", e.target.value)}
                  placeholder="Ex. Sac Rosalia"
                  maxLength={100}
                  required
                />
              </div>
              <div className="admin-deux-colonnes">
                <div className="admin-champ">
                  <label htmlFor="admin-categorie">Catégorie</label>
                  <select
                    id="admin-categorie"
                    value={formulaire.categorie}
                    onChange={(e) => changerChamp("categorie", e.target.value)}
                  >
                    {CATEGORIES.map(([valeur, libelle]) => (
                      <option key={valeur} value={valeur}>
                        {libelle}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-champ">
                  <label htmlFor="admin-prix">Prix (FCFA)</label>
                  <input
                    id="admin-prix"
                    type="number"
                    min="0"
                    step="1"
                    value={formulaire.prix}
                    onChange={(e) => changerChamp("prix", e.target.value)}
                    placeholder="Ex. 15000"
                    required
                  />
                </div>
              </div>
              <div className="admin-champ">
                <label htmlFor="admin-description">Description</label>
                <textarea
                  id="admin-description"
                  value={formulaire.description}
                  onChange={(e) => changerChamp("description", e.target.value)}
                  placeholder="Couleur, matière, dimensions, délai de réalisation…"
                  maxLength={2000}
                />
              </div>
              <label className="admin-champ admin-champ-coche">
                <input
                  type="checkbox"
                  checked={formulaire.disponible}
                  onChange={(e) => changerChamp("disponible", e.target.checked)}
                />
                <span>Disponible à la vente</span>
              </label>
              <div className="admin-actions">
                <button className="bouton-principal" type="submit" disabled={occupe}>
                  {formulaire.id ? "Enregistrer les modifications" : "Enregistrer la création"}
                </button>
                <button className="bouton-secondaire" type="button" onClick={fermerFormulaire}>
                  Fermer
                </button>
              </div>

              {formulaire.id ? (
                <div className="admin-photo-bloc">
                  <h4>Photo de la création</h4>
                  <p className="admin-champ-aide">
                    La photo est choisie sur votre disque puis compressée
                    automatiquement (côté long 1000 px, moins de 2 Mo) — même une
                    photo de 4 Mo passe sans problème. Une nouvelle photo remplace
                    l'ancienne.
                  </p>
                  <div className="admin-photo-zone">
                    {photoApercu ? (
                      <img
                        className="admin-photo-apercu"
                        src={photoApercu}
                        alt="Aperçu de la nouvelle photo"
                      />
                    ) : produitCourant && produitCourant.photo_presente ? (
                      <img
                        className="admin-photo-apercu"
                        src={"/api/produits/" + formulaire.id + "/photo"}
                        alt={produitCourant.nom}
                      />
                    ) : (
                      <div className="admin-photo-apercu admin-photo-vide">LOLO</div>
                    )}
                    <div className="admin-photo-actions">
                      <input type="file" accept="image/*" onChange={choisirPhoto} />
                      <button
                        className="bouton-principal"
                        type="button"
                        onClick={enregistrerPhoto}
                        disabled={occupe || !photoApercu}
                      >
                        Enregistrer la photo
                      </button>
                      {photoApercu && (
                        <p className="admin-champ-aide">Aperçu prêt — cliquez pour l'envoyer.</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="note">La photo se choisit après le premier enregistrement.</p>
              )}
            </form>
          )}

          {produits === null ? (
            <p className="note">Chargement des créations…</p>
          ) : produits.length === 0 ? (
            <p className="note">
              Aucune création pour le moment : cliquez sur « + Ajouter une création ».
            </p>
          ) : (
            <div className="admin-liste">
              {produits.map((produit) => (
                <div className="admin-ligne" key={produit.id}>
                  <div className="admin-ligne-photo">
                    {produit.photo_presente ? (
                      <img
                        src={"/api/produits/" + produit.id + "/photo"}
                        alt={produit.nom}
                      />
                    ) : (
                      <div className="carte-photo-vide">LOLO</div>
                    )}
                  </div>
                  <div className="admin-ligne-infos">
                    <h3>{produit.nom}</h3>
                    <p>{produit.prix.toLocaleString("fr-FR")} FCFA</p>
                  </div>
                  <span className="badge categorie">{labelCategorie(produit.categorie)}</span>
                  <span
                    className={"badge " + (produit.disponible ? "disponible" : "indisponible")}
                  >
                    {produit.disponible ? "Disponible" : "Indisponible"}
                  </span>
                  <div className="admin-ligne-actions">
                    <button type="button" onClick={() => ouvrirModification(produit)} disabled={occupe}>
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => basculerDisponibilite(produit)}
                      disabled={occupe}
                    >
                      {produit.disponible ? "Rendre indisponible" : "Rendre disponible"}
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => retirer(produit)}
                      disabled={occupe}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {vue === "parametres" && (
        <form className="admin-formulaire" onSubmit={enregistrerReglages}>
          <h3>Réglages de la boutique</h3>
          <p className="admin-champ-aide">
            Ces valeurs s'affichent immédiatement sur le site public (boutons
            WhatsApp, page Contact, pied de page). Laissez vide pour garder la
            valeur provisoire actuelle.
          </p>
          <div className="admin-champ">
            <label htmlFor="param-whatsapp">Numéro WhatsApp (commandes)</label>
            <input
              id="param-whatsapp"
              type="text"
              inputMode="numeric"
              value={champsParametres.numero_whatsapp}
              onChange={(e) => changerParametre("numero_whatsapp", e.target.value)}
              placeholder={reglages.numero_whatsapp}
            />
            <span className="admin-champ-aide">
              Chiffres uniquement, indicateur du pays inclus — ex. 2250701020304.
              C'est ce numéro qui reçoit les commandes WhatsApp.
            </span>
          </div>
          <div className="admin-champ">
            <label htmlFor="param-affiche">Numéro affiché aux visiteurs</label>
            <input
              id="param-affiche"
              type="text"
              value={champsParametres.numero_affiche}
              onChange={(e) => changerParametre("numero_affiche", e.target.value)}
              placeholder={reglages.numero_affiche}
            />
          </div>
          <div className="admin-champ">
            <label htmlFor="param-email">E-mail de contact</label>
            <input
              id="param-email"
              type="email"
              value={champsParametres.email_contact}
              onChange={(e) => changerParametre("email_contact", e.target.value)}
              placeholder={reglages.email_contact}
            />
          </div>
          <div className="admin-champ">
            <label htmlFor="param-ville">Ville</label>
            <input
              id="param-ville"
              type="text"
              value={champsParametres.ville}
              onChange={(e) => changerParametre("ville", e.target.value)}
              placeholder={reglages.ville}
            />
          </div>
          <div className="admin-actions">
            <button className="bouton-principal" type="submit" disabled={occupe}>
              Enregistrer les réglages
            </button>
          </div>
        </form>
      )}
    </section>
  );
}