import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchCatalog, type CatalogResponse } from "../api";

const PAGE_SIZE = 12;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const urlCategory = searchParams.get("category") ?? "";
  const urlPriceMin = searchParams.get("priceMin") ?? "";
  const urlPriceMax = searchParams.get("priceMax") ?? "";
  const urlAvailable = searchParams.get("available") === "true";
  const urlSearch = searchParams.get("search") ?? "";

  const [category, setCategory] = useState(urlCategory);
  const [priceMin, setPriceMin] = useState(urlPriceMin);
  const [priceMax, setPriceMax] = useState(urlPriceMax);
  const [available, setAvailable] = useState(urlAvailable);
  const [search, setSearch] = useState(urlSearch);

  useEffect(() => { setCategory(urlCategory); }, [urlCategory]);
  useEffect(() => { setPriceMin(urlPriceMin); }, [urlPriceMin]);
  useEffect(() => { setPriceMax(urlPriceMax); }, [urlPriceMax]);
  useEffect(() => { setAvailable(urlAvailable); }, [urlAvailable]);
  useEffect(() => { setSearch(urlSearch); }, [urlSearch]);

  const updateParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams);
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      setSearchParams(next, { replace: false });
    },
    [searchParams, setSearchParams],
  );

  // Debounced search → URL (300ms after last keystroke).
  const searchDebounce = useRef<number | null>(null);
  useEffect(() => {
    if (search === urlSearch) return;
    if (searchDebounce.current !== null) window.clearTimeout(searchDebounce.current);
    searchDebounce.current = window.setTimeout(() => {
      updateParams({ search: search || undefined, page: "1" });
    }, 300);
    return () => {
      if (searchDebounce.current !== null) window.clearTimeout(searchDebounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const queryKey = searchParams.toString();

  // Fetch on URL change; cancel stale request.
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("page", searchParams.get("page") ?? "1");
    params.set("pageSize", String(PAGE_SIZE));
    const controller = new AbortController();
    setError(null);
    fetchCatalog(params, controller.signal)
      .then((d) => setData(d))
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Ошибка загрузки");
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const categories = data?.categories ?? [];
  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const currentPage = Number(searchParams.get("page") ?? "1");

  function onCategoryChange(value: string) {
    setCategory(value);
    updateParams({ category: value || undefined, page: "1" });
  }
  function onPriceMinChange(value: string) {
    setPriceMin(value);
    updateParams({ priceMin: value || undefined, page: "1" });
  }
  function onPriceMaxChange(value: string) {
    setPriceMax(value);
    updateParams({ priceMax: value || undefined, page: "1" });
  }
  function onAvailableChange(checked: boolean) {
    setAvailable(checked);
    updateParams({ available: checked ? "true" : undefined, page: "1" });
  }
  function onReset() {
    setCategory(""); setPriceMin(""); setPriceMax(""); setAvailable(false); setSearch("");
    setSearchParams(new URLSearchParams(), { replace: false });
  }
  function goPage(n: number) {
    if (n < 1 || n > totalPages) return;
    updateParams({ page: String(n) });
  }

  const empty = data !== null && items.length === 0;

  return (
    <main className="catalog">
      <h1>Каталог</h1>
      <div className="catalog-layout">
        <aside data-testid="catalog-filters" className="catalog-filters">
          <label>
            Категория
            <select
              data-testid="filter-category"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </label>

          <label>
            Цена от
            <input
              data-testid="filter-price-min"
              type="number"
              min={0}
              value={priceMin}
              onChange={(e) => onPriceMinChange(e.target.value)}
            />
          </label>

          <label>
            Цена до
            <input
              data-testid="filter-price-max"
              type="number"
              min={0}
              value={priceMax}
              onChange={(e) => onPriceMaxChange(e.target.value)}
            />
          </label>

          <label>
            <input
              data-testid="filter-available"
              type="checkbox"
              checked={available}
              onChange={(e) => onAvailableChange(e.target.checked)}
            />
            Только в наличии
          </label>

          <label>
            Поиск
            <input
              data-testid="filter-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <button data-testid="filter-reset" type="button" onClick={onReset}>
            Сбросить фильтры
          </button>
        </aside>

        <section className="catalog-content">
          {error && <p role="alert">{error}</p>}
          {empty ? (
            <p data-testid="catalog-empty">Ничего не найдено</p>
          ) : (
            <div data-testid="catalog-list" className="catalog-list">
              {items.map((p) => (
                <article
                  key={p.id}
                  data-testid="catalog-item"
                  className="catalog-item"
                >
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} />
                  ) : (
                    <div className="catalog-item-placeholder">Нет изображения</div>
                  )}
                  <h2>
                    <Link
                      data-testid="catalog-item-name"
                      to={`/product/${p.slug}`}
                    >
                      {p.name}
                    </Link>
                  </h2>
                  <p className="catalog-item-description">{p.description}</p>
                  <p data-testid="catalog-item-price">{p.price} ₽</p>
                  <p
                    data-testid="catalog-item-availability"
                    data-available={p.available ? "true" : "false"}
                  >
                    {p.available ? "В наличии" : "Нет в наличии"}
                  </p>
                </article>
              ))}
            </div>
          )}

          <div data-testid="catalog-pagination" className="catalog-pagination">
            <button
              data-testid="catalog-page-prev"
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goPage(currentPage - 1)}
            >
              Назад
            </button>
            <span>
              Страница {currentPage} из {totalPages}
            </span>
            <button
              data-testid="catalog-page-next"
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => goPage(currentPage + 1)}
            >
              Вперёд
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}