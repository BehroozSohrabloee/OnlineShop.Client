
import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Settings2,
    Layers,
    Package,
    SlidersHorizontal,
} from "lucide-react";

import {
    getProductAttributes,
    deleteProductAttribute,
} from "../../../services/api/attributeService";

import AttributeFormModal from "./AttributeFormModal";
import AttributeOptionsModal from "./AttributeOptionsModal";
import "./AttributesPage.css";

function AttributesPage() {
    const [attributes, setAttributes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [showAttributeModal, setShowAttributeModal] = useState(false);
    const [selectedAttribute, setSelectedAttribute] = useState(null);

    const [showOptionsModal, setShowOptionsModal] = useState(false);
    const [optionsAttribute, setOptionsAttribute] = useState(null);

    const loadAttributes = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProductAttributes();
            setAttributes(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                err.response?.data?.description ||
                "خطا در دریافت فهرست ویژگی‌ها"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAttributes();
    }, [loadAttributes]);

    const handleCreate = () => {
        setSelectedAttribute(null);
        setShowAttributeModal(true);
    };

    const handleEdit = (attribute) => {
        setSelectedAttribute(attribute);
        setShowAttributeModal(true);
    };

    const handleManageOptions = (attribute) => {
        setOptionsAttribute(attribute);
        setShowOptionsModal(true);
    };

    const handleDelete = async (attribute) => {
        const confirmed = window.confirm(
            `آیا از حذف ویژگی «${attribute.name}» اطمینان دارید؟`
        );

        if (!confirmed) return;

        try {
            await deleteProductAttribute(attribute.id);
            await loadAttributes();
        } catch (err) {
            console.error(err);

            const message =
                err.response?.data?.description ||
                err.response?.data?.message ||
                "حذف ویژگی با خطا مواجه شد";

            alert(message);
        }
    };

    const filteredAttributes = attributes.filter((attribute) => {
        const term = searchTerm.trim().toLowerCase();

        return (
            attribute.name?.toLowerCase().includes(term) ||
            attribute.code?.toLowerCase().includes(term)
        );
    });

    const variantCount = attributes.filter(
        (item) => item.isVariantAttribute
    ).length;

    const generalCount = attributes.length - variantCount;

    return (
        <div className="admin-attributes">
            <div className="admin-page-header">
                <div>
                    <h1>مدیریت ویژگی‌ها</h1>
                    <p>
                        مدیریت ویژگی‌های کالا و گزینه‌های قابل انتخاب
                    </p>
                </div>

                <button
                    className="admin-primary-button"
                    onClick={handleCreate}
                >
                    <Plus size={18} />
                    افزودن ویژگی
                </button>
            </div>

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <Layers size={25} />
                    <div>
                        <span>تعداد کل ویژگی‌ها</span>
                        <strong>{attributes.length}</strong>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <Package size={25} />
                    <div>
                        <span>ویژگی‌های عمومی</span>
                        <strong>{generalCount}</strong>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <SlidersHorizontal size={25} />
                    <div>
                        <span>ویژگی‌های واریانت</span>
                        <strong>{variantCount}</strong>
                    </div>
                </div>
            </div>

            <div className="admin-toolbar">
                <div className="admin-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="جستجو بر اساس نام یا کد ویژگی..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <button
                    className="admin-secondary-button"
                    onClick={loadAttributes}
                    title="بارگذاری مجدد"
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "admin-spinning" : ""}
                    />
                </button>
            </div>

            {error && (
                <div className="admin-error-state">
                    <span>{error}</span>
                    <button onClick={loadAttributes}>تلاش مجدد</button>
                </div>
            )}

            {!error && (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ردیف</th>
                                <th>نام ویژگی</th>
                                <th>کد ویژگی</th>
                                <th>نوع کاربرد</th>
                                <th>عملیات</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="admin-table-message">
                                        در حال دریافت اطلاعات...
                                    </td>
                                </tr>
                            ) : filteredAttributes.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="admin-table-message">
                                        ویژگی‌ای یافت نشد.
                                    </td>
                                </tr>
                            ) : (
                                filteredAttributes.map((attribute, index) => (
                                    <tr key={attribute.id}>
                                        <td>{index + 1}</td>

                                        <td className="admin-attribute-name">
                                            {attribute.name}
                                        </td>

                                        <td>
                                            <span className="admin-attribute-code">
                                                {attribute.code}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    attribute.isVariantAttribute
                                                        ? "admin-attribute-type variant"
                                                        : "admin-attribute-type general"
                                                }
                                            >
                                                {attribute.isVariantAttribute
                                                    ? "ویژگی واریانت"
                                                    : "ویژگی عمومی"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-table-actions">
                                                <button
                                                    className="admin-icon-button options"
                                                    title="مدیریت گزینه‌ها"
                                                    onClick={() =>
                                                        handleManageOptions(attribute)
                                                    }
                                                >
                                                    <Settings2 size={17} />
                                                </button>

                                                <button
                                                    className="admin-icon-button edit"
                                                    title="ویرایش"
                                                    onClick={() =>
                                                        handleEdit(attribute)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="admin-icon-button delete"
                                                    title="حذف"
                                                    onClick={() =>
                                                        handleDelete(attribute)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showAttributeModal && (
                <AttributeFormModal
                    attribute={selectedAttribute}
                    onClose={() => setShowAttributeModal(false)}
                    onSuccess={() => {
                        setShowAttributeModal(false);
                        loadAttributes();
                    }}
                />
            )}

            {showOptionsModal && optionsAttribute && (
                <AttributeOptionsModal
                    attribute={optionsAttribute}
                    onClose={() => {
                        setShowOptionsModal(false);
                        setOptionsAttribute(null);
                    }}
                />
            )}
        </div>
    );
}

export default AttributesPage;

