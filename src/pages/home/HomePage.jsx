
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowLeftCircle,
    ShieldCheck,
    Truck,
    Headphones,
    CreditCard,
    Search,
    Smartphone,
    PenLine,
    Wrench,
    Folder,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import ProductCard from "../../components/ui/ProductCard";
import { getCategoryTree } from "../../services/api/categoryService";
import { getProducts } from "../../services/api/productService";
import heroImage from "../../assets/images/heroImage.png";
import fallbackImage from "../../assets/images/products/headphone.jpg";
import { resolveImageUrl } from "../../utils/imageUrl";

function getCategoriesList(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.items)) return response.items;
    if (Array.isArray(response?.data)) return response.data;

    return [];
}

function flattenCategories(categories) {
    return categories.flatMap((category) => {
        const current = category.isActive ? [category] : [];
        const children = Array.isArray(category.children)
            ? flattenCategories(category.children)
            : [];

        return [...current, ...children];
    });
}

function getCategoryIcon(name = "") {
    if (name.includes("موبایل") || name.includes("تبلت")) {
        return <Smartphone size={25} />;
    }

    if (name.includes("التحریر") || name.includes("نوشت")) {
        return <PenLine size={25} />;
    }

    if (name.includes("ابزار")) {
        return <Wrench size={25} />;
    }

    return <Folder size={25} />;
}

function mapProducts(products) {
    return products.map((product) => {
        const variants = Array.isArray(product.variants)
            ? product.variants
            : [];

        const variant =
            variants.find((item) => item.isDefault) || variants[0];

        const price = Number(
            variant?.price ?? product.price ?? 0
        );

        const discountPrice =
            variant?.discountPrice !== undefined
                ? variant.discountPrice == null
                    ? null
                    : Number(variant.discountPrice)
                : product.discountPrice == null
                    ? null
                    : Number(product.discountPrice);

        const stockQuantity = Number(
            variant?.stockQuantity ?? product.stockQuantity ?? 0
        );

        const variantId =
            variant?.id || product.defaultVariantId || null;

        const imageUrl =
            product.primaryImageUrl ||
            product.imageUrl ||
            product.images?.[0]?.imageUrl ||
            product.images?.[0]?.url;

        return {
            ...product,
            id: product.id,
            name: product.name,
            image: imageUrl
                ? resolveImageUrl(imageUrl)
                : fallbackImage,
            category: product.categoryName || "",
            variantId,
            price,
            discountPrice,
            stockQuantity,
            badge: product.isFeatured
                ? "ویژه"
                : discountPrice !== null && discountPrice < price
                    ? "تخفیف"
                    : null,
            rating: product.rating || 0,
        };
    });
}

function getErrorMessage(error) {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "خطایی در دریافت اطلاعات رخ داد."
    );
}

function HomePage() {
    const [searchTerm, setSearchTerm] = useState("");

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(true);

    const [categoriesError, setCategoriesError] = useState("");
    const [productsError, setProductsError] = useState("");

    const [categoriesRetry, setCategoriesRetry] = useState(0);
    const [productsRetry, setProductsRetry] = useState(0);

    // دریافت دسته‌بندی‌ها
    useEffect(() => {
        const controller = new AbortController();

        async function loadCategories() {
            try {
                setCategoriesLoading(true);
                setCategoriesError("");

                const response = await getCategoryTree(
                    { isActive: true },
                    { signal: controller.signal }
                );

                setCategories(
                    flattenCategories(getCategoriesList(response))
                );
            } catch (error) {
                if (error.code !== "ERR_CANCELED") {
                    setCategoriesError(getErrorMessage(error));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCategoriesLoading(false);
                }
            }
        }

        loadCategories();

        return () => controller.abort();
    }, [categoriesRetry]);

    // دریافت محصولات و جست‌وجوی سمت سرور
    useEffect(() => {
        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                setProductsLoading(true);
                setProductsError("");

                const response = await getProducts({
                    pageNumber: 1,
                    pageSize: 8,
                    searchTerm: searchTerm.trim(),
                    sortBy: "CreatedAt",
                    sortDescending: true,
                    signal: controller.signal,
                });

                const items = Array.isArray(response?.items)
                    ? response.items
                    : [];
                 
                //console.log(items)     

                setProducts(mapProducts(items));
            } catch (error) {
                if (error.code !== "ERR_CANCELED") {
                    setProductsError(getErrorMessage(error));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setProductsLoading(false);
                }
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchTerm, productsRetry]);

    return (
        <div className="home-page">

            {/* Hero */}
            <section className="hero-section">
                <div className="container hero-content">

                    <div className="hero-text">
                        <span className="hero-label">
                            تجربه خرید آسان و مطمئن
                        </span>

                        <h1>
                            خرید هوشمندانه،
                            <br />
                            زندگی بهتر
                        </h1>

                        <p>
                            جدیدترین محصولات را با بهترین قیمت و
                            تجربه‌ای متفاوت از خرید آنلاین تهیه کنید.
                        </p>

                        <Link to="/products" className="hero-button">
                            مشاهده محصولات
                            <ArrowLeft size={19} />
                        </Link>
                    </div>

                    <div className="hero-visual">
                        <div className="hero-circle">
                            <img
                                 src={heroImage}
                                alt="محصولات فروشگاه"
                            />
                        </div>

                        <div className="hero-floating-card">
                            <span>✨</span>
                            <div>
                                <strong>انتخاب‌های جذاب</strong>
                                <small>برای سبک زندگی شما</small>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* Features */}
            <section className="features-section container">

                <div className="feature-item">
                    <Truck />
                    <div>
                        <strong>ارسال سریع</strong>
                        <span>تحویل مطمئن سفارش</span>
                    </div>
                </div>

                <div className="feature-item">
                    <ShieldCheck />
                    <div>
                        <strong>ضمانت کیفیت</strong>
                        <span>خرید با اطمینان</span>
                    </div>
                </div>

                <div className="feature-item">
                    <CreditCard />
                    <div>
                        <strong>پرداخت امن</strong>
                        <span>پرداخت آسان و مطمئن</span>
                    </div>
                </div>

                <div className="feature-item">
                    <Headphones />
                    <div>
                        <strong>پشتیبانی مشتریان</strong>
                        <span>همراه شما هستیم</span>
                    </div>
                </div>

            </section>

            {/* Categories */}
            <section className="categories-section container">

                <div className="section-heading">
                    <div>
                        <span>دسته‌بندی‌ها</span>
                        <h2>خرید بر اساس دسته‌بندی</h2>
                    </div>

                    <Link to="/categories">
                        مشاهده همه
                        <ArrowLeft size={17} />
                    </Link>
                </div>

                {categoriesLoading ? (
                    <div className="home-api-state">
                        <LoaderCircle className="spin" size={25} />
                        <span>در حال دریافت دسته‌بندی‌ها...</span>
                    </div>
                ) : categoriesError ? (
                    <div className="home-api-state error">
                        <p>{categoriesError}</p>
                        <button
                            type="button"
                            onClick={() =>
                                setCategoriesRetry((value) => value + 1)
                            }
                        >
                            <RefreshCw size={16} />
                            تلاش مجدد
                        </button>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="home-api-state">
                        دسته‌بندی فعالی برای نمایش وجود ندارد.
                    </div>
                ) : (
                    <div className="categories-grid">
                        {categories.slice(0, 6).map((category) => (
                            <Link
                                to="/categories"
                                className="category-card"
                                key={category.id}
                            >
                                <span className="category-icon">
                                    {category.imageUrl ? (
                                        <img
                                            src={category.imageUrl}
                                            alt={category.name}
                                        />
                                    ) : (
                                        getCategoryIcon(category.name)
                                    )}
                                </span>

                                <strong>{category.name}</strong>

                                <ArrowLeftCircle size={19} />
                            </Link>
                        ))}
                    </div>
                )}

            </section>

            {/* Products */}
            <section className="products-section container">

                <div className="section-heading">
                    <div>
                        <span>منتخب فروشگاه</span>
                        <h2>تازه‌ترین محصولات</h2>
                    </div>

                    <Link to="/products">
                        مشاهده همه محصولات
                        <ArrowLeft size={17} />
                    </Link>
                </div>

                <div className="product-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="جستجو در محصولات..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />
                </div>

                {productsLoading ? (
                    <div className="home-api-state">
                        <LoaderCircle className="spin" size={25} />
                        <span>در حال دریافت محصولات...</span>
                    </div>
                ) : productsError ? (
                    <div className="home-api-state error">
                        <p>{productsError}</p>
                        <button
                            type="button"
                            onClick={() =>
                                setProductsRetry((value) => value + 1)
                            }
                        >
                            <RefreshCw size={16} />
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
                    <p className="empty-search">
                        {searchTerm.trim()
                            ? "محصولی با این نام پیدا نشد."
                            : "در حال حاضر محصولی برای نمایش وجود ندارد."}
                    </p>
                )}

            </section>

            {/* Bottom Banner */}
            <section className="bottom-banner container">
                <div>
                    <span>پیشنهادهای ویژه</span>
                    <h2>انتخاب‌های جذاب با قیمت‌های بهتر</h2>
                    <p>محصولات فروشگاه را از دست ندهید.</p>
                </div>

                <Link to="/products">
                    مشاهده محصولات
                    <ArrowLeft size={18} />
                </Link>
            </section>

        </div>
    );
}

export default HomePage;
