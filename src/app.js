const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const roomsRoutes = require("./routes/rooms.routes");
const bookingsRoutes = require("./routes/bookings.routes");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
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

// La pile d'appels reste dans les logs du serveur, jamais dans la réponse.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne du serveur" });
});

module.exports = app;
