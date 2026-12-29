const KEY = "cart";

export interface CartEntry {
    productId: number;
    quantity: number;
}

export function readCart(): CartEntry[] {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
        (e): e is CartEntry =>
            e && typeof e === "object" &&
            typeof e.productId === "number" &&
            typeof e.quantity === "number" &&
            e.quantity > 0,
        );
    } catch {
        return [];
    }
}

function save(cart: CartEntry[]): void {
    localStorage.setItem(KEY, JSON.stringify(cart));
}

export function addToCart(productId: number): void {
    const cart = readCart();
    const existing = cart.find((e) => e.productId === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ productId, quantity: 1 });
    save(cart);
}

export function setQuantity(productId: number, quantity: number): void {
    let cart = readCart();
    if (quantity <= 0) cart = cart.filter((e) => e.productId !== productId);
    else {
        const e = cart.find((x) => x.productId === productId);
        if (e) {
            e.quantity = quantity;
        } else {
            cart.push({ productId, quantity });
        }
    }
    save(cart);
}

export function removeFromCart(productId: number): void {
    save(readCart().filter((e) => e.productId !== productId));
}