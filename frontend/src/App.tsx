import { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import { RequireAuth } from "./RequireAuth";
import { readCart } from "./cart";
import { SignupPage } from "./pages/SignupPage";
import { SigninPage } from "./pages/SigninPage";
import { AccountPage } from "./pages/AccountPage";
import { HomePage } from "./pages/HomePage";
import { CatalogPage } from "./pages/CatalogPage";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderSuccessPage } from "./pages/OrderSuccessPage";

function Nav() {
    const { user, signout } = useAuth();
    const [count, setCount] = useState(() =>
        readCart().reduce((s, e) => s + e.quantity, 0),
    );

    useEffect(() => {
        const update = () =>
        setCount(readCart().reduce((s, e) => s + e.quantity, 0));
        window.addEventListener("cart-updated", update);
        window.addEventListener("storage", update);
        return () => {
        window.removeEventListener("cart-updated", update);
        window.removeEventListener("storage", update);
        };
    }, []);

    return (
        <nav>
        <Link to="/">Главная</Link>{" "}
        <Link data-testid="nav-catalog" to="/catalog">Каталог</Link>{" "}
        <Link data-testid="nav-cart" to="/cart">
            Корзина{count > 0 ? ` (${count})` : ""}
        </Link>{" "}
        {!user && (
            <>
            <Link data-testid="nav-signup" to="/signup">Регистрация</Link>{" "}
            <Link data-testid="nav-signin" to="/signin">Вход</Link>
            </>
        )}
        {user && (
            <>
            <Link data-testid="nav-account" to="/account">Личный кабинет</Link>{" "}
            <button
                data-testid="nav-signout"
                type="button"
                onClick={async () => { await signout(); }}
            >
                Выйти
            </button>
            </>
        )}
        </nav>
    );
}

export function App() {
    return (
        <>
        <Nav />
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="/order-success/:id" element={<RequireAuth><OrderSuccessPage /></RequireAuth>} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/signin" element={<SigninPage />} />
            <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
        </Routes>
        </>
    );
}