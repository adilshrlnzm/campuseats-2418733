import { BrowserRouter, Routes, Route } from 'react-router';
import { CartProvider } from './context/CartProvider';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import VendorPage from './pages/VendorPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import NotFoundPage from './pages/NotFoundPage';
import FavouritesPage from './pages/FavouritesPage'; 
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthProvider'; 
import RoleRoute from './components/RoleRoute';
import BecomeVendorPage from './pages/BecomeVendorPage';
import { lazy, Suspense } from 'react';
import { Loading } from './components/Status';  

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const SeedPage = lazy(() => import('./pages/SeedPage'));

export default function App() {
  return (
   <BrowserRouter>
        <AuthProvider>
            <CartProvider>
              <Suspense fallback={<Loading />}>
                <Routes>
                <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="vendor/:id" element={<VendorPage />} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                    <Route path="favourites" element={<FavouritesPage />} />
                    
                    <Route element={<ProtectedRoute />}>
                      <Route path="cart" element={<CartPage />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="become-vendor" element={<BecomeVendorPage />} />
                    </Route>

                    <Route element={<RoleRoute roles={['vendor']} />}>
                      <Route path="dashboard" element={<DashboardPage />} />
                    </Route>

                    <Route element={<RoleRoute roles={['admin']} />}>
                      <Route path="admin" element={<AdminPage />} />
                    </Route>

                    {import.meta.env.DEV && (
                      <Route element={<RoleRoute roles={['admin']} />}>
                        <Route path="seed" element={<SeedPage />} />
                      </Route>
                    )}

                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </CartProvider>
        </AuthProvider>
</BrowserRouter>
  );
}