// ---------------------------------------------------------------
// Commande « npm run db:init » — chantiers 2 et 5.
// Prépare la base Neon PostgreSQL : crée les tables « produits » et
// « parametres » exactement comme les définit le contrat écrit
// docs/CONTRAT_API.md §5.
//
// Le script peut être relancé sans risque : il ne crée que ce
// qui manque (CREATE TABLE IF NOT EXISTS) et ne touche à aucune
// donnée existante.
// ---------------------------------------------------------------

import fs from "node:fs";
import path from "node:path";
import pg from "pg";

// 1. Chargement du fichier .env (s'il existe), sans dépendance externe.
//    Les vraies clés ne vivent que dans .env — ce fichier n'est jamais
//    poussé sur GitHub (voir .gitignore).
const cheminEnv = path.join(process.cwd(), ".env");
if (fs.existsSync(cheminEnv)) {
  const lignes = fs.readFileSync(cheminEnv, "utf8").split(/\r?\n/);
  for (const ligne of lignes) {
    const nettoyee = ligne.trim();
    if (!nettoyee || nettoyee.startsWith("#")) continue;
    const egal = nettoyee.indexOf("=");
    if (egal === -1) continue;
    const cle = nettoyee.slice(0, egal).trim();
    let valeur = nettoyee.slice(egal + 1).trim();
    if (
      (valeur.startsWith('"') && valeur.endsWith('"')) ||
      (valeur.startsWith("'") && valeur.endsWith("'"))
    ) {
      valeur = valeur.slice(1, -1);
    }
    if (!(cle in process.env)) process.env[cle] = valeur;
  }
}

// 2. Vérification de la configuration avant toute connexion.
const urlBase = process.env.DATABASE_URL;
if (!urlBase) {
  console.error("");
  console.error("Variable DATABASE_URL manquante. Voici quoi faire :");
  console.error("1. Copiez le fichier .env.example en un fichier .env (racine du projet).");
  console.error("2. Sur neon.tech, copiez la chaîne de connexion (elle commence par postgres://).");
  console.error("3. Collez-la dans .env sur la ligne DATABASE_URL=...");
  console.error("4. Relancez « npm run db:init ».");
  process.exit(1);
}

// 3. Le SQL du contrat (docs/CONTRAT_API.md §5), en version « sans risque » :
//    IF NOT EXISTS ne fait rien si la table existe déjà.
const SQL_CREATION = `
CREATE TABLE IF NOT EXISTS produits (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(100)  NOT NULL,
  description   TEXT          NOT NULL DEFAULT '',
  categorie     VARCHAR(30)   NOT NULL DEFAULT 'autre',
  prix          INTEGER       NOT NULL CHECK (prix >= 0),
  disponible    BOOLEAN       NOT NULL DEFAULT TRUE,
  photo_base64  TEXT,
  photo_type    VARCHAR(30),
  cree_le       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  maj_le        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parametres (
  cle     VARCHAR(50)  PRIMARY KEY,
  valeur  TEXT         NOT NULL DEFAULT '',
  maj_le  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
`;

// 4. Réglages de la boutique (chantier 5) : 4 clés semées vides.
//    Tant que LOLO ne les a pas remplies dans l'administration,
//    le site public utilise les valeurs provisoires de src/config.js.
const SQL_SEMENCE = `
INSERT INTO parametres (cle) VALUES
  ('numero_whatsapp'),
  ('numero_affiche'),
  ('email_contact'),
  ('ville')
ON CONFLICT (cle) DO NOTHING;
`;

async function main() {
  // Neon exige une connexion chiffrée (SSL).
  const client = new pg.Client({
    connectionString: urlBase,
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log("Connexion à la base de données…");
    await client.connect();
    console.log("Connexion réussie.");

    await client.query(SQL_CREATION);
    await client.query(SQL_SEMENCE);

    const { rows } = await client.query(
      "SELECT COUNT(*)::int AS total FROM produits"
    );
    console.log(
      `Tables « produits » et « parametres » prêtes. ${rows[0].total} création(s) enregistrée(s) pour le moment.`
    );
    console.log(
      "Chantier 5 en place : vous pouvez relancer cette commande sans risque."
    );
  } catch (erreur) {
    console.error("");
    console.error("Échec : la base de données n'a pas pu être préparée.");
    console.error("Détail technique : " + erreur.message);
    console.error(
      "Piste : vérifiez la ligne DATABASE_URL du fichier .env — elle doit finir par ?sslmode=require"
    );
    process.exitCode = 1;
  } finally {
    try {
      await client.end();
    } catch {
      // connexion déjà fermée : rien à faire
    }
  }
}

main();
