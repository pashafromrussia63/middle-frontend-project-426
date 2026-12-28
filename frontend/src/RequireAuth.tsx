import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "./auth";

export function RequireAuth({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    if (loading) return <p>Загрузка…</p>;
    if (!user) return <Navigate to="/signin" replace />;
    
    return <>{children}</>;
}