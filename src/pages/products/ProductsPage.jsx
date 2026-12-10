
import { useEffect, useState } from "react";
import { PackageSearch } from "lucide-react";

import ProductCard from "../../components/ui/ProductCard";
import ProductFilters from "../../components/ui/ProductFilters";
import { getProducts } from "../../services/api/productService";
import { resolveImageUrl } from "../../utils/imageUrl";
import { useNotification } from "../../context/NotificationContext";

const PAGE_SIZE = 8;

function ProductsPage() {
    const { notify } = useNotification();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("default");
    const [currentPage, setCurrentPage] = useState(1);

    const [products, setProducts] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const sortOptions = {
                    default: {
                        sortBy: "CreatedAt",
                        sortDescending: true,
                    },
                    "price-asc": {
                        sortBy: "Price",
                        sortDescending: false,
                    },
                    "price-desc": {
                        sortBy: "Price",
                        sortDescending: true,
                    },
                    name: {
                        sortBy: "Name",
                        sortDescending: false,
                    },
                };

                const sorting = sortOptions[sortBy] ?? sortOptions.default;

                const response = await getProducts(
                    {
                        pageNumber: currentPage,
                        pageSize: PAGE_SIZE,
                        searchTerm,
                        ...sorting,
                    },
                    {
                        signal: controller.signal,
                    }
                );

                if (controller.signal.aborted) return;

                const items = response.items ?? [];

                const mappedProducts = items.map((product) => ({
                    ...product,
                    category: product.categoryName,
                    image: resolveImageUrl(product.primaryImageUrl),
                    variantId: product.defaultVariantId,
                }));

                setProducts(mappedProducts);
                setTotalCount(response.totalCount ?? items.length);

                setTotalPages(
                    response.totalPages ??
                    Math.ceil(
                        (response.totalCount ?? items.length) / PAGE_SIZE
                    )
                );
            } catch (err) {
                if (!controller.signal.aborted) {
                    const errorMessage =
                        err.response?.data?.message ||
                        err.message ||
                        "خطا در دریافت محصولات";

                    setError(errorMessage);
                    notify.error(errorMessage);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => controller.abort();
    }, [searchTerm, currentPage, sortBy, reloadKey, notify]);

    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleCategoryChange = (value) => {
        setSelectedCategory(value);
        setCurrentPage(1);
    };

    const handleSortChange = (value) => {
        setSortBy(value);
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedCategory("all");
        setSortBy("default");
        setCurrentPage(1);
    };

    return (
        <div className="products-page container">

            <div className="products-page-heading">
                <div>
                    <span>فروشگاه OnlineShop</span>
                    <h1>همه محصولات</h1>
                    <p>
                        محصولات مورد نظر خود را جستجو و انتخاب کنید.
                    </p>
                </div>

                <div className="products-heading-icon">
                    <PackageSearch size={42} />
                </div>
            </div>

            <ProductFilters
                searchTerm={searchTerm}
                onSearchChange={handleSearchChange}
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                categories={[]}
            />

            <div className="products-result-info">
                <span>
                    تعداد محصولات: {totalCount}
                </span>
            </div>

            {loading ? (
                <div className="products-empty-state">
                    <p>در حال دریافت محصولات...</p>
                </div>
            ) : error ? (
                <div className="products-empty-state">
                    <PackageSearch size={55} />
                    <h2>دریافت محصولات با خطا مواجه شد</h2>
                    <p>{error}</p>

                    <button
                        onClick={() =>
                            setReloadKey((current) => current + 1)
                        }
                    >
                        تلاش مجدد
                    </button>
                </div>
            ) : products.length > 0 ? (
                <div className="products-grid">
                    {products.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            ) : (
                <div className="products-empty-state">
                    <PackageSearch size={55} />
                    <h2>محصولی پیدا نشد!</h2>
                    <p>
                        عبارت جستجو یا فیلترهای انتخابی را تغییر دهید.
                    </p>

                    <button onClick={clearFilters}>
                        پاک کردن فیلترها
                    </button>
                </div>
            )}

            {!loading && !error && totalPages > 1 && (
                <div className="pagination">
                    <button
                        disabled={currentPage === 1}
                        onClick={() =>
                            setCurrentPage((page) => page - 1)
                        }
                    >
                        قبلی
                    </button>

                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((page) => (
                        <button
                            key={page}
                            className={
                                currentPage === page ? "active" : ""
                            }
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() =>
                            setCurrentPage((page) => page + 1)
                        }
                    >
                        بعدی
                    </button>
                </div>
            )}
        </div>
    );
}

export default ProductsPage;
