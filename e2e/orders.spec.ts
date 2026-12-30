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

async function productBySlug(page: Page, slug: string): Promise<{ id: number; price: number; available: boolean }> {
    const res = await page.request.get("/api/products");
    const list = (await res.json()) as { id: number; slug: string; price: number; available: boolean }[];
    const p = list.find((x) => x.slug === slug);
    if (!p) throw new Error(`product ${slug} not found`);
    return p;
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
    const product = await productBySlug(page, "cpu-2");
    const res = await page.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [{ productId: product.id, quantity: 2 }],
        total: 1,
        },
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.total).toBe(product.price * 2);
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

test("заказ с недоступным товаром отклоняется целиком с 409", async ({ page }) => {
    await signup(page, uniqueEmail());
    const available = await productBySlug(page, "cpu-2");
    const unavailable = await productBySlug(page, "cpu-5");
    expect(unavailable.available).toBe(false);
    const res = await page.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [
            { productId: available.id, quantity: 1 },
            { productId: unavailable.id, quantity: 1 },
        ],
        },
    });
    expect(res.status()).toBe(409);
    const body = await res.json();
    expect(body.code).toBe("order_rejected");
    expect(Array.isArray(body.problems)).toBe(true);
    expect(body.problems.some((p: { productId: number }) => p.productId === unavailable.id)).toBe(true);
});

test("в личном кабинете видны только свои заказы", async ({ browser }) => {
    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await signup(pageA, uniqueEmail("a"));
    const product = await productBySlug(pageA, "cpu-2");
    await pageA.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "A",
        phone: "+70000000001",
        items: [{ productId: product.id, quantity: 1 }],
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
    const product = await productBySlug(page, "cpu-2");
    await page.request.post("/api/orders", {
        data: {
        deliveryMethod: "pickup",
        recipientName: "Ivan",
        phone: "+79991234567",
        items: [{ productId: product.id, quantity: 2 }],
        },
    });
    await page.goto("/account");
    await expect(page.getByTestId("account-order-item")).toHaveCount(1);
    await expect(page.getByTestId("account-order-line")).toHaveCount(1);
    await expect(page.getByTestId("account-order-line-qty")).toHaveText("2");
    await expect(page.getByTestId("account-order-line-price")).toHaveText(String(product.price));
    await expect(page.getByTestId("order-total")).toContainText(String(product.price * 2));
    await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "paid");
});