import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { addToCart } from "../cart";

interface Product {
    id: number;
    slug: string;
    name: string;
    price: number;
    description?: string;
    image_url?: string | null;
    available?: boolean;
}

export function ProductPage() {
    const { slug } = useParams<{ slug: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/products/${slug}`, { credentials: "include" })
        .then(async (r) => {
            if (!r.ok) throw new Error("Товар не найден");
            return (await r.json()) as Product;
        })
        .then((d) => { if (!cancelled) setProduct(d); })
        .catch((e: Error) => { if (!cancelled) setError(e.message); });
        return () => { cancelled = true; };
    }, [slug]);

    if (error) return <main><p role="alert">{error}</p></main>;
    if (!product) return <main><p>Загрузка…</p></main>;

    const available = product.available !== false;

    return (
        <main className="product" data-testid="product-page">
            <h1 data-testid="product-name">{product.name}</h1>
            {product.image_url ? (
                <img src={product.image_url} alt={product.name} />
            ) : (
                <div className="product-image-placeholder">Нет изображения</div>
            )}
            {product.description && (
                <p data-testid="product-description">{product.description}</p>
            )}
            <p data-testid="product-price">{product.price} ₽</p>
            <p data-available={available ? "true" : "false"}>
                {available ? "В наличии" : "Нет в наличии"}
            </p>
            <button
                className="button"
                data-testid="product-add-to-cart"
                type="button"
                disabled={!available}
                onClick={() => {
                addToCart(product.id);
                window.dispatchEvent(new Event("cart-updated"));
                }}
            >
                В корзину
            </button>
        </main>
    );
}