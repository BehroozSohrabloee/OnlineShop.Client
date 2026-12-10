
import "./ProductFormModal.css";
import { X, Save } from "lucide-react";

import {
    createProduct,
    getProductById,
    updateProduct,
} from "../../../services/api/productService";

import { getCategories } from "../../../services/api/categoryService";
import ProductAttributesEditor from "./ProductAttributesEditor";
import ProductVariantAttributesEditor from "./ProductVariantAttributesEditor";
import ProductVariantsEditor from "./ProductVariantsEditor";
import ProductImagesEditor from "./ProductImagesEditor";
import { useCallback, useEffect, useState } from "react";
import { useNotification } from "../../../context/NotificationContext";

const initialForm = {
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    categoryId: "",
    isActive: true,
    isFeatured: false,
    sku: "",
    variantName: "",
    price: "",
    discountPrice: "",
    stockQuantity: "0",
};

function ProductFormModal({ product, onClose, onSuccess }) {
    const isEdit = Boolean(product?.id);

    const [form, setForm] = useState(initialForm);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [productAttributes, setProductAttributes] = useState([]);
    const [productVariants, setProductVariants] = useState([]);
    const { notify } = useNotification();

    const handleVariantsChange = useCallback((variants) => {
    setProductVariants(variants);
     }, []);

    useEffect(() => {
        let cancelled = false;

        const loadFormData = async () => {
            try {
                setLoading(true);
                setError("");

                const categoryData = await getCategories({
                    IsActive: true,
                });

                if (cancelled) return;

                setCategories(categoryData);

                if (isEdit) {
                    const data = await getProductById(product.id);

                    setProductAttributes(data.attributes ?? []);
                    setProductVariants(data.variants ?? []);

                    if (cancelled) return;

                    setForm({
                        ...initialForm,
                        name: data.name ?? "",
                        slug: data.slug ?? "",
                        description: data.description ?? "",
                        shortDescription: data.shortDescription ?? "",
                        categoryId: data.categoryId ?? "",
                        isActive: data.isActive ?? true,
                        isFeatured: data.isFeatured ?? false,
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.description ||
                        err.response?.data?.Description ||
                        "دریافت اطلاعات فرم با خطا مواجه شد."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadFormData();

        return () => {
            cancelled = true;
        };
    }, [isEdit, product?.id]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!form.name.trim()) {
            setError("نام کالا را وارد کنید.");
            return;
        }

        if (!form.slug.trim()) {
            setError("Slug کالا را وارد کنید.");
            return;
        }

        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
            setError(
                "Slug باید انگلیسی و شامل حروف کوچک، اعداد و خط تیره باشد."
            );
            return;
        }

        if (!form.categoryId) {
            setError("دسته‌بندی کالا را انتخاب کنید.");
            return;
        }

        const payload = {
            Name: form.name.trim(),
            Slug: form.slug.trim(),
            Description: form.description.trim() || null,
            ShortDescription: form.shortDescription.trim() || null,
            CategoryId: form.categoryId,
            IsActive: form.isActive,
            IsFeatured: form.isFeatured,
        };

        try {
            setSaving(true);

            if (isEdit) {
                await updateProduct(product.id, {
                    Id: product.id,
                    ...payload,
                });
            } else {
                const price = Number(form.price);

                const discountPrice =
                    form.discountPrice === ""
                        ? null
                        : Number(form.discountPrice);

                const stockQuantity = Number(form.stockQuantity);

                if (!form.sku.trim()) {
                    setError("SKU واریانت پیش‌فرض را وارد کنید.");
                    return;
                }

                if (!Number.isFinite(price) || price <= 0) {
                    setError("قیمت باید عددی بزرگ‌تر از صفر باشد.");
                    return;
                }

                if (
                    discountPrice !== null &&
                    (
                        !Number.isFinite(discountPrice) ||
                        discountPrice < 0 ||
                        discountPrice >= price
                    )
                ) {
                    setError(
                        "قیمت تخفیف باید از قیمت اصلی کمتر باشد."
                    );
                    return;
                }

                if (
                    !Number.isInteger(stockQuantity) ||
                    stockQuantity < 0
                ) {
                    setError(
                        "موجودی باید یک عدد صحیح و نامنفی باشد."
                    );
                    return;
                }

                await createProduct({
                    ...payload,
                    Variants: [
                        {
                            SKU: form.sku.trim(),
                            Name: form.variantName.trim() || null,
                            Price: price,
                            DiscountPrice: discountPrice,
                            StockQuantity: stockQuantity,
                            IsDefault: true,
                            IsActive: true,
                        },
                    ],
                });
            }
            notify.success(
                isEdit
                    ? "اطلاعات کالا با موفقیت ویرایش شد."
                    : "کالای جدید با موفقیت ایجاد شد."
            );
            onSuccess();
        } catch (err) {
            const status = err.response?.status;

            const code =
                err.response?.data?.code ||
                err.response?.data?.Code;

            if (status === 409) {
                setError(
                    code === "Product.DuplicateSlug"
                        ? "این Slug قبلاً استفاده شده است."
                        : code === "Product.DuplicateSKU"
                            ? "این SKU قبلاً ثبت شده است."
                            : "اطلاعات واردشده تکراری است."
                );
            } else {
                setError(
                    err.response?.data?.description ||
                    err.response?.data?.Description ||
                    "ذخیره اطلاعات کالا با خطا مواجه شد."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-product-modal-backdrop">
            <div className="admin-product-modal">
                <div className="admin-product-modal__header">
                    <div>
                        <h2>
                            {isEdit ? "ویرایش کالا" : "ایجاد کالای جدید"}
                        </h2>

                        <p>
                            {isEdit
                                ? "اطلاعات عمومی کالا را ویرایش کنید."
                                : "اطلاعات اولیه کالای جدید را وارد کنید."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="admin-product-modal__close"
                        aria-label="بستن"
                    >
                        <X size={20} />
                    </button>
                </div>

                {loading ? (
                    <div className="admin-product-modal__loading">
                        در حال دریافت اطلاعات...
                    </div>
                ) : (
                    <>
                        {/* فرم اصلی اطلاعات محصول */}
                        <form onSubmit={handleSubmit}>
                            <div className="admin-product-modal__body">
                                {error && (
                                    <div className="admin-product-modal__error">
                                        {error}
                                    </div>
                                )}

                                <div className="admin-product-form__grid">
                                    <label>
                                        نام کالا *
                                        <input
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Slug *
                                        <input
                                            name="slug"
                                            value={form.slug}
                                            onChange={handleChange}
                                            dir="ltr"
                                            placeholder="samsung-galaxy-s25"
                                            required
                                        />
                                    </label>

                                    <label className="full-width">
                                        دسته‌بندی *
                                        <select
                                            name="categoryId"
                                            value={form.categoryId}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                انتخاب دسته‌بندی
                                            </option>

                                            {categories.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="full-width">
                                        توضیحات کوتاه
                                        <textarea
                                            name="shortDescription"
                                            value={form.shortDescription}
                                            onChange={handleChange}
                                            rows="2"
                                        />
                                    </label>

                                    <label className="full-width">
                                        توضیحات کامل
                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows="4"
                                        />
                                    </label>
                                </div>

                                {isEdit && (
                                    <ProductAttributesEditor
                                        productId={product.id}
                                        initialAttributes={productAttributes}
                                    />
                                )}

                                {isEdit && (
                                    <ProductVariantAttributesEditor
                                        productId={product.id}
                                        variants={productVariants}
                                    />
                                )}

                                <div className="admin-product-form__switches">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={form.isActive}
                                            onChange={handleChange}
                                        />
                                        کالای فعال
                                    </label>

                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isFeatured"
                                            checked={form.isFeatured}
                                            onChange={handleChange}
                                        />
                                        کالای ویژه
                                    </label>
                                </div>

                                {!isEdit && (
                                    <>
                                        <div className="admin-product-form__section">
                                            <h3>واریانت پیش‌فرض</h3>

                                            <p>
                                                برای ایجاد کالا، ثبت یک واریانت
                                                پیش‌فرض الزامی است.
                                            </p>
                                        </div>

                                        <div className="admin-product-form__grid">
                                            <label>
                                                SKU *
                                                <input
                                                    name="sku"
                                                    value={form.sku}
                                                    onChange={handleChange}
                                                    dir="ltr"
                                                    required
                                                />
                                            </label>

                                            <label>
                                                نام واریانت
                                                <input
                                                    name="variantName"
                                                    value={form.variantName}
                                                    onChange={handleChange}
                                                />
                                            </label>

                                            <label>
                                                قیمت (تومان) *
                                                <input
                                                    type="number"
                                                    name="price"
                                                    min="1"
                                                    value={form.price}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </label>

                                            <label>
                                                قیمت با تخفیف
                                                <input
                                                    type="number"
                                                    name="discountPrice"
                                                    min="0"
                                                    value={form.discountPrice}
                                                    onChange={handleChange}
                                                />
                                            </label>

                                            <label>
                                                موجودی *
                                                <input
                                                    type="number"
                                                    name="stockQuantity"
                                                    min="0"
                                                    step="1"
                                                    value={form.stockQuantity}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </label>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="admin-product-modal__footer">
                                <button
                                    type="button"
                                    className="admin-product-modal__cancel"
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    انصراف
                                </button>

                                <button
                                    type="submit"
                                    className="admin-product-modal__submit"
                                    disabled={saving}
                                >
                                    <Save size={17} />
                                    {saving
                                        ? "در حال ذخیره..."
                                        : "ذخیره کالا"}
                                </button>
                            </div>
                        </form>

                        {/* مدیریت واریانت‌ها خارج از فرم اصلی */}
                        {isEdit && (
                            <ProductVariantsEditor
                                productId={product.id}
                                onVariantsChange={handleVariantsChange}
                            />
                        )}

                            {isEdit && (
                                <ProductImagesEditor
                                    productId={product.id}
                                    variants={productVariants}
                                />
                            )}
                    </>
                )}
            </div>
        </div>
    );
}

export default ProductFormModal;
