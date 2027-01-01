import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { getToken } from '../../services/auth';

type ProtectedRouteProps = {
    children: ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const location = useLocation();

    if (!getToken()) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return <>{children}</>;
}

export default ProtectedRoute;