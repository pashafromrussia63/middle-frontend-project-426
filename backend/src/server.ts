import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import fastifyCookie from "@fastify/cookie";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { runMigrations } from "./migrate.js";
import { seedCatalog } from "./seed.js";
import { pool } from "./db.js";
import { registerAuthRoutes } from "./routes/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");

const app = Fastify({ logger: true });

await app.register(fastifyCookie);

app.get("/api/health", async () => ({ status: "ok" }));

app.get("/api/products", async () => {
  const { rows } = await pool.query(
    "SELECT id, slug, name, price FROM products ORDER BY id",
  );
  return rows;
});

await registerAuthRoutes(app);

if (fs.existsSync(PUBLIC_DIR)) {
  await app.register(fastifyStatic, {
    root: PUBLIC_DIR,
    wildcard: false,
  });
}

app.setNotFoundHandler((request, reply) => {
  if (request.url.startsWith("/api")) {
    reply.code(404).send({ code: "not_found", message: "Not found" });
  } else if (fs.existsSync(path.join(PUBLIC_DIR, "index.html"))) {
    reply.sendFile("index.html");
  } else {
    reply.code(404).send({ code: "not_found", message: "Not found" });
  }
});

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  await runMigrations();
  await seedCatalog();
  await app.listen({ port: PORT, host: "0.0.0.0" });
  console.log(`Listening on http://0.0.0.0:${PORT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});