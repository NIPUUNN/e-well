const db = require("../config/db");

const publicUserFields = "id, full_name, email, role, created_at";

const createUser = async (full_name, email, password, role) => {
  const query = `
        INSERT INTO users (full_name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING ${publicUserFields};
    `;

  const values = [full_name, email, password, role];
  const result = await db.query(query, values);
  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
};

const findUserById = async (id) => {
  const result = await db.query(
    `SELECT ${publicUserFields} FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
