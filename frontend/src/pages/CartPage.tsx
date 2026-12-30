import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readCart, setQuantity, removeFromCart } from "../cart";

interface Product {
    id: number;
    slug: string;
    name: string;
    price: number;
    available?: boolean;
}

export function CartPage() {
    const [products, setProducts] = useState<Product[] | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/products", { credentials: "include" })
        .then((r) => r.json() as Promise<Product[]>)
        .then((d) => { if (!cancelled) setProducts(d); })
        .catch(() => { if (!cancelled) setProducts([]); });
        return () => { cancelled = true; };
    }, []);

    if (products === null) return <main><p>Загрузка…</p></main>;

    const cart = readCart();
    const byId = new Map(products.map((p) => [p.id, p]));

    if (cart.length === 0) {
        return (
        <main className="cart-empty" data-testid="cart-empty">
            <h1>Корзина</h1>
            <p>Корзина пуста.</p>
            <Link to="/catalog">Перейти в каталог</Link>
        </main>
        );
    }

    const total = cart.reduce((sum, entry) => {
        const p = byId.get(entry.productId);
        return p ? sum + p.price * entry.quantity : sum;
    }, 0);

    return (
        <main>
            <h1>Корзина</h1>
            <ul>
                {cart.map((entry) => {
                    const p = byId.get(entry.productId);
                    return (
                        <li key={entry.productId} className="cart-line" data-testid="cart-item">
                            {p ? (
                                <>
                                <Link to={`/product/${p.slug}`}>{p.name}</Link>
                                <span>{p.price} ₽</span>
                                <input
                                    className="cart-qty"
                                    data-testid="cart-item-qty"
                                    type="number"
                                    min={1}
                                    value={entry.quantity}
                                    onChange={(e) => {
                                    const n = Number(e.target.value);
                                    if (Number.isFinite(n) && n >= 1) {
                                        setQuantity(entry.productId, n);
                                        window.dispatchEvent(new Event("cart-updated"));
                                        setProducts([...products]);
                                    }
                                    }}
                                />
                                </>
                            ) : (
                                <span>Товар недоступен</span>
                            )}
                            <button
                                className="cart-remove"
                                data-testid="cart-item-remove"
                                type="button"
                                onClick={() => {
                                removeFromCart(entry.productId);
                                window.dispatchEvent(new Event("cart-updated"));
                                setProducts([...products]);
                                }}
                            >
                                Удалить
                            </button>
                        </li>
                    );
                })}
            </ul>
            <p className="cart-total" data-testid="cart-total">Итого: {total} ₽</p>
            <Link className="button" data-testid="cart-checkout" to="/checkout">Оформить заказ</Link>
        </main>
    );
}