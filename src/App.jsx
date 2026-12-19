import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { RecoverPage } from "./features/auth/RecoverPage";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { CatalogPage } from "./features/products/ui/CatalogPage";
import { ProductDetailPage } from "./features/products/ui/ProductDetailPage";
import { BusinessListPage, BusinessProfilePage } from "./features/businesses/ui/BusinessPages";
import { CartPage } from "./features/orders/ui/CartPage";
import { CheckoutPage } from "./features/orders/ui/CheckoutPage";
import { MyOrdersPage } from "./features/orders/ui/MyOrdersPage";
import { ProfilePage } from "./features/profile/ui/ProfilePage";
import { MailboxPage } from "./features/mail/ui/MailboxPage";
import { SellerPage } from "./features/seller/ui/SellerPage";
import { AdminPage } from "./features/admin/ui/AdminPage";
import { AppLayout } from "./components/AppLayout";
import { PublicRoute } from "./app/PublicRoute";
import { ProtectedRoute } from "./app/ProtectedRoute";
import { RoleRoute } from "./app/RoleRoute";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export const App = () => {
  return (
    <>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/ingresar" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/recuperar" element={<RecoverPage />} />
          </Route>

          <Route element={<AppLayout />}>
            {/* Tienda pública */}
            <Route index element={<HomePage />} />
            <Route path="/catalogo" element={<CatalogPage />} />
            <Route path="/producto/:id" element={<ProductDetailPage />} />
            <Route path="/emprendimientos" element={<BusinessListPage />} />
            <Route path="/emprendimiento/:id" element={<BusinessProfilePage />} />
            <Route path="/carrito" element={<CartPage />} />
            <Route path="/acerca" element={<AboutPage />} />

            {/* Requiere sesión */}
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/mis-pedidos" element={<MyOrdersPage />} />
              <Route path="/perfil" element={<ProfilePage />} />
              <Route path="/correos" element={<MailboxPage />} />
              <Route path="/vender" element={<SellerPage />} />

              <Route element={<RoleRoute roles={["administrador"]} />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
};
