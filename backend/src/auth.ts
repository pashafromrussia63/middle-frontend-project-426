import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { FastifyReply, FastifyRequest } from "fastify";
import { pool } from "./db.js";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
const JWT_TTL_SECONDS = 60 * 60 * 24 * 7;
export const AUTH_COOKIE = "auth_token";

export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  jti: string;
  iat: number;
  exp: number;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function issueToken(userId: string): string {
  return jwt.sign(
    { sub: userId, jti: crypto.randomUUID() },
    JWT_SECRET,
    { expiresIn: JWT_TTL_SECONDS },
  );
}

export function setAuthCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: JWT_TTL_SECONDS,
    path: "/",
  });
}

export function clearAuthCookie(reply: FastifyReply): void {
  reply.clearCookie(AUTH_COOKIE, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

function readToken(req: FastifyRequest): string | null {
  const token = req.cookies?.[AUTH_COOKIE];
  return typeof token === "string" && token.length > 0 ? token : null;
}

async function decodeAndCheck(token: string): Promise<TokenPayload | null> {
  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
  if (!payload.jti || !payload.sub) return null;
  const revoked = await pool.query(
    "SELECT 1 FROM revoked_tokens WHERE jti = $1",
    [payload.jti],
  );
  if (revoked.rowCount && revoked.rowCount > 0) return null;
  return payload;
}

export async function getCurrentUser(req: FastifyRequest): Promise<AuthUser | null> {
  const token = readToken(req);
  if (!token) return null;
  const payload = await decodeAndCheck(token);
  if (!payload) return null;
  const result = await pool.query(
    "SELECT id, email, created_at FROM users WHERE id = $1",
    [payload.sub],
  );
  if (!result.rowCount) return null;
  const row = result.rows[0];
  return {
    id: row.id,
    email: row.email,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function revokeCurrentToken(req: FastifyRequest): Promise<void> {
  const token = readToken(req);
  if (!token) return;
  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return;
  }
  if (!payload.jti || !payload.exp) return;
  await pool.query(
    `INSERT INTO revoked_tokens (jti, expires_at)
     VALUES ($1, to_timestamp($2))
     ON CONFLICT (jti) DO NOTHING`,
    [payload.jti, payload.exp],
  );
}