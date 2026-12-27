const app = require("./app");
const db = require("./config/db");

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to server/.env before starting.");
  process.exit(1);
}

db.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.log("Database Connection Failed");
    console.log(err.message);
  } else {
    console.log("Database Connected Successfully");
    console.log(res.rows[0]);
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

const shutdown = () => {
  server.close(() => {
    db.end().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 5000).unref();
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
