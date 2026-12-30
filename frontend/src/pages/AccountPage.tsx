import { useEffect, useState } from "react";
import { useAuth } from "../auth";

interface OrderLine {
    productId: number;
    name: string;
    price: number;
    quantity: number;
}

interface Order {
    id: string;
    status: string;
    deliveryMethod: string;
    recipientName: string;
    phone: string;
    address: string | null;
    total: number;
    createdAt: string;
    lines: OrderLine[];
}

export function AccountPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[] | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/orders", { credentials: "include" })
        .then((r) => r.json() as Promise<{ items: Order[] }>)
        .then((d) => { if (!cancelled) setOrders(d.items ?? []); })
        .catch(() => { if (!cancelled) setOrders([]); });
        return () => { cancelled = true; };
    }, []);

    return (
        <main data-testid="account-page">
        <h1>Личный кабинет</h1>
        {user && <p data-testid="account-email">{user.email}</p>}

        {orders === null ? (
            <p>Загрузка…</p>
        ) : orders.length === 0 ? (
            <p data-testid="account-orders-empty">Заказов пока нет</p>
        ) : (
            <section data-testid="account-orders">
            <h2>Мои заказы</h2>
            {orders.map((o) => (
                <article key={o.id} data-testid="account-order-item">
                <p>
                    Заказ от {new Date(o.createdAt).toLocaleString()} —{" "}
                    <span data-testid="order-status" data-status={o.status}>
                    {o.status === "paid" ? "Оплачен" : o.status}
                    </span>
                </p>
                <p>
                    {o.deliveryMethod === "delivery" ? "Доставка" : "Самовывоз"}
                    {o.address ? `: ${o.address}` : ""}
                </p>
                <ul>
                    {o.lines.map((l, idx) => (
                    <li key={`${o.id}-${l.productId}-${idx}`} data-testid="account-order-line">
                        {l.name} ×{" "}
                        <span data-testid="account-order-line-qty">{l.quantity}</span> —{" "}
                        <span data-testid="account-order-line-price">{l.price}</span> ₽
                    </li>
                    ))}
                </ul>
                <p data-testid="order-total">Итого: {o.total} ₽</p>
                </article>
            ))}
            </section>
        )}
        </main>
    );
}