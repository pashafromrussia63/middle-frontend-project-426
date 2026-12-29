export interface Category {
  id: string;
  slug: string;
  name: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  available: boolean;
  categoryId: string;
  categorySlug: string;
}

export interface CatalogResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Category[];
}

export async function fetchCatalog(params: URLSearchParams, signal?: AbortSignal): Promise<CatalogResponse> {
  const res = await fetch(`/api/catalog?${params.toString()}`, {
    credentials: "include",
    signal,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { message?: string }).message ?? "Ошибка загрузки каталога");
  }
  return data as CatalogResponse;
}