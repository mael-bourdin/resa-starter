const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const roomsRoutes = require("./routes/rooms.routes");
const bookingsRoutes = require("./routes/bookings.routes");

const app = express();

app.disable("x-powered-by");
app.use(
  helmet({
    // On sert en HTTP en local : sans ça, Safari tente de passer en HTTPS.
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  }),
);
// CORS limité à l'origine de l'application (modifiable avec CORS_ORIGIN).
app.use(
  cors({
    origin:
      process.env.CORS_ORIGIN || `http://localhost:${process.env.PORT || 3000}`,
  }),
);
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.use("/api/rooms", roomsRoutes);
app.use("/api/bookings", bookingsRoutes);

// Une erreur 4xx (ex. JSON invalide, posé par express.json()) garde son message.
// Une erreur 500 ne révèle rien : le détail reste dans les logs du serveur.
app.use((err, req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res
    .status(status)
    .json({ error: status >= 500 ? "Erreur interne du serveur" : err.message });
});

module.exports = app;
