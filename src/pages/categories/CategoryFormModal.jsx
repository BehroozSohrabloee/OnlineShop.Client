
import { useEffect, useMemo, useState } from "react";
import { X, Save } from "lucide-react";
import {
    createCategory,
    updateCategory,
} from "../../services/api/categoryService";



const persianSlugDictionary = {
    "موبایل": "mobile",
    "تبلت": "tablet",
    "لپ": "laptop",
    "تاپ": "top",
    "کامپیوتر": "computer",
    "لوازم": "accessories",
    "جانبی": "accessories",
    "دیجیتال": "digital",
    "پوشاک": "clothing",
    "مردانه": "mens",
    "زنانه": "womens",
    "بچگانه": "kids",
    "خانه": "home",
    "آشپزخانه": "kitchen",
    "ورزشی": "sports",
    "زیبایی": "beauty",
    "سلامت": "health",
    "کتاب": "books",
    "اسباب": "toys",
    "بازی": "games",
    "صوتی": "audio",
    "تصویری": "video",
    "دوربین": "camera",
    "هدفون": "headphones",
    "ساعت": "watch",
    "هوشمند": "smart",
};

const generateSlug = (value) => {
    return value
        .trim()
        .toLowerCase()
        .replace(/[،,]/g, " ")
        .split(/\s+/)
        .map((word) => persianSlugDictionary[word] || word)
        .join("-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
};



function CategoryFormModal({
    category,
    categories,
    onClose,
    onSuccess,
}) {
    const isEdit = Boolean(category);

    const [form, setForm] = useState({
        name: "",
        slug: "",
        description: "",
        parentCategoryId: "",
        isActive: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setForm({
            name: category?.name || "",
            slug: category?.slug || "",
            description: category?.description || "",
            parentCategoryId: category?.parentCategoryId || "",
            isActive: category?.isActive ?? true,
        });
        setError("");
    }, [category]);

    // جلوگیری از انتخاب خود دسته‌بندی و زیردسته‌های آن به‌عنوان والد
    const excludedParentIds = useMemo(() => {
        if (!category) return new Set();

        const excluded = new Set([category.id]);
        let changed = true;

        while (changed) {
            changed = false;

            categories.forEach((item) => {
                if (
                    item.parentCategoryId &&
                    excluded.has(item.parentCategoryId) &&
                    !excluded.has(item.id)
                ) {
                    excluded.add(item.id);
                    changed = true;
                }
            });
        }

        return excluded;
    }, [category, categories]);

    const parentOptions = categories.filter(
        (item) => !excludedParentIds.has(item.id)
    );

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

   
const handleNameChange = (event) => {
    const name = event.target.value;

    setForm((current) => {
        const oldGeneratedSlug = generateSlug(current.name);

        const slugWasGenerated =
            !current.slug ||
            current.slug === oldGeneratedSlug;

        return {
            ...current,
            name,
            slug: slugWasGenerated
                ? generateSlug(name)
                : current.slug,
        };
    });
};


    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const name = form.name.trim();
        const slug = form.slug.trim();

        if (!name || !slug) {
            setError("نام و Slug دسته‌بندی الزامی هستند.");
            return;
        }

        const payload = {
            Name: name,
            Slug: slug,
            Description: form.description.trim() || null,
            ParentCategoryId: form.parentCategoryId || null,
        };

        try {
            setSaving(true);

            if (isEdit) {
                await updateCategory(category.id, {
                    Id: category.id,
                    ...payload,
                    IsActive: form.isActive,
                });
            } else {
                await createCategory(payload);
            }

            await onSuccess();
        } catch (err) {
            const responseData = err.response?.data;

            setError(
                responseData?.description ||
                responseData?.Description ||
                (responseData?.code === "Category.DuplicateSlug"
                    ? "این Slug قبلاً استفاده شده است."
                    : responseData?.Code === "Category.DuplicateSlug"
                        ? "این Slug قبلاً استفاده شده است."
                        : "ذخیره اطلاعات با خطا مواجه شد.")
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="admin-modal-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <div
                className="admin-category-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-modal-title"
            >
                <div className="admin-modal-header">
                    <div>
                        <h2 id="category-modal-title">
                            {isEdit ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
                        </h2>
                        <p>
                            اطلاعات دسته‌بندی را وارد کنید.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="بستن"
                    >
                        <X size={21} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="admin-modal-body">
                        <div className="admin-form-group">
                            <label htmlFor="category-name">
                                نام دسته‌بندی *
                            </label>
                            <input
                                id="category-name"
                                name="name"
                                value={form.name}
                                onChange={handleNameChange}
                                placeholder="مثلاً موبایل و تبلت"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="admin-form-group">
                            <label htmlFor="category-slug">
                                Slug *
                            </label>
                            <input
                                id="category-slug"
                                name="slug"
                                value={form.slug}
                                onChange={handleChange}
                                placeholder="mobile-and-tablet"
                                dir="ltr"
                                maxLength={200}
                                required
                            />
                            <small>
                                آدرس یکتای دسته‌بندی؛ امکان ویرایش دستی وجود دارد.
                            </small>
                        </div>

                        <div className="admin-form-group">
                            <label htmlFor="category-parent">
                                دسته‌بندی والد
                            </label>
                            <select
                                id="category-parent"
                                name="parentCategoryId"
                                value={form.parentCategoryId}
                                onChange={handleChange}
                            >
                                <option value="">بدون والد (دسته‌بندی اصلی)</option>

                                {parentOptions.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="admin-form-group">
                            <label htmlFor="category-description">
                                توضیحات
                            </label>
                            <textarea
                                id="category-description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder="توضیحات دسته‌بندی..."
                            />
                        </div>

                        {isEdit && (
                            <label className="admin-form-checkbox">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={form.isActive}
                                    onChange={handleChange}
                                />
                                دسته‌بندی فعال باشد
                            </label>
                        )}

                        {error && (
                            <div className="admin-form-error">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="admin-modal-footer">
                        <button
                            type="button"
                            className="admin-secondary-button"
                            onClick={onClose}
                            disabled={saving}
                        >
                            انصراف
                        </button>

                        <button
                            type="submit"
                            className="admin-primary-button"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving
                                ? "در حال ذخیره..."
                                : isEdit
                                    ? "ذخیره تغییرات"
                                    : "ایجاد دسته‌بندی"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CategoryFormModal;
