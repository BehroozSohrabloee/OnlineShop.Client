
import { useState } from "react";
import { X } from "lucide-react";

import { createProductAttribute, updateProductAttribute } from "../../../services/api/attributeService";

function AttributeFormModal({ attribute, onClose, onSuccess }) {
    const isEdit = Boolean(attribute);

    const [formData, setFormData] = useState({
        name: attribute?.name || "",
        code: attribute?.code || "",
        isVariantAttribute: attribute?.isVariantAttribute || false,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.code.trim()) {
            setError("نام و کد ویژگی الزامی هستند.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            if (isEdit) {
                await updateProductAttribute(attribute.id, formData);
            } else {
                await createProductAttribute(formData);
            }

            onSuccess();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.description ||
                err.response?.data?.message ||
                "ذخیره ویژگی با خطا مواجه شد."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-modal-backdrop" onMouseDown={onClose}>
            <div
                className="admin-modal"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="admin-modal-header">
                    <div>
                        <h2>{isEdit ? "ویرایش ویژگی" : "افزودن ویژگی جدید"}</h2>
                        <p>اطلاعات ویژگی را وارد کنید.</p>
                    </div>

                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="admin-form-group">
                        <label>نام ویژگی</label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="مثلاً رنگ"
                            autoFocus
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>کد ویژگی</label>
                        <input
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="مثلاً color"
                            dir="ltr"
                        />
                    </div>

                    <label className="admin-checkbox-row">
                        <input
                            type="checkbox"
                            name="isVariantAttribute"
                            checked={formData.isVariantAttribute}
                            onChange={handleChange}
                        />

                        <span>
                            این ویژگی مربوط به واریانت است
                        </span>
                    </label>

                    {error && (
                        <div className="admin-form-error">{error}</div>
                    )}

                    <div className="admin-modal-footer">
                        <button
                            type="button"
                            className="admin-cancel-button"
                            onClick={onClose}
                        >
                            انصراف
                        </button>

                        <button
                            type="submit"
                            className="admin-primary-button"
                            disabled={saving}
                        >
                            {saving ? "در حال ذخیره..." : "ذخیره"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AttributeFormModal;
