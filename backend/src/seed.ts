import { pool } from "./db.js";

const CATEGORIES = [
  { slug: "cpu", name: "Процессоры" },
  { slug: "gpu", name: "Видеокарты" },
  { slug: "ram", name: "Оперативная память" },
];

const PRODUCTS = [
  // cpu
  { slug: "cpu-1", category: "cpu", name: "Intel Core i3-12100F", description: "4 ядра, 8 потоков", price: 6500, imageUrl: null, available: true },
  { slug: "cpu-2", category: "cpu", name: "Intel Core i5-12400F", description: "6 ядер, 12 потоков", price: 11500, imageUrl: "https://picsum.photos/seed/cpu2/400/300", available: true },
  { slug: "cpu-3", category: "cpu", name: "AMD Ryzen 5 5600", description: "6 ядер, 12 потоков", price: 9800, imageUrl: "https://picsum.photos/seed/cpu3/400/300", available: true },
  { slug: "cpu-4", category: "cpu", name: "AMD Ryzen 7 5800X3D", description: "8 ядер, 16 потоков", price: 24000, imageUrl: "https://picsum.photos/seed/cpu4/400/300", available: true },
  { slug: "cpu-5", category: "cpu", name: "Intel Core i9-13900K", description: "24 ядра, 32 потока", price: 52000, imageUrl: "https://picsum.photos/seed/cpu5/400/300", available: false },
  { slug: "cpu-6", category: "cpu", name: "AMD Ryzen 3 4100", description: "4 ядра, 8 потоков", price: 4500, imageUrl: null, available: true },
  { slug: "cpu-7", category: "cpu", name: "Intel Core i7-13700K", description: "16 ядер, 24 потока", price: 34000, imageUrl: "https://picsum.photos/seed/cpu7/400/300", available: true },
  { slug: "cpu-8", category: "cpu", name: "AMD Ryzen 9 7950X", description: "16 ядер, 32 потока", price: 58000, imageUrl: "https://picsum.photos/seed/cpu8/400/300", available: true },
  { slug: "cpu-9", category: "cpu", name: "Intel Core i5-13600K", description: "14 ядер, 20 потоков", price: 27000, imageUrl: "https://picsum.photos/seed/cpu9/400/300", available: true },
  { slug: "cpu-10", category: "cpu", name: "AMD Ryzen 5 7600", description: "6 ядер, 12 потоков", price: 21000, imageUrl: "https://picsum.photos/seed/cpu10/400/300", available: true },
  { slug: "cpu-11", category: "cpu", name: "Intel Celeron G6900", description: "2 ядра, 2 потока", price: 3200, imageUrl: null, available: false },
  { slug: "cpu-12", category: "cpu", name: "AMD Athlon 3000G", description: "2 ядра, 4 потока", price: 2900, imageUrl: "https://picsum.photos/seed/cpu12/400/300", available: true },
  { slug: "cpu-13", category: "cpu", name: "Intel Core i7-12700K", description: "12 ядер, 20 потоков", price: 28000, imageUrl: "https://picsum.photos/seed/cpu13/400/300", available: true },
  { slug: "cpu-14", category: "cpu", name: "AMD Ryzen 7 7700X", description: "8 ядер, 16 потоков", price: 29000, imageUrl: "https://picsum.photos/seed/cpu14/400/300", available: true },
  { slug: "cpu-15", category: "cpu", name: "Intel Core i9-12900K", description: "16 ядер, 24 потока", price: 39000, imageUrl: "https://picsum.photos/seed/cpu15/400/300", available: true },
  { slug: "cpu-16", category: "cpu", name: "AMD Ryzen 9 5950X", description: "16 ядер, 32 потока", price: 42000, imageUrl: "https://picsum.photos/seed/cpu16/400/300", available: true },
  { slug: "cpu-17", category: "cpu", name: "Intel Pentium Gold G7400", description: "2 ядра, 4 потока", price: 5800, imageUrl: "https://picsum.photos/seed/cpu17/400/300", available: false },
  { slug: "cpu-18", category: "cpu", name: "AMD Ryzen 5 4500", description: "6 ядер, 12 потоков", price: 7200, imageUrl: "https://picsum.photos/seed/cpu18/400/300", available: true },
  // gpu
  { slug: "gpu-1", category: "gpu", name: "NVIDIA GeForce RTX 4060", description: "8 GB GDDR6", price: 32000, imageUrl: "https://picsum.photos/seed/gpu1/400/300", available: true },
  { slug: "gpu-2", category: "gpu", name: "NVIDIA GeForce RTX 4070", description: "12 GB GDDR6X", price: 62000, imageUrl: "https://picsum.photos/seed/gpu2/400/300", available: true },
  { slug: "gpu-3", category: "gpu", name: "NVIDIA GeForce RTX 4080", description: "16 GB GDDR6X", price: 110000, imageUrl: "https://picsum.photos/seed/gpu3/400/300", available: false },
  { slug: "gpu-4", category: "gpu", name: "AMD Radeon RX 7600", description: "8 GB GDDR6", price: 26000, imageUrl: "https://picsum.photos/seed/gpu4/400/300", available: true },
  { slug: "gpu-5", category: "gpu", name: "AMD Radeon RX 7800 XT", description: "16 GB GDDR6", price: 58000, imageUrl: "https://picsum.photos/seed/gpu5/400/300", available: true },
  { slug: "gpu-6", category: "gpu", name: "NVIDIA GeForce GTX 1650", description: "4 GB GDDR5", price: 12000, imageUrl: null, available: true },
  { slug: "gpu-7", category: "gpu", name: "NVIDIA GeForce RTX 4090", description: "24 GB GDDR6X", price: 185000, imageUrl: "https://picsum.photos/seed/gpu7/400/300", available: true },
  { slug: "gpu-8", category: "gpu", name: "AMD Radeon RX 6600", description: "8 GB GDDR6", price: 19000, imageUrl: "https://picsum.photos/seed/gpu8/400/300", available: true },
  { slug: "gpu-9", category: "gpu", name: "NVIDIA GeForce RTX 3060", description: "12 GB GDDR6", price: 25000, imageUrl: "https://picsum.photos/seed/gpu9/400/300", available: true },
  { slug: "gpu-10", category: "gpu", name: "AMD Radeon RX 7900 XTX", description: "24 GB GDDR6", price: 105000, imageUrl: "https://picsum.photos/seed/gpu10/400/300", available: false },
  { slug: "gpu-11", category: "gpu", name: "NVIDIA GeForce RTX 3050", description: "8 GB GDDR6", price: 18000, imageUrl: "https://picsum.photos/seed/gpu11/400/300", available: true },
  { slug: "gpu-12", category: "gpu", name: "Intel Arc A750", description: "8 GB GDDR6", price: 21000, imageUrl: "https://picsum.photos/seed/gpu12/400/300", available: true },
  { slug: "gpu-13", category: "gpu", name: "NVIDIA GeForce RTX 4060 Ti", description: "16 GB GDDR6", price: 45000, imageUrl: "https://picsum.photos/seed/gpu13/400/300", available: true },
  { slug: "gpu-14", category: "gpu", name: "AMD Radeon RX 7700 XT", description: "12 GB GDDR6", price: 44000, imageUrl: "https://picsum.photos/seed/gpu14/400/300", available: true },
  { slug: "gpu-15", category: "gpu", name: "NVIDIA GeForce RTX 4070 Ti", description: "12 GB GDDR6X", price: 78000, imageUrl: "https://picsum.photos/seed/gpu15/400/300", available: true },
  { slug: "gpu-16", category: "gpu", name: "AMD Radeon RX 6700 XT", description: "12 GB GDDR6", price: 30000, imageUrl: "https://picsum.photos/seed/gpu16/400/300", available: false },
  { slug: "gpu-17", category: "gpu", name: "NVIDIA GeForce GTX 1660 Super", description: "6 GB GDDR6", price: 15000, imageUrl: "https://picsum.photos/seed/gpu17/400/300", available: true },
  { slug: "gpu-18", category: "gpu", name: "AMD Radeon RX 6500 XT", description: "4 GB GDDR6", price: 11000, imageUrl: "https://picsum.photos/seed/gpu18/400/300", available: true },
  // ram
  { slug: "ram-1", category: "ram", name: "Kingston FURY 16 GB DDR4", description: "2x8 GB, 3200 MHz", price: 4200, imageUrl: "https://picsum.photos/seed/ram1/400/300", available: true },
  { slug: "ram-2", category: "ram", name: "Corsair Vengeance 32 GB DDR4", description: "2x16 GB, 3600 MHz", price: 8500, imageUrl: "https://picsum.photos/seed/ram2/400/300", available: true },
  { slug: "ram-3", category: "ram", name: "G.Skill Trident Z 32 GB DDR5", description: "2x16 GB, 6000 MHz", price: 14000, imageUrl: "https://picsum.photos/seed/ram3/400/300", available: true },
  { slug: "ram-4", category: "ram", name: "Kingston FURY 16 GB DDR5", description: "1x16 GB, 5200 MHz", price: 6500, imageUrl: null, available: true },
  { slug: "ram-5", category: "ram", name: "Corsair Vengeance 64 GB DDR5", description: "2x32 GB, 5600 MHz", price: 24000, imageUrl: "https://picsum.photos/seed/ram5/400/300", available: false },
  { slug: "ram-6", category: "ram", name: "Crucial 8 GB DDR4", description: "1x8 GB, 2666 MHz", price: 2200, imageUrl: "https://picsum.photos/seed/ram6/400/300", available: true },
  { slug: "ram-7", category: "ram", name: "Patriot Viper 16 GB DDR4", description: "2x8 GB, 3600 MHz", price: 4800, imageUrl: "https://picsum.photos/seed/ram7/400/300", available: true },
  { slug: "ram-8", category: "ram", name: "G.Skill Ripjaws 32 GB DDR4", description: "2x16 GB, 3200 MHz", price: 7800, imageUrl: "https://picsum.photos/seed/ram8/400/300", available: true },
  { slug: "ram-9", category: "ram", name: "TeamGroup T-Force 16 GB DDR5", description: "2x8 GB, 5200 MHz", price: 7200, imageUrl: "https://picsum.photos/seed/ram9/400/300", available: true },
  { slug: "ram-10", category: "ram", name: "Corsair Vengeance 16 GB DDR5", description: "1x16 GB, 5600 MHz", price: 6900, imageUrl: "https://picsum.photos/seed/ram10/400/300", available: true },
  { slug: "ram-11", category: "ram", name: "Kingston ValueRAM 8 GB DDR4", description: "1x8 GB, 3200 MHz", price: 1900, imageUrl: "https://picsum.photos/seed/ram11/400/300", available: true },
  { slug: "ram-12", category: "ram", name: "G.Skill Trident Z 64 GB DDR5", description: "2x32 GB, 6400 MHz", price: 30000, imageUrl: "https://picsum.photos/seed/ram12/400/300", available: true },
  { slug: "ram-13", category: "ram", name: "Crucial 32 GB DDR5", description: "2x16 GB, 4800 MHz", price: 11000, imageUrl: "https://picsum.photos/seed/ram13/400/300", available: false },
  { slug: "ram-14", category: "ram", name: "Patriot Viper 32 GB DDR5", description: "2x16 GB, 5600 MHz", price: 13500, imageUrl: "https://picsum.photos/seed/ram14/400/300", available: true },
  { slug: "ram-15", category: "ram", name: "TeamGroup Elite 16 GB DDR4", description: "2x8 GB, 2666 MHz", price: 3800, imageUrl: "https://picsum.photos/seed/ram15/400/300", available: true },
  { slug: "ram-16", category: "ram", name: "Kingston FURY 32 GB DDR5", description: "2x16 GB, 6000 MHz", price: 15000, imageUrl: "https://picsum.photos/seed/ram16/400/300", available: true },
  { slug: "ram-17", category: "ram", name: "Corsair Dominator 32 GB DDR5", description: "2x16 GB, 6400 MHz", price: 19000, imageUrl: "https://picsum.photos/seed/ram17/400/300", available: true },
  { slug: "ram-18", category: "ram", name: "Crucial 16 GB DDR4", description: "2x8 GB, 3200 MHz", price: 4000, imageUrl: null, available: true },
];

const PROMO_BLOCKS: { slug: string; title: string; text: string }[] = [
  {
    slug: "cpu-1",
    title: "Intel Core i3-12100F — старт без переплат",
    text: "4 ядра и 8 потоков для офисных задач и лёгких игр.",
  },
  {
    slug: "gpu-7",
    title: "NVIDIA GeForce RTX 4090 — максимум возможностей",
    text: "24 GB GDDR6X для 4K-гейминга и работы с графикой.",
  },
];

export async function seedCatalog(): Promise<void> {
  for (const c of CATEGORIES) {
    await pool.query(
      `INSERT INTO categories (slug, name)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name],
    );
  }

  const { rows: cats } = await pool.query<{ id: string; slug: string }>(
    "SELECT id, slug FROM categories",
  );
  const bySlug = new Map(cats.map((c) => [c.slug, c.id]));

  for (const p of PRODUCTS) {
    const categoryId = bySlug.get(p.category);
    await pool.query(
      `INSERT INTO products (slug, name, description, price, image_url, available, category_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         price = EXCLUDED.price,
         image_url = EXCLUDED.image_url,
         available = EXCLUDED.available,
         category_id = EXCLUDED.category_id`,
      [p.slug, p.name, p.description, p.price, p.imageUrl, p.available, categoryId],
    );
  }

  for (const block of PROMO_BLOCKS) {
    const { rows } = await pool.query<{ id: number }>(
      "SELECT id FROM products WHERE slug = $1 AND available = true",
      [block.slug],
    );
    if (!rows.length) continue;
    await pool.query(
      `INSERT INTO promo_blocks (title, text, product_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (product_id) DO NOTHING`,
      [block.title, block.text, rows[0].id],
    );
  }
}