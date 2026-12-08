
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Tag,
    Percent,
    SlidersHorizontal,
    PackageSearch,
} from "lucide-react";

import ProductCard from "../../components/ui/ProductCard";
import { getProducts } from "../../services/api/productService";
import { resolveImageUrl } from "../../utils/imageUrl";

import fallbackImage from "../../assets/images/products/headphone.jpg";

const PAGE_SIZE = 8;
const API_PAGE_SIZE = 100;

function SpecialOffersPage() {
    const [allOffers, setAllOffers] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("discount");
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchSpecialOffers = async () => {
            try {
                setLoading(true);
                setError("");

                const firstResponse = await getProducts({
                    pageNumber: 1,
                    pageSize: API_PAGE_SIZE,
                    sortBy: "CreatedAt",
                    sortDescending: true,
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                const pageSize =
                    firstResponse.pageSize || API_PAGE_SIZE;

                const totalPages = firstResponse.totalPages || 1;

                let items = firstResponse.items || [];

                if (totalPages > 1) {
                    const remainingPages = await Promise.all(
                        Array.from(
                            { length: totalPages - 1 },
                            (_, index) =>
                                getProducts({
                                    pageNumber: index + 2,
                                    pageSize,
                                    sortBy: "CreatedAt",
                                    sortDescending: true,
                                    signal: controller.signal,
                                })
                        )
                    );

                    items = [
                        ...items,
                        ...remainingPages.flatMap(
                            (response) => response.items || []
                        ),
                    ];
                }

                if (controller.signal.aborted) return;

                const offers = items
                    .filter((product) => {
                        const price = Number(product.price);
                        const discountPrice = Number(
                            product.discountPrice
                        );
                        const stock = Number(product.stockQuantity);

                        return (
                            product.isActive === true &&
                            stock > 0 &&
                            price > 0 &&
                            discountPrice > 0 &&
                            discountPrice < price
                        );
                    })
                    .map((product) => {
                        const price = Number(product.price);
                        const discountPrice = Number(
                            product.discountPrice
                        );

                        const discountPercent = Math.round(
                            ((price - discountPrice) / price) * 100
                        );

                        return {
                            ...product,
                            category: product.categoryName,
                            image:
                                resolveImageUrl(
                                    product.primaryImageUrl
                                ) || fallbackImage,
                            variantId: product.defaultVariantId,
                            badge: `${discountPercent}% تخفیف`,
                            rating: 0,
                            price,
                            discountPrice,
                            discountPercent,
                        };
                    });

                setAllOffers(offers);
                setCurrentPage(1);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "خطا در دریافت پیشنهادهای ویژه"
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchSpecialOffers();

        return () => controller.abort();
    }, [reloadKey]);

    const categories = useMemo(() => {
        return [
            ...new Set(
                allOffers
                    .map((product) => product.category)
                    .filter(Boolean)
            ),
        ];
    }, [allOffers]);

    const filteredOffers = useMemo(() => {
        let result = [...allOffers];

        if (searchTerm.trim()) {
            const search = searchTerm.trim().toLowerCase();

            result = result.filter((product) =>
                product.name?.toLowerCase().includes(search)
            );
        }

        if (selectedCategory !== "all") {
            result = result.filter(
                (product) =>
                    product.category === selectedCategory
            );
        }

        switch (sortBy) {
            case "discount":
                result.sort(
                    (a, b) =>
                        b.discountPercent - a.discountPercent
                );
                break;

            case "price-asc":
                result.sort((a, b) => a.discountPrice - b.discountPrice);
                break;

            case "price-desc":
                result.sort((a, b) => b.discountPrice - a.discountPrice);
                break;

            case "newest":
                result.sort(
                    (a, b) =>
                        new Date(b.createdAt) -
                        new Date(a.createdAt)
                );
                break;

            default:
                break;
        }

        return result;
    }, [allOffers, searchTerm, selectedCategory, sortBy]);

    const totalPages = Math.ceil(
        filteredOffers.length / PAGE_SIZE
    );

    const paginatedOffers = filteredOffers.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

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
        setSortBy("discount");
        setCurrentPage(1);
    };

    return (
        <main className="special-offers-page container">

            <section className="special-offers-hero">
                <div className="special-offers-hero-content">
                    <span className="special-offers-eyebrow">
                        فرصت خرید با قیمت بهتر
                    </span>

                    <h1>
                        پیشنهادهای ویژه
                    </h1>

                    <p>
                        محصولات منتخب فروشگاه را با قیمت تخفیف‌خورده
                        تهیه کنید.
                    </p>

                    <div className="special-offers-hero-count">
                        <Tag size={18} />
                        <span>
                            {allOffers.length} محصول تخفیف‌دار
                        </span>
                    </div>
                </div>

                <div className="special-offers-hero-icon">
                    <Percent size={88} />
                </div>
            </section>

            <section className="special-offers-toolbar">

                <div className="special-offers-search">
                    <Search size={19} />

                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(event) =>
                            handleSearchChange(event.target.value)
                        }
                        placeholder="جستجو در پیشنهادهای ویژه..."
                    />
                </div>

                <div className="special-offers-filters">

                    <div className="special-offers-select">
                        <SlidersHorizontal size={17} />

                        <select
                            value={selectedCategory}
                            onChange={(event) =>
                                handleCategoryChange(event.target.value)
                            }
                        >
                            <option value="all">
                                همه دسته‌بندی‌ها
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category}
                                    value={category}
                                >
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="special-offers-select">
                        <select
                            value={sortBy}
                            onChange={(event) =>
                                handleSortChange(event.target.value)
                            }
                        >
                            <option value="discount">
                                بیشترین درصد تخفیف
                            </option>

                            <option value="price-asc">
                                ارزان‌ترین
                            </option>

                            <option value="price-desc">
                                گران‌ترین
                            </option>

                            <option value="newest">
                                جدیدترین
                            </option>
                        </select>
                    </div>

                </div>
            </section>

            <div className="special-offers-result">
                <div>
                    <h2>تخفیف‌های فعال</h2>
                    <span>
                        {filteredOffers.length} محصول
                    </span>
                </div>
            </div>

            {loading ? (
                <div className="special-offers-state">
                    <p>در حال دریافت پیشنهادهای ویژه...</p>
                </div>
            ) : error ? (
                <div className="special-offers-state">
                    <PackageSearch size={52} />

                    <h3>
                        دریافت محصولات با خطا مواجه شد
                    </h3>

                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() =>
                            setReloadKey((value) => value + 1)
                        }
                    >
                        تلاش مجدد
                    </button>
                </div>
            ) : paginatedOffers.length > 0 ? (
                <>
                    <div className="products-grid">
                        {paginatedOffers.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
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
                                        currentPage === page
                                            ? "active"
                                            : ""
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
                </>
            ) : (
                <div className="special-offers-state">
                    <Tag size={52} />

                    <h3>
                        محصول تخفیف‌داری پیدا نشد
                    </h3>

                    <p>
                        عبارت جستجو یا دسته‌بندی انتخابی را تغییر دهید.
                    </p>

                    <button
                        type="button"
                        onClick={clearFilters}
                    >
                        پاک کردن فیلترها
                    </button>
                </div>
            )}
        </main>
    );
}

export default SpecialOffersPage;
