
import {useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    FolderTree,
    RefreshCw,
    Pencil,
    Trash2,
} from "lucide-react";

import { getCategories } from "../../services/api/categoryService";
import CategoryFormModal from "./CategoryFormModal";
import { deleteCategory } from "../../services/api/categoryService";

function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const loadCategories = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError("");

            const data = await getCategories({}, { signal });

            setCategories(data);
        } catch (err) {
            if (err.code !== "ERR_CANCELED") {
                setError(
                    err.response?.data?.description ||
                    err.response?.data?.Description ||
                    "دریافت دسته‌بندی‌ها با خطا مواجه شد."
                );
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        loadCategories(controller.signal);

        return () => controller.abort();
    }, [loadCategories]);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesSearch =
                category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                category.slug?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && category.isActive) ||
                (statusFilter === "inactive" && !category.isActive);

            return matchesSearch && matchesStatus;
        });
    }, [categories, searchTerm, statusFilter]);

    const handleCreate = () => {
        setSelectedCategory(null);
        setShowForm(true);
    };

    const handleEdit = (category) => {
        setSelectedCategory(category);
        setShowForm(true);
    };

    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `آیا از حذف دسته‌بندی «${category.name}» مطمئن هستید؟`
        );

        if (!confirmed) return;

        try {
            await deleteCategory(category.id);
            await loadCategories();
        } catch (err) {
            const data = err.response?.data;

            const message =
                data?.description ||
                data?.Description ||
                "حذف دسته‌بندی با خطا مواجه شد.";

            window.alert(message);
        }
    };

    const handleFormSuccess = async () => {
        setShowForm(false);
        setSelectedCategory(null);
        await loadCategories();
    };

    const getParentName = (parentId) => {
        if (!parentId) return "دسته‌بندی اصلی";

        return (
            categories.find((item) => item.id === parentId)?.name ||
            "نامشخص"
        );
    };

    return (
        <div className="admin-categories">
            <div className="admin-page-title">
                <div>
                    <h2>مدیریت دسته‌بندی‌ها</h2>
                    <p>ایجاد، مشاهده و مدیریت دسته‌بندی‌های فروشگاه</p>
                </div>

                <button className="admin-primary-button" onClick={handleCreate}>
                    <Plus size={18} />
                    دسته‌بندی جدید
                </button>
            </div>

            <div className="admin-category-stats">
                <div className="admin-category-stat">
                    <span>کل دسته‌بندی‌ها</span>
                    <strong>{categories.length}</strong>
                </div>

                <div className="admin-category-stat">
                    <span>دسته‌بندی‌های فعال</span>
                    <strong>
                        {categories.filter((item) => item.isActive).length}
                    </strong>
                </div>

                <div className="admin-category-stat">
                    <span>دسته‌بندی‌های غیرفعال</span>
                    <strong>
                        {categories.filter((item) => !item.isActive).length}
                    </strong>
                </div>
            </div>

            <div className="admin-category-toolbar">
                <div className="admin-search-box">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="جستجو بر اساس نام یا Slug..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="active">فعال</option>
                    <option value="inactive">غیرفعال</option>
                </select>

                <button
                    className="admin-refresh-button"
                    onClick={() => loadCategories()}
                    title="بارگذاری مجدد"
                >
                    <RefreshCw size={18} />
                </button>
            </div>

            <div className="admin-category-table-wrapper">
                {loading ? (
                    <div className="admin-category-message">
                        در حال دریافت اطلاعات...
                    </div>
                ) : error ? (
                    <div className="admin-category-message admin-error">
                        <p>{error}</p>
                        <button onClick={() => loadCategories()}>
                            تلاش مجدد
                        </button>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="admin-category-message">
                        <FolderTree size={35} />
                        <p>دسته‌بندی‌ای پیدا نشد.</p>
                    </div>
                ) : (
                    <table className="admin-category-table">
                        <thead>
                            <tr>
                                <th>نام دسته‌بندی</th>
                                <th>Slug</th>
                                <th>دسته‌بندی والد</th>
                                <th>وضعیت</th>
                                <th>عملیات</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCategories.map((category) => (
                                <tr key={category.id}>
                                    <td>
                                        <div className="admin-category-name">
                                            <FolderTree size={19} />
                                            <strong>{category.name}</strong>
                                        </div>
                                    </td>

                                    <td>
                                        <span className="admin-category-slug">
                                            {category.slug}
                                        </span>
                                    </td>

                                    <td>
                                        {getParentName(category.parentCategoryId)}
                                    </td>

                                    <td>
                                        <span
                                            className={`admin-status ${category.isActive
                                                    ? "active"
                                                    : "inactive"
                                                }`}
                                        >
                                            {category.isActive ? "فعال" : "غیرفعال"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="admin-category-actions">
                                            <button
                                                title="ویرایش"
                                                onClick={() => handleEdit(category)}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                title="حذف"
                                                onClick={() => handleDelete(category)}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="admin-category-footer">
                تعداد نتایج: {filteredCategories.length}
            </div>

            {showForm && (
                <CategoryFormModal
                    category={selectedCategory}
                    categories={categories}
                    onClose={() => {
                        setShowForm(false);
                        setSelectedCategory(null);
                    }}
                    onSuccess={handleFormSuccess}
                />
            )}

        </div>
    );
}

export default CategoriesPage;
