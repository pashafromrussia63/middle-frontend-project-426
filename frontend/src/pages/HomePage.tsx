import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface PromoProduct {
  id: number;
  slug: string;
  name: string;
  price: number;
}

interface PromoBlock {
  id: number;
  title: string;
  text: string;
  product: PromoProduct;
}

export function HomePage() {
  const [promos, setPromos] = useState<PromoBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/promo-blocks", { credentials: "include" })
      .then((r) => r.json() as Promise<{ items: PromoBlock[] }>)
      .then((d) => {
        if (!cancelled) setPromos(d.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setPromos([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <h1>Магазин</h1>
      <p>Комплектующие для ПК.</p>
      <p>
        <Link to="/catalog">Перейти в каталог</Link>
      </p>

      {loading ? (
        <p>Загрузка…</p>
      ) : promos.length === 0 ? (
        <p>Сейчас нет активных предложений.</p>
      ) : (
        <section className="promo" data-testid="home-promo">
          {promos.map((p) => (
            <Link
              key={p.id}
              className="promo-card"
              data-testid="home-promo-item"
              to={`/product/${p.product.slug}`}
            >
              <h2>{p.title}</h2>
              <p>{p.text}</p>
              <p>{p.product.name} — {p.product.price} ₽</p>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}