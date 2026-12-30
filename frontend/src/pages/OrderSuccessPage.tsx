import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

interface Order {
    id: string;
    status: string;
    total: number;
    createdAt: string;
    lines: { productId: number; name: string; price: number; quantity: number }[];
}

export function OrderSuccessPage() {
    const { id } = useParams<{ id: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        fetch(`/api/orders/${id}`, { credentials: "include" })
        .then(async (r) => {
            if (!r.ok) throw new Error("Заказ не найден");
            return (await r.json()) as Order;
        })
        .then((d) => { if (!cancelled) setOrder(d); })
        .catch((e: Error) => { if (!cancelled) setError(e.message); });
        return () => { cancelled = true; };
    }, [id]);

    if (error) return <main><p role="alert">{error}</p></main>;
    if (!order) return <main><p>Загрузка…</p></main>;

    return (
        <main data-testid="order-success">
        <h1>Заказ оформлен</h1>
        <p>Номер: {order.id}</p>
        <ul>
            {order.lines.map((l) => (
            <li key={l.productId}>
                {l.name} × {l.quantity} — {l.price} ₽
            </li>
            ))}
        </ul>
        <p data-testid="order-total">Итого: {order.total} ₽</p>
        <Link to="/account">Перейти в личный кабинет</Link>
        </main>
    );
}