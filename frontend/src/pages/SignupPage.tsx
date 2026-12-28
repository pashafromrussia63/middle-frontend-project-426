import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export function SignupPage() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        try {
            await signup(email, password);
                navigate("/account", { replace: true });
            } catch (err) {
                setError(err instanceof Error ? err.message : "Ошибка регистрации");
            }
        }

    return (
        <main>
        <h1>Регистрация</h1>
        <form onSubmit={onSubmit} noValidate>
            <label>
                Email
                <input
                    data-testid="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </label>
            <label>
                Пароль
                <input
                    data-testid="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </label>
            <button data-testid="auth-submit" type="submit">Зарегистрироваться</button>
            {error && (
                <p data-testid="auth-error" role="alert">{error}</p>
            )}
        </form>
        <p>
            Уже есть аккаунт? <Link to="/signin">Войти</Link>
        </p>
        </main>
    );
}