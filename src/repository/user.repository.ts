import type { userCreateTypes } from "../types/types.ts";
import { pool } from "../database/db.js";

export const createUser = async (registerUser: userCreateTypes) => {
  const { fullName, email, userRole, passwordHash, avatarUrl } = registerUser;

  const query = `INSERT INTO users (
    full_name, email, user_role, password_hash, avatar_url)
    VALUES ($1, $2, $3 , $4, $5)
    RETURNING *
    `;
  const values = [fullName, email, userRole, passwordHash, avatarUrl];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const loginUser = async (email: string, password: string) => {
  const query = `SELECT * FROM users WHERE email = $1 AND password_hash = $2`;
  const values = [email, password];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const existingUser = async (email: string) => {
  const query = `SELECT id, full_name, email, password_hash, user_role FROM users WHERE email=$1`;
  const values = [email];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const createRefreshToken = async (
  userId: string,
  tokenHash: string,
  expiresAt: string,
) => {
  const query = `INSERT INTO refresh_tokens(
  user_id, token_hash, expires_at)
  VALUES ($1 , $2,  $3) RETURNING *`;
  const values = [userId, tokenHash, expiresAt];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const getRefreshToken = async (tokenHash: string) => {
  const query = `
    SELECT
      rt.id,
      rt.user_id,
      rt.token_hash,
      rt.expires_at,
      rt.revoked_at,
      rt.replaced_by_hash,
      u.user_role
    FROM refresh_tokens rt
    INNER JOIN users u ON u.id = rt.user_id
    WHERE rt.token_hash = $1
  `;
  const values = [tokenHash];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const revokeRefreshToken = async (
  tokenHash: string,
  replacedByHash: string,
) => {
  const query = `
    UPDATE refresh_tokens
    SET revoked_at = NOW(),
        replaced_by_hash = $2
    WHERE token_hash = $1
      AND revoked_at IS NULL
    RETURNING id, user_id, revoked_at, replaced_by_hash
  `;

  const values = [tokenHash, replacedByHash];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const getAdminAuthentication = async (userId: string) => {
  const query = `SELECT * FROM users WHERE id=$1 and user_role='ADMIN'`;
  const values = [userId];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const getInstructorAuthentication = async (userId: string) => {
  const query = `SELECT * FROM users WHERE id=$1 and user_role='INSTRUCTOR'`;
  const values = [userId];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const logoutUser = async (tokenHash: string) => {
  const query = `
  UPDATE refresh_tokens SET 
  revoked_at = NOW()
  WHERE token_hash = $1 AND revoked_at IS NULL
  RETURNING id, user_id, revoked_at, replaced_by_hash 
  `;
  const values = [tokenHash];
  const result = await pool.query(query, values);
  return result.rows[0];
};
