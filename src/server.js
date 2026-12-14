require("dotenv").config();

const required = ["PGHOST", "PGUSER", "PGPASSWORD", "PGDATABASE"];
// eslint-disable-next-line security/detect-object-injection -- name vient de la liste constante required, pas d'une saisie
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(
    `Configuration incomplète : ${missing.join(", ")} manquant(s). ` +
      "Copie .env.example vers .env et renseigne les valeurs.",
  );
  process.exit(1);
}

const app = require("./app");

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Résa démarré sur http://localhost:${port}`);
});
