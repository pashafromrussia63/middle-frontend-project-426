import { pool } from "./db.js";

const CATALOG = [
  { slug: "widget", name: "Widget", price: 1000 },
  { slug: "gadget", name: "Gadget", price: 2500 },
  { slug: "doohickey", name: "Doohickey", price: 500 },
];

export async function seedCatalog() {
  for (const p of CATALOG) {
    await pool.query(
      `INSERT INTO products (slug, name, price)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO NOTHING`,
      [p.slug, p.name, p.price]
    );
  }
}