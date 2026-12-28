import { useAuth } from "../auth";

export function AccountPage() {
  const { user } = useAuth();
  return (
    <main data-testid="account-page">
      <h1>Личный кабинет</h1>
      {user && <p data-testid="account-email">{user.email}</p>}
    </main>
  );
}