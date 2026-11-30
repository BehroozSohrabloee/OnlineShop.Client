
import "./CategoriesPage.css";
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Plus,
    Search,
    FolderTree,
    Pencil,
    Trash2,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    XCircle,
} from "lucide-react";

import {
    getCategories,
    deleteCategory,
} from "../../services/api/categoryService";

import CategoryFormModal from "../categories/CategoryFormModal";

function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [reloadKey, setReloadKey] = useState(0);

    // دریافت دسته‌بندی‌ها
    const loadCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getCategories();

            setCategories(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "خطا در دریافت دسته‌بندی‌ها"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCategories();
    }, [loadCategories, reloadKey]);

    // دسته‌بندی‌های فیلترشده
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

    // پیدا کردن نام دسته‌بندی والد
    const getParentName = (parentCategoryId) => {
        if (!parentCategoryId) {
            return "دسته‌بندی اصلی";
        }

        const parent = categories.find(
            (category) => category.id === parentCategoryId
        );

        return parent?.name || "نامشخص";
    };

    // آمار دسته‌بندی‌ها
    const activeCount = categories.filter(
        (category) => category.isActive
    ).length;

    const inactiveCount = categories.length - activeCount;

    // ایجاد دسته‌بندی
    const handleCreate = () => {
        setSelectedCategory(null);
        setShowForm(true);
    };

    // ویرایش دسته‌بندی
    const handleEdit = (category) => {
        setSelectedCategory(category);
        setShowForm(true);
    };

    // حذف دسته‌بندی
    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `آیا از حذف دسته‌بندی «${category.name}» اطمینان دارید؟`
        );

        if (!confirmed) return;

        try {
            await deleteCategory(category.id);

            setReloadKey((current) => current + 1);
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "حذف دسته‌بندی انجام نشد. ممکن است این دسته‌بندی دارای کالا یا زیرمجموعه باشد.";

            alert(message);
        }
    };

    // پس از ذخیره فرم
    const handleFormSuccess = () => {
        setShowForm(false);
        setSelectedCategory(null);
        setReloadKey((current) => current + 1);
    };

    return (
        <div className="admin-categories">

            {/* Header */}
            <div className="admin-page-header">
                <div>
                    <h1>مدیریت دسته‌بندی‌ها</h1>
                    <p>
                        ایجاد، ویرایش و مدیریت دسته‌بندی‌های فروشگاه
                    </p>
                </div>

                <button
                    className="admin-primary-button"
                    onClick={handleCreate}
                >
                    <Plus size={18} />
                    دسته‌بندی جدید
                </button>
            </div>

            {/* Statistics */}
            <div className="admin-stats-grid">

                <div className="admin-stat-card">
                    <FolderTree size={24} />
                    <div>
                        <span>کل دسته‌بندی‌ها</span>
                        <strong>{categories.length}</strong>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <CheckCircle2 size={24} />
                    <div>
                        <span>دسته‌بندی فعال</span>
                        <strong>{activeCount}</strong>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <XCircle size={24} />
                    <div>
                        <span>دسته‌بندی غیرفعال</span>
                        <strong>{inactiveCount}</strong>
                    </div>
                </div>

            </div>

            {/* Toolbar */}
            <div className="admin-toolbar">

                <div className="admin-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="جستجوی نام یا Slug دسته‌بندی..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="active">فعال</option>
                    <option value="inactive">غیرفعال</option>
                </select>

                <button
                    className="admin-secondary-button"
                    onClick={() => setReloadKey((current) => current + 1)}
                    title="بارگذاری مجدد"
                >
                    <RefreshCw size={17} />
                </button>

            </div>

            {/* Loading */}
            {loading && (
                <div className="admin-empty-state">
                    <p>در حال دریافت دسته‌بندی‌ها...</p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="admin-error-state">
                    <AlertCircle size={22} />
                    <p>{error}</p>

                    <button
                        onClick={() =>
                            setReloadKey((current) => current + 1)
                        }
                    >
                        تلاش مجدد
                    </button>
                </div>
            )}

            {/* Table */}
            {!loading && !error && (
                <div className="admin-table-wrapper">

                    <table className="admin-table">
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
                            {filteredCategories.length > 0 ? (
                                filteredCategories.map((category) => (
                                    <tr key={category.id}>

                                        <td>
                                            <strong>{category.name}</strong>
                                        </td>

                                        <td>
                                            <span className="admin-category-slug">
                                                {category.slug}
                                            </span>
                                        </td>

                                        <td>
                                            {getParentName(
                                                category.parentCategoryId
                                            )}
                                        </td>

                                        <td>
                                            {category.isActive ? (
                                                <span className="admin-status active">
                                                    فعال
                                                </span>
                                            ) : (
                                                <span className="admin-status inactive">
                                                    غیرفعال
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <div className="admin-table-actions">

                                                <button
                                                    className="admin-icon-button edit"
                                                    title="ویرایش"
                                                    onClick={() =>
                                                        handleEdit(category)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="admin-icon-button delete"
                                                    title="حذف"
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5">
                                        <div className="admin-empty-state">
                                            <FolderTree size={42} />
                                            <p>
                                                دسته‌بندی‌ای پیدا نشد.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                </div>
            )}

            {/* Create / Edit Modal */}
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
