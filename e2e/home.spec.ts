import { test, expect } from "@playwright/test";

test("главная открывается и показывает промо-блоки", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("home-promo")).toBeVisible();
  const items = page.getByTestId("home-promo-item");
  await expect(items.first()).toBeVisible();
  expect(await items.count()).toBeGreaterThanOrEqual(2);
});

test("клик по промо-блоку открывает страницу его товара", async ({ page }) => {
  await page.goto("/");
  const promo = page.getByTestId("home-promo-item").first();
  await promo.click();
  await expect(page).toHaveURL(/\/product\/.+/);
});

test("из главной открывается каталог по ссылке в шапке", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("nav-catalog").click();
  await expect(page).toHaveURL(/\/catalog$/);
});