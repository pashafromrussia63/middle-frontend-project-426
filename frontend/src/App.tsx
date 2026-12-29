import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import { RequireAuth } from "./RequireAuth";
import { SignupPage } from "./pages/SignupPage";
import { SigninPage } from "./pages/SigninPage";
import { AccountPage } from "./pages/AccountPage";
import { HomePage } from "./pages/HomePage";
import { CatalogPage } from "./pages/CatalogPage";
import { ProductPage } from "./pages/ProductPage";

function Nav() {
  const { user, signout } = useAuth();
  return (
    <nav>
      <Link to="/">Главная</Link>{" "}
      <Link data-testid="nav-catalog" to="/catalog">Каталог</Link>{" "}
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
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signin" element={<SigninPage />} />
        <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
      </Routes>
    </>
  );
}