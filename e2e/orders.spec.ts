import { test, expect, type Page } from "@playwright/test";

const PASSWORD = "password123";

function uniqueEmail(prefix = "order"): string {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

async function signup(page: Page, email: string) {
    await page.goto("/signup");
    await page.getByTestId("auth-email").fill(email);
    await page.getByTestId("auth-password").fill(PASSWORD);
    await page.getByTestId("auth-submit").click();
    await expect(page.getByTestId("nav-account")).toBeVisible();
}

async function addToCart(page: Page, slug: string) {
    await page.goto(`/product/${slug}`);
    await page.getByTestId("product-add-to-cart").click();
}

async function goToCheckout(page: Page) {
    await page.goto("/checkout");
    await expect(page.getByTestId("checkout-form")).toBeVisible();
}

test("неавторизованный пользователь не может оформить заказ", async ({ page }) => {
    await page.goto("/product/cpu-2");
    await page.getByTestId("product-add-to-cart").click();
    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/signin$/);
});

test("авторизованный пользователь оформляет заказ и видит страницу успеха", async ({ page }) => {
    await signup(page, uniqueEmail());
    await addToCart(page, "cpu-2");
    await goToCheckout(page);
    await page.getByTestId("checkout-method").selectOption("pickup");
    await page.getByTestId("checkout-name").fill("Ivan");
    await page.getByTestId("checkout-phone").fill("+79991234567");
    await page.getByTestId("checkout-submit").click();
    await expect(page.getByTestId("order-success")).toBeVisible();
    await expect(page.getByTestId("order-total")).toContainText("11500");
});

test("пустую корзину оформить нельзя", async ({ page }) => {
    await signup(page, uniqueEmail());
    await page.goto("/cart");
    await expect(page.getByTestId("cart-empty")).toBeVisible();
    await expect(page.getByTestId("cart-checkout")).toHaveCount(0);
});

test("итоговая сумма заказа считается по актуальным ценам, не по клиентским", async ({ page }) => {
    await signup(page, uniqueEmail());
    await addToCart(page, "cpu-2");
    const cookieRes = await page.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [{ productId: 65, quantity: 2 }],
        total: 1,
        },
    });
    expect(cookieRes.status()).toBe(201);
    const order = await cookieRes.json();
    expect(order.total).toBe(23000);
});

test("адрес обязателен при доставке, при самовывозе не запрашивается", async ({ page }) => {
    await signup(page, uniqueEmail());
    await addToCart(page, "cpu-2");
    await goToCheckout(page);
    await page.getByTestId("checkout-method").selectOption("delivery");
    await expect(page.getByTestId("checkout-address")).toBeVisible();
    await page.getByTestId("checkout-method").selectOption("pickup");
    await expect(page.getByTestId("checkout-address")).toHaveCount(0);
});

test("заказ с недоступным товаром отклоняется целиком", async ({ page }) => {
    await signup(page, uniqueEmail());
    const res = await page.request.post("/api/orders", {
      data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [
          { productId: 65, quantity: 1 },
          { productId: 68, quantity: 1 },
        ],
      },
    });
    expect(res.status()).toBe(409);
    const body = await res.json();
    expect(body.code).toBe("order_rejected");
    expect(Array.isArray(body.problems)).toBe(true);
    expect(body.problems.some((p: { productId: number }) => p.productId === 68)).toBe(true);
});

test("в личном кабинете видны только свои заказы", async ({ browser }) => {
    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await signup(pageA, uniqueEmail("a"));
    await pageA.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "A",
        phone: "+70000000001",
        items: [{ productId: 65, quantity: 1 }],
        },
    });
    await pageA.goto("/account");
    await expect(pageA.getByTestId("account-order-item")).toHaveCount(1);

    const ctxB = await browser.newContext();
    const pageB = await ctxB.newPage();
    await signup(pageB, uniqueEmail("b"));
    await pageB.goto("/account");
    await expect(pageB.getByTestId("account-orders-empty")).toBeVisible();
    await expect(pageB.getByTestId("account-order-item")).toHaveCount(0);

    await ctxA.close();
    await ctxB.close();
});

test("открытый заказ показывает состав, количество, цены и итог", async ({ page }) => {
    await signup(page, uniqueEmail());
    await page.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [{ productId: 65, quantity: 2 }],
        },
    });
    await page.goto("/account");
    await expect(page.getByTestId("account-order-item")).toHaveCount(1);
    await expect(page.getByTestId("account-order-line")).toHaveCount(1);
    await expect(page.getByTestId("account-order-line-qty")).toHaveText("2");
    await expect(page.getByTestId("account-order-line-price")).toHaveText("11500");
    await expect(page.getByTestId("order-total")).toContainText("23000");
    await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "paid");
});