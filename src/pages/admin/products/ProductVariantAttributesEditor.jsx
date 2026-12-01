
import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2, RefreshCw } from "lucide-react";

import {
    getProductAttributes,
    getProductAttributeOptions,
} from "../../../services/api/attributeService";

import {
    assignProductVariantAttributeValue,
    updateProductVariantAttributeValue,
    deleteProductVariantAttributeValue,
    getProductVariantAttributes,
} from "../../../services/api/productService";

import "./ProductVariantAttributesEditor.css";

function ProductVariantAttributesEditor({ productId, variants = [] }) {
    const [attributes, setAttributes] = useState([]);
    const [optionsByAttribute, setOptionsByAttribute] = useState({});
    const [assignedByVariant, setAssignedByVariant] = useState({});
    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [drafts, setDrafts] = useState({});
    const [loading, setLoading] = useState(true);
    const [savingKey, setSavingKey] = useState("");
    const [deletingKey, setDeletingKey] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const allAttributes = await getProductAttributes();

                const variantAttributes = (allAttributes ?? []).filter(
                    (item) => item.isVariantAttribute
                );

                const optionsEntries = await Promise.all(
                    variantAttributes.map(async (attribute) => {
                        const options = await getProductAttributeOptions(
                            attribute.id
                        );

                        return [attribute.id, options ?? []];
                    })
                );

                const assignedEntries = await Promise.all(
                    variants.map(async (variant) => {
                        try {
                            const result = await getProductVariantAttributes(
                                productId,
                                variant.id
                            );

                            return [
                                variant.id,
                                Array.isArray(result)
                                    ? result
                                    : result?.attributes ?? [],
                            ];
                        } catch {
                            return [
                                variant.id,
                                variant.attributes ?? [],
                            ];
                        }
                    })
                );

                if (cancelled) return;

                setAttributes(variantAttributes);
                setOptionsByAttribute(
                    Object.fromEntries(optionsEntries)
                );
                setAssignedByVariant(
                    Object.fromEntries(assignedEntries)
                );
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.description ||
                        err.response?.data?.Description ||
                        "دریافت اطلاعات ویژگی‌های واریانت با خطا مواجه شد."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        if (productId && variants.length > 0) {
            loadData();
        } else {
            setLoading(false);
            setAssignedByVariant({});
        }

        return () => {
            cancelled = true;
        };
    }, [productId, variants]);

    const attributeMap = useMemo(
        () => new Map(attributes.map((item) => [item.id, item])),
        [attributes]
    );

    const getDraftKey = (variantId, attributeId) =>
        `${variantId}:${attributeId}`;

    const getDraft = (variantId, attribute, existing = null) => {
        const key = getDraftKey(variantId, attribute.id);

        if (drafts[key]) return drafts[key];

        const options = optionsByAttribute[attribute.id] ?? [];

        if (existing) {
            return {
                mode: existing.productAttributeOptionId
                    ? "option"
                    : "custom",
                optionId: existing.productAttributeOptionId ?? "",
                customValue: existing.value ?? "",
            };
        }

        return {
            mode: options.some((item) => item.isActive)
                ? "option"
                : "custom",
            optionId: "",
            customValue: "",
        };
    };

    const changeDraft = (variantId, attributeId, changes) => {
        const key = getDraftKey(variantId, attributeId);
        const attribute = attributeMap.get(attributeId);

        if (!attribute) return;

        setDrafts((current) => ({
            ...current,
            [key]: {
                ...getDraft(
                    variantId,
                    attribute,
                    (assignedByVariant[variantId] ?? []).find(
                        (item) => item.attributeId === attributeId
                    )
                ),
                ...changes,
            },
        }));
    };

    const refreshVariantAttributes = async (variantId) => {
        const result = await getProductVariantAttributes(
            productId,
            variantId
        );

        const values = Array.isArray(result)
            ? result
            : result?.attributes ?? [];

        setAssignedByVariant((current) => ({
            ...current,
            [variantId]: values,
        }));

        setDrafts((current) => {
            const next = { ...current };

            Object.keys(next).forEach((key) => {
                if (key.startsWith(`${variantId}:`)) {
                    delete next[key];
                }
            });

            return next;
        });
    };

    const handleSave = async (variantId, attribute, existing = null) => {
        const key = getDraftKey(variantId, attribute.id);
        const draft = getDraft(variantId, attribute, existing);

        const optionId =
            draft.mode === "option" ? draft.optionId || null : null;

        const customValue =
            draft.mode === "custom"
                ? draft.customValue.trim() || null
                : null;

        if (!optionId && !customValue) {
            setError("لطفاً یک گزینه یا مقدار متنی انتخاب کنید.");
            return;
        }

        if (optionId && customValue) {
            setError("فقط یکی از گزینه‌ها یا مقدار متنی را وارد کنید.");
            return;
        }

        try {
            setSavingKey(key);
            setError("");
            setSuccess("");

            const payload = {
                productAttributeOptionId: optionId,
                customValue,
            };

            if (existing) {
                await updateProductVariantAttributeValue(
                    productId,
                    variantId,
                    existing.id,
                    payload
                );
            } else {
                await assignProductVariantAttributeValue(
                    productId,
                    variantId,
                    {
                        productAttributeId: attribute.id,
                        ...payload,
                    }
                );
            }

            await refreshVariantAttributes(variantId);
            setSuccess("ویژگی واریانت با موفقیت ذخیره شد.");
        } catch (err) {
            setError(
                err.response?.data?.description ||
                err.response?.data?.Description ||
                "ذخیره ویژگی واریانت با خطا مواجه شد."
            );
        } finally {
            setSavingKey("");
        }
    };

    const handleDelete = async (variantId, attributeValueId) => {
        if (!window.confirm("از حذف این ویژگی اطمینان دارید؟")) return;

        const key = `${variantId}:${attributeValueId}`;

        try {
            setDeletingKey(key);
            setError("");
            setSuccess("");

            await deleteProductVariantAttributeValue(
                productId,
                variantId,
                attributeValueId
            );

            await refreshVariantAttributes(variantId);
            setSuccess("ویژگی با موفقیت حذف شد.");
        } catch (err) {
            setError(
                err.response?.data?.description ||
                err.response?.data?.Description ||
                "حذف ویژگی واریانت با خطا مواجه شد."
            );
        } finally {
            setDeletingKey("");
        }
    };

    const renderValueEditor = (variantId, attribute, existing = null) => {
        const draft = getDraft(variantId, attribute, existing);
        const key = getDraftKey(variantId, attribute.id);
        const options = optionsByAttribute[attribute.id] ?? [];
        const activeOptions = options.filter((item) => item.isActive);

        return (
            <div className="admin-variant-attribute__editor">
                {activeOptions.length > 0 && (
                    <select
                        value={draft.mode}
                        onChange={(event) =>
                            changeDraft(variantId, attribute.id, {
                                mode: event.target.value,
                                optionId: "",
                                customValue: "",
                            })
                        }
                    >
                        <option value="option">انتخاب از گزینه‌ها</option>
                        <option value="custom">مقدار سفارشی</option>
                    </select>
                )}

                {draft.mode === "option" && activeOptions.length > 0 ? (
                    <select
                        value={draft.optionId}
                        onChange={(event) =>
                            changeDraft(variantId, attribute.id, {
                                optionId: event.target.value,
                            })
                        }
                    >
                        <option value="">انتخاب مقدار</option>

                        {options.map((option) => (
                            <option
                                key={option.id}
                                value={option.id}
                                disabled={!option.isActive}
                            >
                                {option.displayName || option.value}
                                {!option.isActive ? " (غیرفعال)" : ""}
                            </option>
                        ))}
                    </select>
                ) : (
                    <input
                        value={draft.customValue}
                        onChange={(event) =>
                            changeDraft(variantId, attribute.id, {
                                customValue: event.target.value,
                            })
                        }
                        placeholder="مقدار ویژگی را وارد کنید"
                    />
                )}

                <button
                    type="button"
                    onClick={() =>
                        handleSave(variantId, attribute, existing)
                    }
                    disabled={savingKey === key}
                    className="admin-variant-attribute__save"
                >
                    <Save size={15} />
                    {savingKey === key
                        ? "در حال ذخیره..."
                        : existing
                            ? "ویرایش"
                            : "افزودن"}
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="admin-variant-attributes__loading">
                <RefreshCw size={17} />
                در حال دریافت ویژگی‌های واریانت‌ها...
            </div>
        );
    }

    return (
        <section className="admin-variant-attributes">
            <div className="admin-variant-attributes__heading">
                <div>
                    <h3>ویژگی‌های واریانت‌ها</h3>
                    <p>
                        ویژگی‌هایی مانند رنگ، حافظه و سایر مشخصات هر واریانت
                    </p>
                </div>
            </div>

            {error && (
                <div className="admin-variant-attributes__message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-variant-attributes__message success">
                    {success}
                </div>
            )}

            {variants.length === 0 ? (
                <p className="admin-variant-attributes__empty">
                    برای این کالا واریانتی ثبت نشده است.
                </p>
            ) : attributes.length === 0 ? (
                <p className="admin-variant-attributes__empty">
                    هنوز ویژگی مخصوص واریانت تعریف نشده است.
                </p>
            ) : (
                <div className="admin-variant-attributes__list">
                    {variants.map((variant) => {
                        const assigned =
                            assignedByVariant[variant.id] ?? [];

                        const availableAttributes = attributes.filter(
                            (attribute) =>
                                !assigned.some(
                                    (item) =>
                                        item.attributeId === attribute.id
                                )
                        );

                        const selectedId =
                            selectedAttributes[variant.id] ?? "";

                        const selectedAttribute = attributes.find(
                            (item) => item.id === selectedId
                        );

                        return (
                            <div
                                className="admin-variant-attributes__card"
                                key={variant.id}
                            >
                                <div className="admin-variant-attributes__card-heading">
                                    <div>
                                        <h4>
                                            {variant.name || "واریانت بدون نام"}
                                        </h4>
                                        <span dir="ltr">
                                            SKU: {variant.sku}
                                        </span>
                                    </div>
                                    {variant.isDefault && (
                                        <span className="admin-variant-attributes__default">
                                            پیش‌فرض
                                        </span>
                                    )}
                                </div>

                                {assigned.length > 0 ? (
                                    <div className="admin-variant-attributes__rows">
                                        {assigned.map((item) => {
                                            const attribute =
                                                attributeMap.get(item.attributeId);

                                            if (!attribute) return null;

                                            const key =
                                                `${variant.id}:${item.id}`;

                                            return (
                                                <div
                                                    className="admin-variant-attribute"
                                                    key={item.id}
                                                >
                                                    <div className="admin-variant-attribute__name">
                                                        {attribute.name}
                                                    </div>

                                                    {renderValueEditor(
                                                        variant.id,
                                                        attribute,
                                                        item
                                                    )}

                                                    <button
                                                        type="button"
                                                        className="admin-variant-attribute__delete"
                                                        onClick={() =>
                                                            handleDelete(
                                                                variant.id,
                                                                item.id
                                                            )
                                                        }
                                                        disabled={
                                                            deletingKey === key
                                                        }
                                                        title="حذف ویژگی"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="admin-variant-attributes__empty">
                                        هنوز ویژگی‌ای برای این واریانت ثبت نشده است.
                                    </p>
                                )}

                                {availableAttributes.length > 0 && (
                                    <div className="admin-variant-attributes__add">
                                        <select
                                            value={selectedId}
                                            onChange={(event) =>
                                                setSelectedAttributes(
                                                    (current) => ({
                                                        ...current,
                                                        [variant.id]:
                                                            event.target.value,
                                                    })
                                                )
                                            }
                                        >
                                            <option value="">
                                                انتخاب ویژگی برای افزودن
                                            </option>

                                            {availableAttributes.map(
                                                (attribute) => (
                                                    <option
                                                        key={attribute.id}
                                                        value={attribute.id}
                                                    >
                                                        {attribute.name}
                                                    </option>
                                                )
                                            )}
                                        </select>

                                        {selectedAttribute && (
                                            <div className="admin-variant-attribute">
                                                <div className="admin-variant-attribute__name">
                                                    {selectedAttribute.name}
                                                </div>

                                                {renderValueEditor(
                                                    variant.id,
                                                    selectedAttribute
                                                )}

                                                <button
                                                    type="button"
                                                    className="admin-variant-attribute__cancel"
                                                    onClick={() =>
                                                        setSelectedAttributes(
                                                            (current) => ({
                                                                ...current,
                                                                [variant.id]: "",
                                                            })
                                                        )
                                                    }
                                                >
                                                    انصراف
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default ProductVariantAttributesEditor;
