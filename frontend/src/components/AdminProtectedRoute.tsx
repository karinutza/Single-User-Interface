import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/hooks";

export default function AdminProtectedRoute() {
    const { user } = useAuth();

    // TODO: Replace with actual auth context when implemented
    // For now, checking if user role is 'admin'
    const isAdmin = user?.role === 'admin';

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
