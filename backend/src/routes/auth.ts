import type { FastifyInstance } from "fastify";
import { pool } from "../db.js";
import {
  hashPassword,
  verifyPassword,
  issueToken,
  setAuthCookie,
  clearAuthCookie,
  getCurrentUser,
  revokeCurrentToken,
  type AuthUser,
} from "../auth.js";
import { schemas } from "../schemas.js";

interface UserRow {
    id: string;
    email: string;
    created_at: string | Date;
    password_hash?: string;
}

function toUser(row: UserRow): AuthUser {
    return {
        id: row.id,
        email: row.email,
        createdAt: new Date(row.created_at).toISOString(),
    };
}

function detailsFrom(issues: { path: (string | number)[]; message: string }[]) {
    return Object.fromEntries(
        issues.map((i) => [i.path.join(".") || "form", i.message]),
    );
}

export async function registerAuthRoutes(app: FastifyInstance): Promise<void> {
    app.post("/api/auth/signup", async (req, reply) => {
        const parsed = schemas.SignupRequest.safeParse(req.body);
        if (!parsed.success) {
            return reply.code(400).send({
                code: "validation_error",
                message: "Проверьте правильность заполнения полей",
                details: detailsFrom(parsed.error.issues),
            });
        }

        const email = parsed.data.email.trim().toLowerCase();
        const passwordHash = await hashPassword(parsed.data.password);

        try {
            const result = await pool.query<UserRow>(
                `INSERT INTO users (email, password_hash)
                VALUES ($1, $2)
                RETURNING id, email, created_at`,
                [email, passwordHash],
            );
            const user = toUser(result.rows[0]);
            setAuthCookie(reply, issueToken(user.id));
            return reply.code(201).send({ user });
        } catch (err: unknown) {
            if ((err as { code?: string }).code === "23505") {
                return reply.code(409).send({
                code: "email_taken",
                message: "Этот email уже зарегистрирован",
                });
            }
            throw err;
        }
    });

    app.post("/api/auth/signin", async (req, reply) => {
        const parsed = schemas.SigninRequest.safeParse(req.body);
        if (!parsed.success) {
            return reply.code(400).send({
                code: "validation_error",
                message: "Проверьте правильность заполнения полей",
                details: detailsFrom(parsed.error.issues),
            });
        }

        const email = parsed.data.email.trim().toLowerCase();
        const result = await pool.query<UserRow>(
            "SELECT id, email, password_hash, created_at FROM users WHERE lower(email) = $1",
            [email],
        );

        const invalid = () =>
        reply.code(401).send({
            code: "invalid_credentials",
            message: "Неверный email или пароль",
        });

        if (!result.rowCount) return invalid();
        const row = result.rows[0];
        const ok = await verifyPassword(parsed.data.password, row.password_hash!);
        if (!ok) return invalid();

        const user = toUser(row);
        setAuthCookie(reply, issueToken(user.id));
        return reply.code(200).send({ user });
    });

    app.post("/api/auth/signout", async (req, reply) => {
        await revokeCurrentToken(req);
        clearAuthCookie(reply);
        return reply.code(200).send({ ok: true });
    });

    app.get("/api/auth/me", async (req, reply) => {
        const user = await getCurrentUser(req);
        if (!user) {
        return reply.code(401).send({
            code: "unauthorized",
            message: "Требуется авторизация",
        });
        }
        return reply.code(200).send({ user });
    });
}