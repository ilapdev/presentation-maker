import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from '../../pages/AuthPage/AuthPage';
import PresentationsPage from '../../pages/PresentationsPage/PresentationsPage';
import EditorPage from '../../pages/EditorPage/EditorPage';
import ViewPage from '../../pages/ViewPage/ViewPage';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute';
import ToastContainer from '../ToastContainer/ToastContainer';

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<AuthPage />} />

                <Route path="/register" element={<AuthPage />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <PresentationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <EditorPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/view/:id"
                    element={
                        <ProtectedRoute>
                            <ViewPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>

            <ToastContainer />
        </BrowserRouter>
    );
}

export default AppRouter;