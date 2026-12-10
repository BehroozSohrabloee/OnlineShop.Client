
import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Star,
    Package,
    ArrowDown,
    ArrowUp,
} from "lucide-react";

import {
    getProductVariants,
    createProductVariant,
    updateProductVariant,
    deleteProductVariant,
    setDefaultProductVariant,
    adjustProductVariantStock,
} from "../../../services/api/productService";

import ProductVariantFormModal from "./ProductVariantFormModal";
import { useNotification } from "../../../context/NotificationContext";

import "./ProductVariantsEditor.css";

const formatPrice = (value) =>
    new Intl.NumberFormat("fa-IR").format(value ?? 0);

const getErrorMessage = (error, fallback) =>
    error?.response?.data?.message ||
    error?.response?.data?.title ||
    error?.response?.data?.detail ||
    fallback;

export default function ProductVariantsEditor({
    productId,
    onVariantsChange,
}) {
    const { notify, confirm } = useNotification();

    const [variants, setVariants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [formOpen, setFormOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState(null);

    const [stockVariant, setStockVariant] = useState(null);
    const [stockQuantity, setStockQuantity] = useState("");
    const [stockOperation, setStockOperation] = useState("Increase");
    const [stockError, setStockError] = useState("");
    const [stockSaving, setStockSaving] = useState(false);

    const loadVariants = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError("");

            const data = await getProductVariants(productId, { signal });

            const updatedVariants = Array.isArray(data)
                ? data
                : data?.items ?? [];

            setVariants(updatedVariants);

            // اطلاع دادن لیست جدید به کامپوننت والد
            onVariantsChange?.(updatedVariants);
        } catch (err) {
            if (
                err?.code === "ERR_CANCELED" ||
                signal?.aborted
            ) {
                return;
            }

            setError(
                getErrorMessage(
                    err,
                    "دریافت واریانت‌های محصول ناموفق بود."
                )
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [productId, onVariantsChange]);

    useEffect(() => {
        const controller = new AbortController();

        loadVariants(controller.signal);

        return () => controller.abort();
    }, [loadVariants]);

    const openCreateForm = () => {
        setSelectedVariant(null);
        setFormOpen(true);
    };

    const openEditForm = (variant) => {
        setSelectedVariant(variant);
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setSelectedVariant(null);
    };

    const handleSaveVariant = async (data) => {
        try {
            setSaving(true);
            setError("");

            if (selectedVariant) {
                await updateProductVariant(
                    productId,
                    selectedVariant.id,
                    data
                );
            } else {
                await createProductVariant(productId, {
                    ...data,
                    isDefault: false,
                });
            }

            setFormOpen(false);
            setSelectedVariant(null);

            notify.success(
                selectedVariant
                    ? "واریانت با موفقیت ویرایش شد."
                    : "واریانت جدید با موفقیت ایجاد شد."
            );

            await loadVariants();
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "ذخیره واریانت با خطا مواجه شد."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (variant) => {
        const confirmed = await confirm({
            title: "حذف واریانت",
            message: `آیا از حذف واریانت «${variant.name || variant.sku}» مطمئن هستید؟`,
            confirmText: "بله، حذف شود",
            cancelText: "انصراف",
            danger: true,
        });

        if (!confirmed) return;

        try {
            setError("");

            await deleteProductVariant(productId, variant.id);

            notify.success("واریانت با موفقیت حذف شد.");

            await loadVariants();
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "حذف واریانت با خطا مواجه شد."
                )
            );
        }
    };

    const handleSetDefault = async (variant) => {
        if (variant.isDefault) return;

        const confirmed = await confirm({
            title: "تغییر واریانت پیش‌فرض",
            message: `آیا می‌خواهی «${variant.name || variant.sku}» به‌عنوان واریانت پیش‌فرض انتخاب شود؟`,
            confirmText: "تأیید",
            cancelText: "انصراف",
        });

        if (!confirmed) return;

        try {
            setError("");

            await setDefaultProductVariant(productId, variant.id);

            notify.success(
                "واریانت پیش‌فرض با موفقیت تغییر کرد."
            );

            await loadVariants();
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "تغییر واریانت پیش‌فرض ناموفق بود."
                )
            );
        }
    };

    const openStockForm = (variant, operation) => {
        setStockVariant(variant);
        setStockOperation(operation);
        setStockQuantity("");
        setStockError("");
    };

    const closeStockForm = () => {
        if (stockSaving) return;

        setStockVariant(null);
        setStockQuantity("");
        setStockError("");
    };

    const handleStockSubmit = async (event) => {
        event.preventDefault();
        setStockError("");

        const quantity = Number(stockQuantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setStockError(
                "مقدار تغییر موجودی باید عدد صحیح و بزرگ‌تر از صفر باشد."
            );
            return;
        }

        if (
            stockOperation === "Decrease" &&
            quantity > stockVariant.stockQuantity
        ) {
            setStockError(
                "مقدار کاهش نمی‌تواند از موجودی فعلی بیشتر باشد."
            );
            return;
        }

        try {
            setStockSaving(true);

            await adjustProductVariantStock(
                productId,
                stockVariant.id,
                quantity,
                stockOperation
            );

            setStockVariant(null);
            setStockQuantity("");

            notify.success(
                stockOperation === "Increase"
                    ? "موجودی واریانت با موفقیت افزایش یافت."
                    : "موجودی واریانت با موفقیت کاهش یافت."
            );

            await loadVariants();
        } catch (err) {
            const code = err?.response?.data?.code;

            if (code === "ProductVariant.InsufficientStock") {
                setStockError(
                    "موجودی کافی برای این کاهش وجود ندارد."
                );
            } else if (code === "ProductVariant.StockOverflow") {
                setStockError(
                    "موجودی از حداکثر مقدار مجاز بیشتر می‌شود."
                );
            } else {
                notify.error(
                    getErrorMessage(
                        err,
                        "تغییر موجودی با خطا مواجه شد."
                    )
                );
            }
        } finally {
            setStockSaving(false);
        }
    };

    return (
        <section className="admin-variants-section">
            <div className="admin-variants-header">
                <div>
                    <h3>مدیریت واریانت‌ها</h3>
                    <p>
                        مدیریت مدل‌ها، قیمت‌ها و موجودی هر واریانت محصول
                    </p>
                </div>

                <div className="admin-variants-header__actions">
                    <button
                        type="button"
                        className="admin-variants-btn admin-variants-btn--secondary"
                        onClick={() => loadVariants()}
                        disabled={loading}
                        title="بارگذاری مجدد"
                    >
                        <RefreshCw size={16} />
                    </button>

                    <button
                        type="button"
                        className="admin-variants-btn admin-variants-btn--primary"
                        onClick={openCreateForm}
                    >
                        <Plus size={17} />
                        افزودن واریانت
                    </button>
                </div>
            </div>

            {error && (
                <div className="admin-variants-alert">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="admin-variants-state">
                    در حال دریافت واریانت‌ها...
                </div>
            ) : variants.length === 0 ? (
                <div className="admin-variants-state">
                    <Package size={30} />
                    <span>
                        واریانتی برای این محصول ثبت نشده است.
                    </span>

                    <button
                        type="button"
                        className="admin-variants-btn admin-variants-btn--primary"
                        onClick={openCreateForm}
                    >
                        <Plus size={16} />
                        افزودن اولین واریانت
                    </button>
                </div>
            ) : (
                <div className="admin-variants-list">
                    {variants.map((variant) => (
                        <article
                            className="admin-variant-card"
                            key={variant.id}
                        >
                            <div className="admin-variant-card__top">
                                <div className="admin-variant-card__identity">
                                    <h4>
                                        {variant.name || "بدون نام"}
                                    </h4>

                                    <span className="admin-variant-sku">
                                        SKU: {variant.sku}
                                    </span>
                                </div>

                                <div className="admin-variant-card__badges">
                                    {variant.isDefault && (
                                        <span className="admin-variant-badge admin-variant-badge--default">
                                            <Star size={13} />
                                            پیش‌فرض
                                        </span>
                                    )}

                                    <span
                                        className={`admin-variant-badge ${
                                            variant.isActive
                                                ? "admin-variant-badge--active"
                                                : "admin-variant-badge--inactive"
                                        }`}
                                    >
                                        {variant.isActive
                                            ? "فعال"
                                            : "غیرفعال"}
                                    </span>
                                </div>
                            </div>

                            <div className="admin-variant-card__details">
                                <div>
                                    <span>قیمت</span>
                                    <strong>
                                        {formatPrice(variant.price)} تومان
                                    </strong>
                                </div>

                                <div>
                                    <span>قیمت تخفیف</span>
                                    <strong>
                                        {variant.discountPrice != null
                                            ? `${formatPrice(variant.discountPrice)} تومان`
                                            : "—"}
                                    </strong>
                                </div>

                                <div>
                                    <span>موجودی</span>
                                    <strong>
                                        {formatPrice(variant.stockQuantity)}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-variant-card__actions">
                                {!variant.isDefault && (
                                    <button
                                        type="button"
                                        className="admin-variants-action admin-variants-action--default"
                                        onClick={() =>
                                            handleSetDefault(variant)
                                        }
                                    >
                                        <Star size={15} />
                                        تعیین پیش‌فرض
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="admin-variants-action"
                                    onClick={() =>
                                        openStockForm(variant, "Increase")
                                    }
                                >
                                    <ArrowUp size={15} />
                                    افزایش موجودی
                                </button>

                                <button
                                    type="button"
                                    className="admin-variants-action"
                                    onClick={() =>
                                        openStockForm(variant, "Decrease")
                                    }
                                >
                                    <ArrowDown size={15} />
                                    کاهش موجودی
                                </button>

                                <button
                                    type="button"
                                    className="admin-variants-action"
                                    onClick={() => openEditForm(variant)}
                                >
                                    <Pencil size={15} />
                                    ویرایش
                                </button>

                                <button
                                    type="button"
                                    className="admin-variants-action admin-variants-action--danger"
                                    onClick={() => handleDelete(variant)}
                                >
                                    <Trash2 size={15} />
                                    حذف
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {formOpen && (
                <ProductVariantFormModal
                    variant={selectedVariant}
                    saving={saving}
                    onClose={closeForm}
                    onSubmit={handleSaveVariant}
                />
            )}

            {stockVariant && (
                <div className="admin-variant-modal-backdrop">
                    <div
                        className="admin-variant-modal admin-stock-modal"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="admin-variant-modal__header">
                            <h3>
                                {stockOperation === "Increase"
                                    ? "افزایش موجودی"
                                    : "کاهش موجودی"}
                            </h3>
                        </div>

                        <form onSubmit={handleStockSubmit}>
                            <div className="admin-variant-modal__body">
                                <p className="admin-stock-variant-name">
                                    {stockVariant.name || stockVariant.sku}
                                </p>

                                <p className="admin-stock-current">
                                    موجودی فعلی:{" "}
                                    <strong>
                                        {formatPrice(
                                            stockVariant.stockQuantity
                                        )}
                                    </strong>
                                </p>

                                {stockError && (
                                    <div className="admin-variant-error">
                                        {stockError}
                                    </div>
                                )}

                                <div className="admin-variant-field">
                                    <label htmlFor="stock-quantity">
                                        مقدار{" "}
                                        {stockOperation === "Increase"
                                            ? "افزایش"
                                            : "کاهش"}
                                    </label>

                                    <input
                                        id="stock-quantity"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={stockQuantity}
                                        onChange={(event) =>
                                            setStockQuantity(
                                                event.target.value
                                            )
                                        }
                                        autoFocus
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-variant-modal__footer">
                                <button
                                    type="button"
                                    className="admin-variant-btn admin-variant-btn--secondary"
                                    onClick={closeStockForm}
                                    disabled={stockSaving}
                                >
                                    انصراف
                                </button>

                                <button
                                    type="submit"
                                    className="admin-variant-btn admin-variant-btn--primary"
                                    disabled={stockSaving}
                                >
                                    {stockSaving
                                        ? "در حال ثبت..."
                                        : "ثبت تغییر موجودی"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
