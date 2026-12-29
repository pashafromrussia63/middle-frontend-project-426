import type { FastifyInstance } from "fastify";
import { pool } from "../db.js";

interface PromoRow {
  id: number;
  title: string;
  text: string;
  product_id: number;
  slug: string;
  name: string;
  price: number;
}

export async function registerPromoRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/promo-blocks", async () => {
    const { rows } = await pool.query<PromoRow>(
      `SELECT pb.id, pb.title, pb.text,
              p.id AS product_id, p.slug, p.name, p.price
       FROM promo_blocks pb
       JOIN products p ON p.id = pb.product_id
       WHERE p.available = true
       ORDER BY pb.id`,
    );
    return {
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        text: r.text,
        product: {
          id: r.product_id,
          slug: r.slug,
          name: r.name,
          price: r.price,
        },
      })),
    };
  });
}