import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { App } from '../App/App';
import AuthPage from '../../pages/AuthPage/AuthPage';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute';

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<AuthPage />} />

                <Route path="/register" element={<AuthPage />} />

                <Route
                    path="/"
                    element={<Navigate to="/editor" replace />}
                />

                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <App />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;