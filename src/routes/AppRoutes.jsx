import { Routes, Route } from "react-router-dom";

// Layouts
import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

// Authentication
import AdminRoute from "./AdminRoute";
import CustomerRoute from "./CustomerRoute";

import LoginPage from "../pages/admin/login/LoginPage";
import CustomerLoginPage from "../pages/account/LoginPage";
import RegisterPage from "../pages/account/RegisterPage";

// Store pages
import HomePage from "../pages/home/HomePage";
import ProductsPage from "../pages/products/ProductsPage";
import ProductDetailsPage from "../pages/products/ProductDetailsPage";
import CategoriesStorePage from "../pages/categories/CategoriesPage";
import CartPage from "../pages/cart/CartPage";
import NotFoundPage from "../pages/not-found/NotFoundPage";
import CheckoutPage from "../pages/checkout/CheckoutPage";
import OrderConfirmationPage from "../pages/checkout/OrderConfirmationPage";
import MockPaymentPage from "../pages/checkout/MockPaymentPage";
import SpecialOffersPage from "../pages/products/SpecialOffersPage";

// Customer account pages
import AccountPage from "../pages/account/AccountPage";
import AccountDashboard from "../pages/account/AccountDashboard";
import AccountOrdersPage from "../pages/account/AccountOrdersPage";
import AccountOrderDetailsPage from "../pages/account/AccountOrderDetailsPage";
import AccountAddressesPage from "../pages/account/AccountAddressesPage";


// Admin pages
import DashboardPage from "../pages/admin/dashboard/DashboardPage";
import CategoriesPage from "../pages/admin/categories/CategoriesPage";
import AdminProductsPage from "../pages/admin/products/ProductsPage";
import AttributesPage from "../pages/admin/attributes/AttributesPage";
import OrdersPage from "../pages/admin/orders/OrdersPage";

function AppRoutes() {
    return (
        <Routes>
            {/* Admin login */}
            <Route path="/admin/login" element={<LoginPage />} />

            {/* Store routes */}
            <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />

                <Route path="/products" element={<ProductsPage />} />

                <Route path="/products/:productId" element={<ProductDetailsPage />} />

                <Route path="/special-offers" element={<SpecialOffersPage />} />

                <Route path="/categories" element={<CategoriesStorePage />} />

                <Route path="/cart" element={<CartPage />} />

                <Route path="/checkout" element={<CheckoutPage />} />

                <Route path="/order-confirmation" element={<OrderConfirmationPage />} />

                <Route path="/mock-payment" element={<MockPaymentPage />} />

                <Route path="/login" element={<CustomerLoginPage />} />

                <Route path="/register" element={<RegisterPage />} />

                {/* Customer account */}
                <Route path="/account" element={<CustomerRoute>   <AccountPage />  </CustomerRoute>}                >
                    <Route index element={<AccountDashboard />} />

                    <Route path="orders" element={<AccountOrdersPage />} />

                    <Route path="orders/:orderId" element={<AccountOrderDetailsPage />} />

                    <Route path="addresses" element={<AccountAddressesPage />} />
                </Route>
            </Route>

            {/* Protected admin routes */}
            <Route path="/admin" element={<AdminRoute>                        <AdminLayout />                    </AdminRoute>}            >
                <Route index element={<DashboardPage />} />

                <Route path="categories" element={<CategoriesPage />} />

                <Route path="products" element={<AdminProductsPage />} />

                <Route path="attributes" element={<AttributesPage />} />

                <Route path="orders" element={<OrdersPage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default AppRoutes;