import type { FastifyInstance } from "fastify";
import { pool } from "../db.js";
import { getCurrentUser } from "../auth.js";
import { OrderInput } from "../schemas.js";

interface ProductRow {
    id: number;
    name: string;
    price: number;
    available: boolean;
}

interface OrderRow {
    id: string;
    user_id: string;
    status: string;
    delivery_method: string;
    recipient_name: string;
    phone: string;
    address: string | null;
    total: number;
    created_at: string | Date;
}

interface OrderLineRow {
    order_id: string;
    product_id: number;
    name: string;
    price: number;
    quantity: number;
}

function toOrder(order: OrderRow, lines: OrderLineRow[]) {
    return {
        id: order.id,
        status: order.status,
        deliveryMethod: order.delivery_method,
        recipientName: order.recipient_name,
        phone: order.phone,
        address: order.address,
        total: order.total,
        createdAt: new Date(order.created_at).toISOString(),
        lines: lines.map((l) => ({
        productId: l.product_id,
        name: l.name,
        price: l.price,
        quantity: l.quantity,
        })),
    };
}

export async function registerOrderRoutes(app: FastifyInstance): Promise<void> {
    app.post("/api/orders", async (req, reply) => {
        const user = await getCurrentUser(req);
        if (!user) {
            return reply.code(401).send({ code: "unauthorized", message: "Требуется авторизация" });
        }

        const parsed = OrderInput.safeParse(req.body);
        if (!parsed.success) {
            return reply.code(400).send({
                code: "validation_error",
                message: "Проверьте данные заказа",
                details: Object.fromEntries(parsed.error.issues.map((i) => [i.path.join(".") || "body", i.message])),
            });
        }

        const { deliveryMethod, recipientName, phone, address, items } = parsed.data;

        if (deliveryMethod === "delivery" && (!address || address.trim().length === 0)) {
            return reply.code(400).send({
                code: "validation_error",
                message: "Адрес обязателен при доставке",
                details: { address: "required" },
            });
        }

        if (items.length === 0) {
            return reply.code(400).send({
                code: "validation_error",
                message: "Корзина пуста",
                details: { items: "empty" },
            });
        }

        const ids = [...new Set(items.map((i) => i.productId))];
        const { rows: products } = await pool.query<ProductRow>(
            "SELECT id, name, price, available FROM products WHERE id = ANY($1::int[])",
            [ids],
        );
        const byId = new Map(products.map((p) => [p.id, p]));

        const problems: { productId: number; reason: string }[] = [];
        for (const item of items) {
            const p = byId.get(item.productId);
            if (!p) problems.push({ productId: item.productId, reason: "not_found" });
            else if (!p.available) problems.push({ productId: item.productId, reason: "unavailable" });
        }
        if (problems.length > 0) {
            return reply.code(409).send({
                code: "order_rejected",
                message: "Некоторые товары недоступны",
                problems,
            });
        }

        const total = items.reduce((sum, item) => sum + byId.get(item.productId)!.price * item.quantity, 0);

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const orderRes = await client.query<OrderRow>(
                `INSERT INTO orders (user_id, status, delivery_method, recipient_name, phone, address, total)
                VALUES ($1, 'paid', $2, $3, $4, $5, $6)
                RETURNING *`,
                [user.id, deliveryMethod, recipientName, phone, address ?? null, total],
            );
            const order = orderRes.rows[0];
            const lines: OrderLineRow[] = [];
            for (const item of items) {
                const p = byId.get(item.productId)!;
                const lineRes = await client.query<OrderLineRow>(
                `INSERT INTO order_lines (order_id, product_id, name, price, quantity)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *`,
                [order.id, p.id, p.name, p.price, item.quantity],
                );
                lines.push(lineRes.rows[0]);
            }
            await client.query("COMMIT");
            return reply.code(201).send(toOrder(order, lines));
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    });

    app.get("/api/orders", async (req, reply) => {
        const user = await getCurrentUser(req);

        if (!user) {
            return reply.code(401).send({ code: "unauthorized", message: "Требуется авторизация" });
        }

        const { rows: orders } = await pool.query<OrderRow>(
            "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
            [user.id],
        );

        if (orders.length === 0) {
            return { items: [] };
        }

        const orderIds = orders.map((o) => o.id);
        const { rows: lines } = await pool.query<OrderLineRow>(
            "SELECT * FROM order_lines WHERE order_id = ANY($1::uuid[])",
            [orderIds],
        );
        const byOrder = new Map<string, OrderLineRow[]>();

        for (const l of lines) {
            if (!byOrder.has(l.order_id)) byOrder.set(l.order_id, []);
            byOrder.get(l.order_id)!.push(l);
        }

        return {
            items: orders.map((o) => toOrder(o, byOrder.get(o.id) ?? [])),
        };
    });

    app.get<{ Params: { id: string } }>("/api/orders/:id", async (req, reply) => {
        const user = await getCurrentUser(req);
        if (!user) {
            return reply.code(401).send({ code: "unauthorized", message: "Требуется авторизация" });
        }

        const { rows: orderRows } = await pool.query<OrderRow>(
        "SELECT * FROM orders WHERE id = $1 AND user_id = $2",
            [req.params.id, user.id],
        );

        if (!orderRows.length) {
            return reply.code(404).send({ code: "not_found", message: "Заказ не найден" });
        }

        const { rows: lines } = await pool.query<OrderLineRow>(
            "SELECT * FROM order_lines WHERE order_id = $1 ORDER BY id",
            [req.params.id],
        );

        return toOrder(orderRows[0], lines);
    });
}