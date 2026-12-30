import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { readCart } from "../cart";

interface OrderProblem {
    productId: number;
    reason: string;
}

interface OrderResponse {
    id: string;
    total: number;
    lines: { productId: number; name: string; price: number; quantity: number }[];
}

export function CheckoutPage() {
    const navigate = useNavigate();
    const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [problems, setProblems] = useState<OrderProblem[]>([]);
    const [submitting, setSubmitting] = useState(false);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setProblems([]);
        setSubmitting(true);
        const cart = readCart();
        try {
        const res = await fetch("/api/orders", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            deliveryMethod: method,
            recipientName: name,
            phone,
            address: method === "delivery" ? address : undefined,
            items: cart.map((e) => ({ productId: e.productId, quantity: e.quantity })),
            }),
        });
        const data = await res.json();
        if (res.status === 401) {
            navigate("/signin", { replace: true });
            return;
        }
        if (!res.ok) {
            setError((data as { message?: string }).message ?? "Ошибка оформления");
            if (Array.isArray((data as { problems?: OrderProblem[] }).problems)) {
            setProblems((data as { problems: OrderProblem[] }).problems);
            }
            return;
        }
        const order = data as OrderResponse;
        localStorage.removeItem("cart");
        window.dispatchEvent(new Event("cart-updated"));
        navigate(`/order-success/${order.id}`, { replace: true, state: order });
        } catch {
        setError("Ошибка сети");
        } finally {
        setSubmitting(false);
        }
    }

    return (
        <main>
        <h1>Оформление заказа</h1>
        <form data-testid="checkout-form" onSubmit={onSubmit}>
            <label>
            Способ получения
            <select
                data-testid="checkout-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as "delivery" | "pickup")}
            >
                <option value="delivery">Доставка</option>
                <option value="pickup">Самовывоз</option>
            </select>
            </label>
            <label>
            Имя получателя
            <input
                data-testid="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />
            </label>
            <label>
            Телефон
            <input
                data-testid="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
            />
            </label>
            {method === "delivery" && (
            <label>
                Адрес
                <input
                data-testid="checkout-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                />
            </label>
            )}
            <button data-testid="checkout-submit" type="submit" disabled={submitting}>
            {submitting ? "Оформление…" : "Оформить заказ"}
            </button>
            {error && (
            <div data-testid="order-error" role="alert">
                <p>{error}</p>
                {problems.length > 0 && (
                <ul>
                    {problems.map((p) => (
                    <li key={p.productId}>
                        Товар #{p.productId} — {p.reason === "not_found" ? "не найден" : "недоступен"}
                    </li>
                    ))}
                </ul>
                )}
            </div>
            )}
        </form>
        </main>
    );
}