import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import HomePage from "../pages/home/HomePage";
import ProductsPage from "../pages/products/ProductsPage";
import CategoriesPage from "../pages/categories/CategoriesPage";
import NotFoundPage from "../pages/not-found/NotFoundPage";
import ProductDetailsPage from "../pages/products/ProductDetailsPage";
import CartPage from "../pages/cart/CartPage";

import DashboardPage from "../pages/admin/DashboardPage";
import AdminSectionPage from "../pages/admin/AdminSectionPage";

function AppRoutes() {
    return (
        <Routes>

            {/* Store Routes */}
            <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />

                <Route path="/products" element={<ProductsPage />} />

                <Route path="/categories" element={<CategoriesPage />} />

                <Route
                    path="/products/:productId"
                    element={<ProductDetailsPage />}
                />

                <Route path="/cart" element={<CartPage />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>

                <Route index element={<DashboardPage />} />

                <Route
                    path="categories"
                    element={
                        <AdminSectionPage
                            title="مدیریت دسته‌بندی‌ها"
                            description="ایجاد، ویرایش و مدیریت دسته‌بندی‌های فروشگاه"
                        />
                    }
                />

                <Route
                    path="products"
                    element={
                        <AdminSectionPage
                            title="مدیریت کالاها"
                            description="ثبت و مدیریت کالاهای فروشگاه"
                        />
                    }
                />

                <Route
                    path="attributes"
                    element={
                        <AdminSectionPage
                            title="مدیریت ویژگی‌ها"
                            description="تعریف ویژگی‌ها و گزینه‌های کالاها"
                        />
                    }
                />

                <Route
                    path="variants"
                    element={
                        <AdminSectionPage
                            title="مدیریت واریانت‌ها"
                            description="مدیریت قیمت، موجودی و تنوع کالاها"
                        />
                    }
                />

                <Route
                    path="images"
                    element={
                        <AdminSectionPage
                            title="مدیریت تصاویر"
                            description="مدیریت تصاویر کالاها و واریانت‌ها"
                        />
                    }
                />

            </Route>

            <Route path="*" element={<NotFoundPage />} />

        </Routes>
    );
}

export default AppRoutes;