const pool = require("../db");

async function findAll() {
  const { rows } = await pool.query(
    "SELECT id, name, capacity FROM rooms ORDER BY name",
  );
  return rows;
}

async function exists(id) {
  const { rowCount } = await pool.query("SELECT 1 FROM rooms WHERE id = $1", [
    id,
  ]);
  return rowCount > 0;
}

module.exports = { findAll, exists };
