import "dotenv/config";
import { pool } from "../database/db.js";
import bcrypt from "bcrypt";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_NAME;

if (!email || !password) {
  console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env");
  process.exit(1);
}

const hashPassword = async (plainPassword) => {
  return await bcrypt.hash(plainPassword, 10);
};

async function seedAdmin() {
  const client = await pool.connect();
  try {
    const existing = await client.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase().trim()],
    );

    if (existing.rows.length > 0) {
      console.log(`Admin already exists: ${email}`);
      return;
    }

    const passwordHash = await hashPassword(password);

    await client.query(
      `INSERT INTO users (full_name, email, password_hash, user_role)
       VALUES ($1, $2, $3, $4)`,
      [fullName, email.toLowerCase().trim(), passwordHash, "ADMIN"],
    );

    console.log(`Created admin user: ${email}`);
  } finally {
    client.release();
    await pool.end();
  }
}

seedAdmin().catch((err) => {
  console.error("Failed to seed admin:", err);
  process.exit(1);
});
