import { test, expect, type Page } from "@playwright/test";

const PASSWORD = "password123";

function uniqueEmail(prefix = "user"): string {
    const stamp = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${stamp}-${rand}@example.com`;
}

async function signup(page: Page, email: string, password = PASSWORD) {
    await page.goto("/signup");
    await page.getByTestId("auth-email").fill(email);
    await page.getByTestId("auth-password").fill(password);
    await page.getByTestId("auth-submit").click();
}

async function signin(page: Page, email: string, password = PASSWORD) {
    await page.goto("/signin");
    await page.getByTestId("auth-email").fill(email);
    await page.getByTestId("auth-password").fill(password);
    await page.getByTestId("auth-submit").click();
}

test("новый пользователь регистрируется и оказывается авторизован", async ({ page }) => {
    const email = uniqueEmail("signup");
    await signup(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();
    await expect(page.getByTestId("nav-signout")).toBeVisible();
    await expect(page.getByTestId("account-email")).toHaveText(email);
});

test("зарегистрированный пользователь входит по email и паролю", async ({ page }) => {
    const email = uniqueEmail("signin");
    await signup(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();

    await page.getByTestId("nav-signout").click();
    await expect(page.getByTestId("nav-signin")).toBeVisible();

    await signin(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();
});

test("авторизованный пользователь выходит, и личный раздел недоступен", async ({ page }) => {
    const email = uniqueEmail("signout");
    await signup(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();

    await page.getByTestId("nav-signout").click();
    await expect(page.getByTestId("nav-signin")).toBeVisible();
    await expect(page.getByTestId("nav-account")).toHaveCount(0);

    await page.goto("/account");
    await expect(page).toHaveURL(/\/signin$/);
    await expect(page.getByTestId("account-page")).toHaveCount(0);
});

test("регистрация с занятым email отклоняется с понятным сообщением", async ({ page }) => {
    const email = uniqueEmail("taken");
    await signup(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();
    await page.getByTestId("nav-signout").click();

    await signup(page, email);
    await expect(page.getByTestId("auth-error")).toBeVisible();
    await expect(page.getByTestId("auth-error")).toContainText(/уже зарегистрирован/i);
    await expect(page.getByTestId("nav-account")).toHaveCount(0);
});

test("вход с неверным паролем отклоняется с понятным сообщением", async ({ page }) => {
    const email = uniqueEmail("wrongpw");
    await signup(page, email);
    await page.getByTestId("nav-signout").click();

    await signin(page, email, "definitely-wrong-password");
    await expect(page.getByTestId("auth-error")).toBeVisible();
    await expect(page.getByTestId("auth-error")).toContainText(/неверн/i);
    await expect(page.getByTestId("nav-account")).toHaveCount(0);
});

test("после перезагрузки страницы пользователь остаётся авторизованным", async ({ page }) => {
    const email = uniqueEmail("reload");
    await signup(page, email);
    await expect(page.getByTestId("nav-account")).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("nav-account")).toBeVisible();
    await expect(page.getByTestId("account-email")).toHaveText(email);
});

test("неавторизованный посетитель не попадает на защищённую страницу по прямому адресу", async ({
  browser,
}) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("/account");
    await expect(page).toHaveURL(/\/signin$/);
    await expect(page.getByTestId("account-page")).toHaveCount(0);
    await expect(page.getByTestId("auth-submit")).toBeVisible();

    await context.close();
});