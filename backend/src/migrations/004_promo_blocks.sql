CREATE TABLE IF NOT EXISTS promo_blocks (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  text        TEXT NOT NULL,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS promo_blocks_product_uniq
  ON promo_blocks (product_id);