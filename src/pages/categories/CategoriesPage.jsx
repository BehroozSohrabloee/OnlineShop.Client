
import { useEffect, useState } from "react";
import {
    ArrowRight,
    Folder,
    LoaderCircle,
    PackageSearch,
    PenLine,
    RefreshCw,
    Smartphone,
} from "lucide-react";

import ProductCard from "../../components/ui/ProductCard";
import {
    getCategoryTree,
    getProductsByCategory,
} from "../../services/api/categoryService";

import fallbackImage from "../../assets/images/products/headphone.jpg";
import { resolveImageUrl } from "../../utils/imageUrl";

function getErrorMessage(error) {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "خطایی در دریافت اطلاعات رخ داد."
    );
}

function getCategoriesList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.items)) {
        return response.items;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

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

function getCategoryIcon(categoryName) {
    const name = categoryName || "";

    if (name.includes("موبایل") || name.includes("تبلت")) {
        return <Smartphone size={28} />;
    }

    if (name.includes("التحریر") || name.includes("نوشت")) {
        return <PenLine size={28} />;
    }

    return <Folder size={28} />;
}

function mapCategoryProducts(products, category) {
    return products.map((product) => {
        const variants = Array.isArray(product.variants)
            ? product.variants
            : [];

        const variant =
            variants.find((item) => item.isDefault) || variants[0];

        const imageUrl =
            product.primaryImageUrl ||
            product.imageUrl ||
            product.images?.[0]?.imageUrl;

        return {
            ...product,
            id: product.id,
            name: product.name,
            image: product.primaryImageUrl
                ? resolveImageUrl(product.primaryImageUrl)
                : fallbackImage,
            category:
                product.categoryName ||
                category?.name ||
                "",
            variantId: variant?.id || null,
            price: Number(variant?.price ?? product.price ?? 0),
            discountPrice:
                variant?.discountPrice == null
                    ? null
                    : Number(variant.discountPrice),
            stockQuantity: Number(variant?.stockQuantity ?? 0),
        };
    });
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [products, setProducts] = useState([]);

    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(false);

    const [categoriesError, setCategoriesError] = useState("");
    const [productsError, setProductsError] = useState("");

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

                const result = getCategoriesList(response);
                setCategories(flattenCategories(result));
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
    }, []);

    useEffect(() => {
        if (!selectedCategory) {
            setProducts([]);
            setProductsError("");
            return;
        }

        const controller = new AbortController();

        async function loadCategoryProducts() {
            try {
                setProductsLoading(true);
                setProductsError("");
                setProducts([]);

                const response = await getProductsByCategory(
                    selectedCategory.id,
                    {
                        includeSubcategories: false,
                        pageNumber: 1,
                        pageSize: 20,
                        signal: controller.signal,
                    }
                );

                const items = Array.isArray(response?.items)
                    ? response.items
                    : [];

                setProducts(
                    mapCategoryProducts(items, selectedCategory)
                );
            } catch (error) {
                if (error.code !== "ERR_CANCELED") {
                    setProductsError(getErrorMessage(error));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setProductsLoading(false);
                }
            }
        }

        loadCategoryProducts();

        return () => controller.abort();
    }, [selectedCategory]);

    function handleSelectCategory(category) {
        setSelectedCategory(category);
    }

    function handleBackToCategories() {
        setSelectedCategory(null);
        setProducts([]);
        setProductsError("");
    }

    return (
        <main className="container store-categories-page">
            <div className="store-categories-heading">
                <div>
                    <h1>
                        {selectedCategory
                            ? selectedCategory.name
                            : "دسته‌بندی محصولات"}
                    </h1>

                    <p>
                        {selectedCategory
                            ? selectedCategory.description ||
                              "محصولات این دسته‌بندی را مشاهده کنید."
                            : "دسته‌بندی موردنظر خود را انتخاب کنید."}
                    </p>
                </div>

                {selectedCategory && (
                    <button
                        type="button"
                        className="store-category-back"
                        onClick={handleBackToCategories}
                    >
                        <ArrowRight size={18} />
                        بازگشت به دسته‌بندی‌ها
                    </button>
                )}
            </div>

            {!selectedCategory && (
                <>
                    {categoriesLoading && (
                        <div className="store-category-state">
                            <LoaderCircle className="spin" size={28} />
                            <span>در حال دریافت دسته‌بندی‌ها...</span>
                        </div>
                    )}

                    {!categoriesLoading && categoriesError && (
                        <div className="store-category-state error">
                            <p>{categoriesError}</p>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                            >
                                <RefreshCw size={16} />
                                تلاش مجدد
                            </button>
                        </div>
                    )}

                    {!categoriesLoading &&
                        !categoriesError &&
                        categories.length === 0 && (
                            <div className="store-category-state">
                                <PackageSearch size={32} />
                                <p>در حال حاضر دسته‌بندی فعالی وجود ندارد.</p>
                            </div>
                        )}

                    {!categoriesLoading &&
                        !categoriesError &&
                        categories.length > 0 && (
                            <div className="store-categories-grid">
                                {categories.map((category) => (
                                    <button
                                        type="button"
                                        key={category.id}
                                        className="store-category-card"
                                        onClick={() =>
                                            handleSelectCategory(category)
                                        }
                                    >
                                        <div className="store-category-icon">
                                            {category.imageUrl ? (
                                                <img
                                                    src={category.imageUrl}
                                                    alt={category.name}
                                                />
                                            ) : (
                                                getCategoryIcon(category.name)
                                            )}
                                        </div>

                                        <div className="store-category-info">
                                            <h3>{category.name}</h3>
                                            <p>
                                                {category.description ||
                                                    "مشاهده محصولات"}
                                            </p>
                                        </div>

                                        <ArrowRight
                                            className="store-category-arrow"
                                            size={18}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                </>
            )}

            {selectedCategory && (
                <section className="store-category-products">
                    {productsLoading && (
                        <div className="store-category-state">
                            <LoaderCircle className="spin" size={28} />
                            <span>در حال دریافت محصولات...</span>
                        </div>
                    )}

                    {!productsLoading && productsError && (
                        <div className="store-category-state error">
                            <p>{productsError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    const category = selectedCategory;
                                    setSelectedCategory(null);

                                    setTimeout(() => {
                                        setSelectedCategory(category);
                                    }, 0);
                                }}
                            >
                                <RefreshCw size={16} />
                                تلاش مجدد
                            </button>
                        </div>
                    )}

                    {!productsLoading &&
                        !productsError &&
                        products.length === 0 && (
                            <div className="store-category-state">
                                <PackageSearch size={32} />
                                <p>
                                    هنوز محصولی در این دسته‌بندی ثبت نشده است.
                                </p>
                            </div>
                        )}

                    {!productsLoading &&
                        !productsError &&
                        products.length > 0 && (
                            <>
                                <div className="store-category-products-heading">
                                    <h2>محصولات {selectedCategory.name}</h2>
                                    <span>
                                        {products.length} محصول
                                    </span>
                                </div>

                                <div className="products-grid">
                                    {products.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                </section>
            )}
        </main>
    );
}
