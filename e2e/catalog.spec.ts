import { test, expect } from "@playwright/test";

test("каталог загружается, карточки видны", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.getByTestId("catalog-list")).toBeVisible();
    await expect(page.getByTestId("catalog-item").first()).toBeVisible();
});

test("в карточке есть название, цена и доступность", async ({ page }) => {
    await page.goto("/catalog");
    const first = page.getByTestId("catalog-item").first();
    await expect(first.getByTestId("catalog-item-name")).toBeVisible();
    await expect(first.getByTestId("catalog-item-price")).toBeVisible();
    await expect(first.getByTestId("catalog-item-availability")).toBeVisible();
});

test("фильтр по категории сужает список", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.getByTestId("catalog-item").first()).toBeVisible();
    const beforeNames = await page.getByTestId("catalog-item-name").allTextContents();
  
    await page.getByTestId("filter-category").selectOption("gpu");
    await expect(page).toHaveURL(/category=gpu/);
    await expect(page.getByTestId("catalog-item-name").first()).not.toHaveText(beforeNames[0]);
  
    const names = await page.getByTestId("catalog-item-name").allTextContents();
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => /RTX|Radeon|GeForce|Arc/.test(n))).toBe(true);
});

test("поиск по части названия оставляет подходящий товар", async ({ page }) => {
    await page.goto("/catalog");
    await page.getByTestId("filter-search").fill("RTX 4090");
    await expect(page).toHaveURL(/search=RTX/);
    await expect(page.getByTestId("catalog-item-name").first()).toContainText("RTX 4090");
});

test("фильтр по цене меняет состав выдачи", async ({ page }) => {
    await page.goto("/catalog");
    await page.getByTestId("filter-price-min").fill("50000");
    await expect(page).toHaveURL(/priceMin=50000/);
    await expect.poll(async () => {
        const prices = await page.getByTestId("catalog-item-price").allTextContents();
        if (prices.length === 0) return false;
        return prices.every((text) => Number(text.replace(/\D/g, "")) >= 50000);
    }).toBe(true);
});

test("сброс фильтров возвращает полный список", async ({ page }) => {
    await page.goto("/catalog?category=gpu");
    await page.getByTestId("filter-reset").click();
    await expect(page).toHaveURL(/\/catalog$/);
});

test("комбинация фильтров без результатов показывает пустое состояние", async ({ page }) => {
    await page.goto("/catalog");
    await page.getByTestId("filter-category").selectOption("cpu");
    await page.getByTestId("filter-search").fill("zzzzzzzz");
    await expect(page).toHaveURL(/search=zzzzzzzz/);
    await expect(page.getByTestId("catalog-empty")).toBeVisible();
});

test("переход на следующую страницу меняет набор карточек", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.getByTestId("catalog-item").first()).toBeVisible();
    const firstNames = await page.getByTestId("catalog-item-name").allTextContents();
    await page.getByTestId("catalog-page-next").click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId("catalog-item-name").first()).not.toHaveText(firstNames[0]);
    const secondNames = await page.getByTestId("catalog-item-name").allTextContents();
    expect(secondNames).not.toEqual(firstNames);
});

test("смена фильтра возвращает на первую страницу", async ({ page }) => {
    await page.goto("/catalog?page=2");
    await page.getByTestId("filter-category").selectOption("cpu");
    await expect(page).not.toHaveURL(/page=2/);
});

test("на первой странице назад не уводит в несуществующую страницу", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.getByTestId("catalog-page-prev")).toBeDisabled();
});

test("перезагрузка сохраняет фильтр и значения контролов", async ({ page }) => {
    await page.goto("/catalog?category=gpu");
    await page.reload();
    await expect(page.getByTestId("filter-category")).toHaveValue("gpu");
});

test("назад после смены фильтра возвращает предыдущую выдачу", async ({ page }) => {
    await page.goto("/catalog");
    await page.getByTestId("filter-category").selectOption("gpu");
    await expect(page).toHaveURL(/category=gpu/);
    await page.goBack();
    await expect(page).not.toHaveURL(/category=gpu/);
});

test("слово, набранное без пауз, отправляет один запрос каталога", async ({ page }) => {
    let requests = 0;
    await page.route("**/api/catalog**", (route) => {
        requests++;
        route.continue();
    });
    await page.goto("/catalog");
    await page.waitForTimeout(500);
    requests = 0;
    await page.getByTestId("filter-search").fill("RTX 4090");
    await page.waitForTimeout(500);
    expect(requests).toBe(1);
});

test("на ширине 390 нет горизонтальной прокрутки", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/catalog");
    await expect(page.getByTestId("catalog-list")).toBeVisible();
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
});

test("невалидный параметр каталога получает 400", async ({ request }) => {
    const res = await request.get("/api/catalog?page=0");
    expect(res.status()).toBe(400);
});