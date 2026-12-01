
import { useEffect, useState } from "react";

import {
    Search,
    Plus,
    Package,
    Image as ImageIcon,
    ChevronRight,
    ChevronLeft,
    Pencil,
} from "lucide-react";

import { getProducts } from "../../../services/api/productService";
import ProductFormModal from "./ProductFormModal";

import "./ProductsPage.css";

const PAGE_SIZE = 8;

const formatPrice = (price) => {
    if (price == null) return "—";

    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
};

function ProductsPage() {
    const [products, setProducts] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [sortBy, setSortBy] = useState("CreatedAt");
    const [sortDescending, setSortDescending] = useState(true);

    const [pageNumber, setPageNumber] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [reloadKey, setReloadKey] = useState(0);

    const [showProductForm, setShowProductForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    // دریافت محصولات از API
    useEffect(() => {
        const controller = new AbortController();

        const loadProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProducts({
                    pageNumber,
                    pageSize: PAGE_SIZE,
                    searchTerm,
                    sortBy,
                    sortDescending,
                    signal: controller.signal,
                });

                setProducts(response.items ?? []);
                setTotalCount(response.totalCount ?? 0);
                setTotalPages(response.totalPages ?? 0);
            } catch (err) {
                if (err.code !== "ERR_CANCELED") {
                    setError(
                        err.response?.data?.description ||
                        err.response?.data?.Description ||
                        "دریافت کالاها با خطا مواجه شد."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProducts();

        return () => controller.abort();
    }, [
        pageNumber,
        searchTerm,
        sortBy,
        sortDescending,
        reloadKey,
    ]);

    // فیلتر وضعیت در داده‌های صفحه جاری
    const filteredProducts = products.filter((product) => {
        if (statusFilter === "active") {
            return product.isActive;
        }

        if (statusFilter === "inactive") {
            return !product.isActive;
        }

        return true;
    });

    // تغییر عبارت جست‌وجو
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setPageNumber(1);
    };

    // تغییر مرتب‌سازی
    const handleSortChange = (event) => {
        const value = event.target.value;

        if (value === "CreatedAt") {
            setSortBy("CreatedAt");
            setSortDescending(true);
        } else if (value === "PriceAsc") {
            setSortBy("Price");
            setSortDescending(false);
        } else if (value === "PriceDesc") {
            setSortBy("Price");
            setSortDescending(true);
        } else if (value === "Name") {
            setSortBy("Name");
            setSortDescending(false);
        }

        setPageNumber(1);
    };

    // بازکردن فرم ایجاد کالا
    const handleCreateProduct = () => {
        setSelectedProduct(null);
        setShowProductForm(true);
    };

    // بازکردن فرم ویرایش کالا
    const handleEditProduct = (product) => {
        setSelectedProduct(product);
        setShowProductForm(true);
    };

    // بستن فرم
    const handleCloseProductForm = () => {
        setShowProductForm(false);
        setSelectedProduct(null);
    };

    // ذخیره موفق و بارگذاری مجدد فهرست
    const handleProductSaved = () => {
        setShowProductForm(false);
        setSelectedProduct(null);
        setReloadKey((current) => current + 1);
    };

    // تعیین مقدار انتخاب‌شده در مرتب‌سازی
    const selectedSortValue =
        sortBy === "CreatedAt"
            ? "CreatedAt"
            : sortBy === "Price" && !sortDescending
                ? "PriceAsc"
                : sortBy === "Price"
                    ? "PriceDesc"
                    : "Name";

    return (
        <div className="admin-products">

            {/* سربرگ صفحه */}
            <div className="admin-products__heading">
                <div>
                    <h1>مدیریت کالاها</h1>
                    <p>مشاهده و مدیریت کالاهای فروشگاه</p>
                </div>

                <div className="admin-products__heading-actions">
                    <div className="admin-products__count">
                        <Package size={18} />

                        <span>
                            {new Intl.NumberFormat("fa-IR").format(totalCount)}
                            {" "}کالا
                        </span>
                    </div>

                    <button
                        type="button"
                        className="admin-products__create-button"
                        onClick={handleCreateProduct}
                    >
                        <Plus size={18} />
                        کالای جدید
                    </button>
                </div>
            </div>

            {/* نوار جست‌وجو و فیلتر */}
            <div className="admin-products__toolbar">

                <div className="admin-products__search">
                    <Search size={18} />

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="جست‌وجوی نام کالا..."
                    />
                </div>

                <select
                    value={selectedSortValue}
                    onChange={handleSortChange}
                    aria-label="مرتب‌سازی کالاها"
                >
                    <option value="CreatedAt">جدیدترین</option>
                    <option value="PriceAsc">قیمت: کم به زیاد</option>
                    <option value="PriceDesc">قیمت: زیاد به کم</option>
                    <option value="Name">نام کالا</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="فیلتر وضعیت کالاها"
                >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="active">فعال</option>
                    <option value="inactive">غیرفعال</option>
                </select>

            </div>

            {/* پیام خطا */}
            {error && (
                <div className="admin-products__error">
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setReloadKey((current) => current + 1)}
                    >
                        تلاش مجدد
                    </button>
                </div>
            )}

            {/* جدول کالاها */}
            <div className="admin-products__table-wrapper">
                <table className="admin-products__table">

                    <thead>
                        <tr>
                            <th>کالا</th>
                            <th>دسته‌بندی</th>
                            <th>SKU پیش‌فرض</th>
                            <th>قیمت</th>
                            <th>موجودی</th>
                            <th>وضعیت</th>
                            <th>ویژه</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="admin-products__message">
                                    در حال دریافت کالاها...
                                </td>
                            </tr>
                        ) : filteredProducts.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="admin-products__message">
                                    کالایی برای نمایش وجود ندارد.
                                </td>
                            </tr>
                        ) : (
                            filteredProducts.map((product) => (
                                <tr key={product.id}>

                                    {/* اطلاعات کالا */}
                                    <td>
                                        <div className="admin-products__product">

                                            <div className="admin-products__image">
                                                {product.primaryImageUrl ? (
                                                    <img
                                                        src={product.primaryImageUrl}
                                                        alt={product.name}
                                                    />
                                                ) : (
                                                    <ImageIcon size={22} />
                                                )}
                                            </div>

                                            <div>
                                                <strong>{product.name}</strong>
                                                <span>{product.slug}</span>
                                            </div>

                                        </div>
                                    </td>

                                    {/* دسته‌بندی */}
                                    <td>
                                        {product.categoryName || "—"}
                                    </td>

                                    {/* SKU */}
                                    <td>
                                        <span className="admin-products__sku">
                                            {product.defaultVariantSKU || "—"}
                                        </span>
                                    </td>

                                    {/* قیمت */}
                                    <td>
                                        <div className="admin-products__price">

                                            {product.discountPrice != null &&
                                            product.discountPrice < product.price ? (
                                                <>
                                                    <strong>
                                                        {formatPrice(product.discountPrice)}
                                                    </strong>

                                                    <del>
                                                        {formatPrice(product.price)}
                                                    </del>
                                                </>
                                            ) : (
                                                <strong>
                                                    {formatPrice(product.price)}
                                                </strong>
                                            )}

                                        </div>
                                    </td>

                                    {/* موجودی */}
                                    <td>
                                        <span
                                            className={
                                                product.stockQuantity > 0
                                                    ? "admin-products__stock"
                                                    : "admin-products__stock is-empty"
                                            }
                                        >
                                            {new Intl.NumberFormat("fa-IR").format(
                                                product.stockQuantity ?? 0
                                            )}
                                        </span>
                                    </td>

                                    {/* وضعیت */}
                                    <td>
                                        <span
                                            className={
                                                product.isActive
                                                    ? "admin-products__status is-active"
                                                    : "admin-products__status is-inactive"
                                            }
                                        >
                                            {product.isActive ? "فعال" : "غیرفعال"}
                                        </span>
                                    </td>

                                    {/* کالای ویژه */}
                                    <td>
                                        {product.isFeatured ? "بله" : "خیر"}
                                    </td>

                                    {/* عملیات */}
                                    <td>
                                        <button
                                            type="button"
                                            className="admin-products__edit-button"
                                            title="ویرایش کالا"
                                            aria-label={`ویرایش ${product.name}`}
                                            onClick={() => handleEditProduct(product)}
                                        >
                                            <Pencil size={17} />
                                        </button>
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>

                </table>
            </div>

            {/* صفحه‌بندی */}
            <div className="admin-products__footer">

                <span>
                    نمایش{" "}
                    {new Intl.NumberFormat("fa-IR").format(filteredProducts.length)}
                    {" "}از{" "}
                    {new Intl.NumberFormat("fa-IR").format(totalCount)}
                    {" "}کالا
                </span>

                <div className="admin-products__pagination">

                    <button
                        type="button"
                        disabled={loading || pageNumber <= 1}
                        onClick={() => setPageNumber((current) => current - 1)}
                        aria-label="صفحه قبل"
                    >
                        <ChevronRight size={18} />
                    </button>

                    <span>
                        صفحه{" "}
                        {new Intl.NumberFormat("fa-IR").format(pageNumber)}
                        {" "}از{" "}
                        {new Intl.NumberFormat("fa-IR").format(totalPages)}
                    </span>

                    <button
                        type="button"
                        disabled={loading || pageNumber >= totalPages || totalPages === 0}
                        onClick={() => setPageNumber((current) => current + 1)}
                        aria-label="صفحه بعد"
                    >
                        <ChevronLeft size={18} />
                    </button>

                </div>
            </div>

            {/* فرم ایجاد و ویرایش کالا */}
            {showProductForm && (
                <ProductFormModal
                    product={selectedProduct}
                    onClose={handleCloseProductForm}
                    onSuccess={handleProductSaved}
                />
            )}

        </div>
    );
}

export default ProductsPage;
