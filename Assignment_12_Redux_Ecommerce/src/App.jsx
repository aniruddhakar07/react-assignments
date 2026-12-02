import { Suspense, lazy, useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ToastHost from './components/ToastHost';
import CatalogPage from './pages/CatalogPage';

const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const ActionLoggerDrawer = lazy(() => import('./components/ActionLoggerDrawer'));

const ROUTE_FALLBACK = (
  <div className="page-container">
    <div className="state-card">Loading…</div>
  </div>
);

export default function App() {
  const [devtoolsOpen, setDevtoolsOpen] = useState(false);

  const handleToggleDevtools = useCallback(() => {
    setDevtoolsOpen((prev) => !prev);
  }, []);

  const handleCloseDevtools = useCallback(() => {
    setDevtoolsOpen(false);
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div className="ambient-orb orb-indigo" aria-hidden="true" />
        <div className="ambient-orb orb-cyan" aria-hidden="true" />

        <Navbar
          devtoolsOpen={devtoolsOpen}
          onOpenDevtools={handleToggleDevtools}
        />

        <main className="main-content">
          <Suspense fallback={ROUTE_FALLBACK}>
            <Routes>
              <Route path="/" element={<CatalogPage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-confirmation/:orderId"
                element={
                  <ProtectedRoute>
                    <OrderConfirmationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <OrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />

        {devtoolsOpen && (
          <Suspense fallback={null}>
            <ActionLoggerDrawer onClose={handleCloseDevtools} />
          </Suspense>
        )}
        <ToastHost />
      </div>
    </BrowserRouter>
  );
}
