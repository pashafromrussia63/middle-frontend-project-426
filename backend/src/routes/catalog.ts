import type { FastifyInstance } from "fastify";
import { pool } from "../db.js";
import { CatalogQuery } from "../schemas.js";

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  available: boolean;
  category_id: string;
  category_slug: string;
}

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
}

function toProduct(row: ProductRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    imageUrl: row.image_url,
    available: row.available,
    categoryId: row.category_id,
    categorySlug: row.category_slug,
  };
}

export async function registerCatalogRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/categories", async (_req, reply) => {
    const { rows } = await pool.query<CategoryRow>(
      "SELECT id, slug, name FROM categories ORDER BY name",
    );
    return reply.code(200).send(rows);
  });

  app.get("/api/catalog", async (req, reply) => {
    const parsed = CatalogQuery.safeParse(req.query);
    if (!parsed.success) {
      const details = Object.fromEntries(
        parsed.error.issues.map((i) => [i.path.join(".") || "query", i.message]),
      );
      return reply.code(400).send({
        code: "validation_error",
        message: "Проверьте параметры запроса",
        details,
      });
    }

    const { category, priceMin, priceMax, available, search, page, pageSize } =
      parsed.data;

    const where: string[] = [];
    const params: unknown[] = [];

    if (category && category.length > 0) {
      params.push(category);
      where.push(`c.slug = $${params.length}`);
    }
    if (priceMin !== undefined) {
      params.push(priceMin);
      where.push(`p.price >= $${params.length}`);
    }
    if (priceMax !== undefined) {
      params.push(priceMax);
      where.push(`p.price <= $${params.length}`);
    }
    if (available !== undefined) {
      params.push(available);
      where.push(`p.available = $${params.length}`);
    }
    if (search && search.trim().length > 0) {
      params.push(`%${search.trim()}%`);
      where.push(`p.name ILIKE $${params.length}`);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}`,
      params,
    );
    const total = Number(countResult.rows[0].count);

    const offset = (page - 1) * pageSize;
    const itemsResult = await pool.query<ProductRow>(
      `SELECT p.id, p.slug, p.name, p.description, p.price, p.image_url,
              p.available, p.category_id, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY p.id
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset],
    );

    const catsResult = await pool.query<CategoryRow>(
      "SELECT id, slug, name FROM categories ORDER BY name",
    );

    return reply.code(200).send({
      items: itemsResult.rows.map(toProduct),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      categories: catsResult.rows,
    });
  });
}