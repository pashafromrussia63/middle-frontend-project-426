import { test, expect } from "@playwright/test";

test("карточка товара открывается и показывает название, цену и описание", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await expect(page.getByTestId("product-name")).toHaveText("Intel Core i5-12400F");
    await expect(page.getByTestId("product-price")).toContainText("11500");
    await expect(page.getByTestId("product-description")).toBeVisible();
});

test("товар добавляется в корзину и появляется в ней", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await page.getByTestId("product-add-to-cart").click();
    await page.getByTestId("nav-cart").click();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
    await expect(page.getByTestId("cart-item")).toContainText("Intel Core i5-12400F");
});

test("количество позиции меняется, итог пересчитывается", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await page.getByTestId("product-add-to-cart").click();
    await page.getByTestId("nav-cart").click();
    await page.getByTestId("cart-item-qty").fill("3");
    await expect(page.getByTestId("cart-total")).toContainText("34500");
});

test("позиция удаляется из корзины", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await page.getByTestId("product-add-to-cart").click();
    await page.getByTestId("nav-cart").click();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
    await page.getByTestId("cart-item-remove").click();
    await expect(page.getByTestId("cart-empty")).toBeVisible();
});

test("состав корзины сохраняется после перезагрузки", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await page.getByTestId("product-add-to-cart").click();
    await page.getByTestId("nav-cart").click();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
    await page.reload();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
});

test("недоступный товар в корзину не добавляется", async ({ page }) => {
    await page.goto("/product/cpu-5");
    await expect(page.getByTestId("product-name")).toBeVisible();
    await expect(page.getByTestId("product-add-to-cart")).toBeDisabled();
    await page.getByTestId("nav-cart").click();
    await expect(page.getByTestId("cart-empty")).toBeVisible();
});

test("пустая корзина показывает состояние и не пускает к оформлению", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByTestId("cart-empty")).toBeVisible();
    await expect(page.getByTestId("cart-checkout")).toHaveCount(0);
});