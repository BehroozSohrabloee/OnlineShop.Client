
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Check, Ban } from "lucide-react";

import {
    getProductAttributeOptions,
    createProductAttributeOption,
    updateProductAttributeOption,
    deleteProductAttributeOption,
} from "../../../services/api/attributeService";

function AttributeOptionsModal({ attribute, onClose }) {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [editingOption, setEditingOption] = useState(null);

    const [formData, setFormData] = useState({
        value: "",
        displayName: "",
        displayOrder: 0,
        isActive: true,
    });

    const loadOptions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProductAttributeOptions(attribute.id);
            setOptions(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.description ||
                err.response?.data?.message ||
                "خطا در دریافت گزینه‌ها"
            );
        } finally {
            setLoading(false);
        }
    }, [attribute.id]);

    useEffect(() => {
        loadOptions();
    }, [loadOptions]);

    const resetForm = () => {
        setEditingOption(null);
        setFormData({
            value: "",
            displayName: "",
            displayOrder: 0,
            isActive: true,
        });
        setError("");
    };

    const handleEdit = (option) => {
        setEditingOption(option);

        setFormData({
            value: option.value || "",
            displayName: option.displayName || "",
            displayOrder: option.displayOrder ?? 0,
            isActive: option.isActive,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.value.trim()) {
            setError("مقدار گزینه الزامی است.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            if (editingOption) {
                await updateProductAttributeOption(editingOption.id, formData);
            } else {
                await createProductAttributeOption({
                    productAttributeId: attribute.id,
                    ...formData,
                });
            }

            resetForm();
            await loadOptions();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.description ||
                err.response?.data?.message ||
                "ذخیره گزینه با خطا مواجه شد."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (option) => {
        if (!window.confirm(`آیا گزینه «${option.value}» حذف شود؟`)) {
            return;
        }

        try {
            await deleteProductAttributeOption(option.id);
            await loadOptions();
        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.description ||
                err.response?.data?.message ||
                "حذف گزینه امکان‌پذیر نیست."
            );
        }
    };

    const handleToggleActive = async (option) => {
        try {
            await updateProductAttributeOption(option.id, {
                value: option.value,
                displayName: option.displayName,
                displayOrder: option.displayOrder,
                isActive: !option.isActive,
            });

            await loadOptions();
        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.description ||
                err.response?.data?.message ||
                "تغییر وضعیت گزینه انجام نشد."
            );
        }
    };

    return (
        <div className="admin-modal-backdrop" onMouseDown={onClose}>
            <div
                className="admin-modal admin-options-modal"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="admin-modal-header">
                    <div>
                        <h2>مدیریت گزینه‌ها</h2>
                        <p>
                            ویژگی: <strong>{attribute.name}</strong>
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form className="admin-option-form" onSubmit={handleSubmit}>
                    <div className="admin-option-form-grid">
                        <div className="admin-form-group">
                            <label>مقدار گزینه</label>
                            <input
                                value={formData.value}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        value: e.target.value,
                                    }))
                                }
                                placeholder="مثلاً black"
                            />
                        </div>

                        <div className="admin-form-group">
                            <label>عنوان نمایشی</label>
                            <input
                                value={formData.displayName}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        displayName: e.target.value,
                                    }))
                                }
                                placeholder="مثلاً مشکی"
                            />
                        </div>

                        <div className="admin-form-group">
                            <label>ترتیب نمایش</label>
                            <input
                                type="number"
                                min="0"
                                value={formData.displayOrder}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        displayOrder: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>

                    {editingOption && (
                        <label className="admin-checkbox-row">
                            <input
                                type="checkbox"
                                checked={formData.isActive}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        isActive: e.target.checked,
                                    }))
                                }
                            />
                            <span>گزینه فعال باشد</span>
                        </label>
                    )}

                    {error && (
                        <div className="admin-form-error">{error}</div>
                    )}

                    <div className="admin-option-form-actions">
                        {editingOption && (
                            <button
                                type="button"
                                className="admin-cancel-button"
                                onClick={resetForm}
                            >
                                انصراف از ویرایش
                            </button>
                        )}

                        <button
                            type="submit"
                            className="admin-primary-button"
                            disabled={saving}
                        >
                            <Plus size={17} />
                            {saving
                                ? "در حال ذخیره..."
                                : editingOption
                                    ? "ذخیره تغییرات"
                                    : "افزودن گزینه"}
                        </button>
                    </div>
                </form>

                <div className="admin-options-list">
                    <h3>فهرست گزینه‌ها</h3>

                    {loading ? (
                        <div className="admin-table-message">
                            در حال دریافت گزینه‌ها...
                        </div>
                    ) : options.length === 0 ? (
                        <div className="admin-table-message">
                            هنوز گزینه‌ای ثبت نشده است.
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>مقدار</th>
                                        <th>عنوان نمایشی</th>
                                        <th>ترتیب</th>
                                        <th>وضعیت</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {options
                                        .slice()
                                        .sort(
                                            (a, b) =>
                                                a.displayOrder - b.displayOrder
                                        )
                                        .map((option) => (
                                            <tr key={option.id}>
                                                <td>
                                                    <span className="admin-attribute-code">
                                                        {option.value}
                                                    </span>
                                                </td>

                                                <td>
                                                    {option.displayName || "—"}
                                                </td>

                                                <td>{option.displayOrder}</td>

                                                <td>
                                                    <span
                                                        className={
                                                            option.isActive
                                                                ? "admin-status active"
                                                                : "admin-status inactive"
                                                        }
                                                    >
                                                        {option.isActive
                                                            ? "فعال"
                                                            : "غیرفعال"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="admin-table-actions">
                                                        <button
                                                            type="button"
                                                            className="admin-icon-button edit"
                                                            title="ویرایش"
                                                            onClick={() =>
                                                                handleEdit(option)
                                                            }
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="admin-icon-button"
                                                            title={
                                                                option.isActive
                                                                    ? "غیرفعال کردن"
                                                                    : "فعال کردن"
                                                            }
                                                            onClick={() =>
                                                                handleToggleActive(option)
                                                            }
                                                        >
                                                            {option.isActive
                                                                ? <Ban size={16} />
                                                                : <Check size={16} />}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="admin-icon-button delete"
                                                            title="حذف"
                                                            onClick={() =>
                                                                handleDelete(option)
                                                            }
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AttributeOptionsModal;
