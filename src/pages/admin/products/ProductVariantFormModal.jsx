
import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";
import { useNotification } from "../../../context/NotificationContext";
import "./ProductVariantFormModal.css";

const createInitialForm = (variant) => ({
    sku: variant?.sku ?? "",
    name: variant?.name ?? "",
    price: variant?.price ?? "",
    discountPrice: variant?.discountPrice ?? "",
    stockQuantity: variant?.stockQuantity ?? 0,
    isActive: variant?.isActive ?? true,
});

export default function ProductVariantFormModal({
    variant = null,
    onClose,
    onSubmit,
    saving = false,
}) {
    const isEdit = Boolean(variant);

    const { notify } = useNotification();

    const [form, setForm] = useState(() => createInitialForm(variant));
    const [error, setError] = useState("");

    useEffect(() => {
        setForm(createInitialForm(variant));
        setError("");
    }, [variant]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        event.stopPropagation();

        setError("");

        if (!form.sku.trim()) {
            setError("وارد کردن SKU الزامی است.");
            return;
        }

        if (form.price === "" || Number(form.price) <= 0) {
            setError("قیمت باید بیشتر از صفر باشد.");
            return;
        }

        if (
            form.discountPrice !== "" &&
            Number(form.discountPrice) < 0
        ) {
            setError("قیمت تخفیف نمی‌تواند منفی باشد.");
            return;
        }

        if (
            form.discountPrice !== "" &&
            Number(form.discountPrice) >= Number(form.price)
        ) {
            setError("قیمت تخفیف باید کمتر از قیمت اصلی باشد.");
            return;
        }

        if (
            form.stockQuantity === "" ||
            !Number.isInteger(Number(form.stockQuantity)) ||
            Number(form.stockQuantity) < 0
        ) {
            setError("موجودی باید یک عدد صحیح و غیرمنفی باشد.");
            return;
        }

        try {
            await onSubmit({
                ...form,
                sku: form.sku.trim(),
                name: form.name.trim(),
                price: Number(form.price),
                discountPrice:
                    form.discountPrice === ""
                        ? null
                        : Number(form.discountPrice),
                stockQuantity: Number(form.stockQuantity),
                isActive: Boolean(form.isActive),
            });
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.title ||
                err?.message ||
                "ذخیره واریانت با خطا مواجه شد.";

            setError(message);
            notify.error(message);
        }
    };

    return (
        <div
            className="admin-variant-modal-backdrop"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose();
                }
            }}
        >
            <div
                className="admin-variant-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="variant-modal-title"
            >
                <div className="admin-variant-modal__header">
                    <h3 id="variant-modal-title">
                        {isEdit
                            ? "ویرایش واریانت"
                            : "افزودن واریانت"}
                    </h3>

                    <button
                        type="button"
                        className="admin-variant-icon-button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="بستن"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="admin-variant-modal__body">
                        {error && (
                            <div className="admin-variant-error">
                                {error}
                            </div>
                        )}

                        <div className="admin-variant-form-grid">
                            <div className="admin-variant-field">
                                <label htmlFor="variant-sku">
                                    SKU *
                                </label>

                                <input
                                    id="variant-sku"
                                    name="sku"
                                    value={form.sku}
                                    onChange={handleChange}
                                    placeholder="مثلاً SAM-S25-BLK-128"
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div className="admin-variant-field">
                                <label htmlFor="variant-name">
                                    نام واریانت
                                </label>

                                <input
                                    id="variant-name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="مثلاً مشکی - ۱۲۸ گیگابایت"
                                    maxLength={200}
                                />
                            </div>

                            <div className="admin-variant-field">
                                <label htmlFor="variant-price">
                                    قیمت اصلی *
                                </label>

                                <input
                                    id="variant-price"
                                    name="price"
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={form.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-variant-field">
                                <label htmlFor="variant-discount">
                                    قیمت با تخفیف
                                </label>

                                <input
                                    id="variant-discount"
                                    name="discountPrice"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.discountPrice}
                                    onChange={handleChange}
                                    placeholder="اختیاری"
                                />
                            </div>

                            <div className="admin-variant-field">
                                <label htmlFor="variant-stock">
                                    موجودی اولیه *
                                </label>

                                <input
                                    id="variant-stock"
                                    name="stockQuantity"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.stockQuantity}
                                    onChange={handleChange}
                                    required
                                />

                                <small>
                                    برای تغییر موجودی بعدی از بخش مدیریت
                                    موجودی استفاده کن.
                                </small>
                            </div>
                        </div>

                        <label className="admin-variant-checkbox">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={form.isActive}
                                onChange={handleChange}
                            />

                            <span>واریانت فعال باشد</span>
                        </label>

                        {isEdit && (
                            <p className="admin-variant-hint">
                                برای تغییر واریانت پیش‌فرض از گزینه
                                «تعیین پیش‌فرض» در فهرست واریانت‌ها
                                استفاده کن.
                            </p>
                        )}
                    </div>

                    <div className="admin-variant-modal__footer">
                        <button
                            type="button"
                            className="admin-variant-btn admin-variant-btn--secondary"
                            onClick={onClose}
                            disabled={saving}
                        >
                            انصراف
                        </button>

                        <button
                            type="submit"
                            className="admin-variant-btn admin-variant-btn--primary"
                            disabled={saving}
                        >
                            <Save size={16} />

                            {saving
                                ? "در حال ذخیره..."
                                : "ذخیره"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
