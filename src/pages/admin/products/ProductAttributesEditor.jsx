
import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2, RefreshCw } from "lucide-react";

import {
    getProductAttributes,
    getProductAttributeOptions,
} from "../../../services/api/attributeService";

import {
    assignProductAttributeValue,
    updateProductAttributeValue,
    deleteProductAttributeValue,
    getProductById,
} from "../../../services/api/productService";

import { useNotification } from "../../../context/NotificationContext";

import "./ProductAttributesEditor.css";

const CUSTOM_VALUE = "__custom__";

function ProductAttributesEditor({
    productId,
    initialAttributes = [],
    onChanged,
}) {
    const { notify, confirm } = useNotification();

    const [attributes, setAttributes] = useState([]);
    const [optionsByAttribute, setOptionsByAttribute] = useState({});
    const [assignedAttributes, setAssignedAttributes] = useState(initialAttributes);
    const [drafts, setDrafts] = useState({});
    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        setAssignedAttributes(initialAttributes ?? []);
    }, [initialAttributes]);

    useEffect(() => {
        let cancelled = false;

        const loadAttributes = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await getProductAttributes();

                const generalAttributes = (result ?? []).filter(
                    (item) => !item.isVariantAttribute
                );

                const optionsResults = await Promise.all(
                    generalAttributes.map(async (attribute) => {
                        const options = await getProductAttributeOptions(
                            attribute.id
                        );

                        return [
                            attribute.id,
                            options ?? [],
                        ];
                    })
                );

                if (cancelled) return;

                setAttributes(generalAttributes);
                setOptionsByAttribute(
                    Object.fromEntries(optionsResults)
                );
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.description ||
                        err.response?.data?.Description ||
                        "دریافت ویژگی‌ها با خطا مواجه شد."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadAttributes();

        return () => {
            cancelled = true;
        };
    }, []);

    const assignedByAttributeId = useMemo(
        () =>
            Object.fromEntries(
                assignedAttributes.map((item) => [
                    item.attributeId,
                    item,
                ])
            ),
        [assignedAttributes]
    );

    const getDraft = (attribute) => {
        if (drafts[attribute.id]) {
            return drafts[attribute.id];
        }

        const assigned = assignedByAttributeId[attribute.id];

        if (assigned?.productAttributeOptionId) {
            return {
                mode: "option",
                optionId: assigned.productAttributeOptionId,
                customValue: "",
            };
        }

        if (assigned) {
            return {
                mode: "custom",
                optionId: "",
                customValue: assigned.value ?? "",
            };
        }

        const options = (optionsByAttribute[attribute.id] ?? []).filter(
            (option) => option.isActive
        );

        return {
            mode: options.length > 0 ? "option" : "custom",
            optionId: "",
            customValue: "",
        };
    };

    const updateDraft = (attributeId, changes) => {
        const attribute = attributes.find(
            (item) => item.id === attributeId
        );

        if (!attribute) return;

        setDrafts((current) => ({
            ...current,
            [attributeId]: {
                ...getDraft(attribute),
                ...changes,
            },
        }));
    };

    const getErrorMessage = (err, fallback) =>
        err.response?.data?.description ||
        err.response?.data?.Description ||
        err.response?.data?.message ||
        err.response?.data?.Message ||
        fallback;

    const handleSave = async (attribute) => {
        if (!productId) {
            setError("ابتدا کالا را ذخیره کنید.");
            return;
        }

        const draft = getDraft(attribute);
        const existing = assignedByAttributeId[attribute.id];

        const optionId =
            draft.mode === "option" ? draft.optionId || null : null;

        const customValue =
            draft.mode === "custom"
                ? draft.customValue.trim() || null
                : null;

        if (!optionId && !customValue) {
            setError(
                `برای ویژگی «${attribute.name}» یک مقدار انتخاب یا وارد کنید.`
            );
            return;
        }

        if (optionId && customValue) {
            setError("فقط یکی از گزینه‌ها یا مقدار دلخواه را انتخاب کنید.");
            return;
        }

        try {
            setSavingId(attribute.id);
            setError("");

            const payload = {
                productAttributeId: attribute.id,
                productAttributeOptionId: optionId,
                customValue,
            };

            if (existing) {
                await updateProductAttributeValue(
                    productId,
                    existing.id,
                    payload
                );
            } else {
                await assignProductAttributeValue(productId, payload);
            }

            const updatedProduct = await getProductById(productId);

            setAssignedAttributes(updatedProduct.attributes ?? []);
            setDrafts({});

            notify.success(`ویژگی «${attribute.name}» ذخیره شد.`);

            onChanged?.();
        } catch (err) {
            notify.error(
                getErrorMessage(err, "ذخیره ویژگی با خطا مواجه شد.")
            );
        } finally {
            setSavingId(null);
        }
    };

    const handleDelete = async (attribute) => {
        const existing = assignedByAttributeId[attribute.id];

        if (!existing) return;

        const confirmed = await confirm({
            title: "حذف ویژگی",
            message: `آیا از حذف ویژگی «${attribute.name}» اطمینان دارید؟`,
            confirmText: "بله، حذف شود",
            cancelText: "انصراف",
            danger: true,
        });

        if (!confirmed) return;

        try {
            setDeletingId(attribute.id);
            setError("");

            await deleteProductAttributeValue(productId, existing.id);

            setAssignedAttributes((current) =>
                current.filter((item) => item.id !== existing.id)
            );

            setDrafts((current) => {
                const next = { ...current };
                delete next[attribute.id];
                return next;
            });

            notify.success(`ویژگی «${attribute.name}» حذف شد.`);

            onChanged?.();
        } catch (err) {
            notify.error(
                getErrorMessage(err, "حذف ویژگی با خطا مواجه شد.")
            );
        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return (
            <div className="admin-product-attributes__loading">
                <RefreshCw size={17} />
                در حال دریافت ویژگی‌ها...
            </div>
        );
    }

    return (
        <section className="admin-product-attributes">
            <div className="admin-product-attributes__heading">
                <div>
                    <h3>ویژگی‌های عمومی کالا</h3>
                    <p>
                        ویژگی‌هایی مانند برند، جنس، وزن و ابعاد را مشخص کنید.
                    </p>
                </div>
            </div>

            {error && (
                <div className="admin-product-attributes__message is-error">
                    {error}
                </div>
            )}

            {!productId && (
                <div className="admin-product-attributes__notice">
                    برای افزودن ویژگی، ابتدا کالا را ذخیره کنید.
                </div>
            )}

            {attributes.length === 0 ? (
                <div className="admin-product-attributes__empty">
                    ویژگی عمومی فعالی برای انتخاب وجود ندارد.
                </div>
            ) : (
                <div className="admin-product-attributes__list">
                    {attributes.map((attribute) => {
                        const options = optionsByAttribute[attribute.id] ?? [];

                        const activeOptions = options.filter(
                            (option) => option.isActive
                        );

                        const existing =
                            assignedByAttributeId[attribute.id];

                        const draft = getDraft(attribute);

                        return (
                            <div
                                className="admin-product-attributes__item"
                                key={attribute.id}
                            >
                                <div className="admin-product-attributes__item-heading">
                                    <div>
                                        <strong>{attribute.name}</strong>

                                        {existing && (
                                            <span className="admin-product-attributes__assigned">
                                                ثبت‌شده
                                            </span>
                                        )}
                                    </div>

                                    {existing && (
                                        <button
                                            type="button"
                                            className="admin-product-attributes__delete"
                                            onClick={() => handleDelete(attribute)}
                                            disabled={
                                                !productId ||
                                                deletingId === attribute.id
                                            }
                                            title="حذف ویژگی"
                                        >
                                            <Trash2 size={17} />
                                            {deletingId === attribute.id
                                                ? "در حال حذف..."
                                                : "حذف"}
                                        </button>
                                    )}
                                </div>

                                {activeOptions.length > 0 && (
                                    <label className="admin-product-attributes__field">
                                        <span>نوع مقدار</span>

                                        <select
                                            value={
                                                draft.mode === "custom"
                                                    ? CUSTOM_VALUE
                                                    : "option"
                                            }
                                            onChange={(event) => {
                                                const mode =
                                                    event.target.value === CUSTOM_VALUE
                                                        ? "custom"
                                                        : "option";

                                                updateDraft(attribute.id, {
                                                    mode,
                                                    optionId: "",
                                                    customValue: "",
                                                });
                                            }}
                                            disabled={!productId}
                                        >
                                            <option value="option">
                                                انتخاب از گزینه‌ها
                                            </option>
                                            <option value={CUSTOM_VALUE}>
                                                ورود مقدار دلخواه
                                            </option>
                                        </select>
                                    </label>
                                )}

                                {draft.mode === "option" &&
                                activeOptions.length > 0 ? (
                                    <label className="admin-product-attributes__field">
                                        <span>مقدار ویژگی</span>

                                        <select
                                            value={draft.optionId}
                                            onChange={(event) =>
                                                updateDraft(attribute.id, {
                                                    optionId: event.target.value,
                                                })
                                            }
                                            disabled={!productId}
                                        >
                                            <option value="">
                                                انتخاب کنید
                                            </option>

                                            {options.map((option) => (
                                                <option
                                                    key={option.id}
                                                    value={option.id}
                                                    disabled={!option.isActive}
                                                >
                                                    {option.displayName || option.value}
                                                    {!option.isActive
                                                        ? " (غیرفعال)"
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                ) : (
                                    <label className="admin-product-attributes__field">
                                        <span>مقدار ویژگی</span>

                                        <input
                                            type="text"
                                            value={draft.customValue}
                                            onChange={(event) =>
                                                updateDraft(attribute.id, {
                                                    customValue: event.target.value,
                                                })
                                            }
                                            placeholder={`مقدار ${attribute.name} را وارد کنید`}
                                            disabled={!productId}
                                        />
                                    </label>
                                )}

                                <div className="admin-product-attributes__actions">
                                    <button
                                        type="button"
                                        onClick={() => handleSave(attribute)}
                                        disabled={
                                            !productId ||
                                            savingId === attribute.id
                                        }
                                    >
                                        {existing ? (
                                            <Save size={16} />
                                        ) : (
                                            <Plus size={16} />
                                        )}

                                        {savingId === attribute.id
                                            ? "در حال ذخیره..."
                                            : existing
                                                ? "ذخیره تغییرات"
                                                : "افزودن ویژگی"}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default ProductAttributesEditor;
