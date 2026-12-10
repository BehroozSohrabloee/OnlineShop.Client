
import { useEffect, useRef, useState } from "react";
import {
    ImagePlus,
    Trash2,
    Star,
    ArrowUp,
    ArrowDown,
    Save,
    RefreshCw,
    X,
} from "lucide-react";

import {
    getProductImages,
    uploadProductImage,
    updateProductImage,
    deleteProductImage,
} from "../../../services/api/productImageService";

import "./ProductImagesEditor.css";
import { resolveImageUrl } from "../../../utils/imageUrl";
import { useNotification } from "../../../context/NotificationContext";

const MAX_FILE_SIZE = 6 * 1024 * 1024;

const getErrorMessage = (error, fallback) =>
    error?.response?.data?.message ||
    error?.response?.data?.Message ||
    error?.response?.data?.title ||
    error?.response?.data?.description ||
    error?.response?.data?.Description ||
    error?.message ||
    fallback;

export default function ProductImagesEditor({
    productId,
    variants = [],
}) {
    const { notify, confirm } = useNotification();

    const fileInputRef = useRef(null);

    const [selectedVariantId, setSelectedVariantId] = useState("");
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [altText, setAltText] = useState("");
    const [isPrimary, setIsPrimary] = useState(false);

    const [savingImageId, setSavingImageId] = useState(null);
    const [deletingImageId, setDeletingImageId] = useState(null);

    const selectedVariant = variants.find(
        (variant) => variant.id === selectedVariantId
    );

    const loadImages = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProductImages(
                productId,
                selectedVariantId || null
            );

            const sortedImages = [...(data ?? [])].sort(
                (a, b) => a.displayOrder - b.displayOrder
            );

            setImages(sortedImages);
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    "دریافت تصاویر با خطا مواجه شد."
                )
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadImages();
    }, [productId, selectedVariantId]);

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }

        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    const resetUploadForm = () => {
        setSelectedFile(null);
        setAltText("");
        setIsPrimary(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        setError("");

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("لطفاً یک فایل تصویری انتخاب کنید.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("حجم تصویر نباید بیشتر از ۶ مگابایت باشد.");
            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    const handleUpload = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setError("ابتدا یک تصویر انتخاب کنید.");
            return;
        }

        try {
            setUploading(true);
            setError("");

            await uploadProductImage(productId, {
                file: selectedFile,
                productVariantId: selectedVariantId || null,
                altText: altText.trim(),
                isPrimary,
                displayOrder:
                    images.length === 0
                        ? 0
                        : Math.max(
                              ...images.map((image) => image.displayOrder)
                          ) + 1,
            });

            resetUploadForm();

            notify.success("تصویر با موفقیت بارگذاری شد.");

            await loadImages();
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "بارگذاری تصویر با خطا مواجه شد."
                )
            );
        } finally {
            setUploading(false);
        }
    };

    const handleSaveImage = async (image) => {
        try {
            setSavingImageId(image.id);
            setError("");

            await updateProductImage(
                productId,
                image.id,
                {
                    imageUrl: image.imageUrl,
                    altText: image.altText,
                    isPrimary: image.isPrimary,
                    displayOrder: image.displayOrder,
                }
            );

            notify.success("اطلاعات تصویر با موفقیت ذخیره شد.");

            await loadImages();
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "ذخیره اطلاعات تصویر با خطا مواجه شد."
                )
            );
        } finally {
            setSavingImageId(null);
        }
    };

    const handleImageChange = (imageId, field, value) => {
        setImages((current) =>
            current.map((image) =>
                image.id === imageId
                    ? { ...image, [field]: value }
                    : image
            )
        );
    };

    const handleSetPrimary = async (image) => {
        if (image.isPrimary) return;

        await handleSaveImage({
            ...image,
            isPrimary: true,
        });
    };

    const handleDelete = async (image) => {
        const confirmed = await confirm({
            title: "حذف تصویر",
            message: "آیا از حذف این تصویر اطمینان دارید؟",
            confirmText: "بله، حذف شود",
            cancelText: "انصراف",
            danger: true,
        });

        if (!confirmed) return;

        try {
            setDeletingImageId(image.id);
            setError("");

            await deleteProductImage(productId, image.id);

            setImages((current) =>
                current.filter((item) => item.id !== image.id)
            );

            notify.success("تصویر با موفقیت حذف شد.");
        } catch (err) {
            notify.error(
                getErrorMessage(
                    err,
                    "حذف تصویر با خطا مواجه شد."
                )
            );
        } finally {
            setDeletingImageId(null);
        }
    };

    const handleMoveImage = async (index, direction) => {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= images.length) {
            return;
        }

        const reordered = [...images];

        [reordered[index], reordered[targetIndex]] = [
            reordered[targetIndex],
            reordered[index],
        ];

        const previousImages = images;

        const updatedImages = reordered.map((image, itemIndex) => ({
            ...image,
            displayOrder: itemIndex,
        }));

        setImages(updatedImages);
        setError("");

        try {
            for (const image of updatedImages) {
                await updateProductImage(
                    productId,
                    image.id,
                    {
                        imageUrl: image.imageUrl,
                        altText: image.altText,
                        isPrimary: image.isPrimary,
                        displayOrder: image.displayOrder,
                    }
                );
            }

            notify.success("ترتیب تصاویر با موفقیت تغییر کرد.");
        } catch (err) {
            setImages(previousImages);

            notify.error(
                getErrorMessage(
                    err,
                    "تغییر ترتیب تصاویر با خطا مواجه شد."
                )
            );
        }
    };

    return (
        <section className="admin-images">
            <div className="admin-images__header">
                <div>
                    <h3>مدیریت تصاویر</h3>
                    <p>
                        تصاویر عمومی محصول و تصاویر اختصاصی واریانت‌ها
                        را مدیریت کنید.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-images__refresh"
                    onClick={loadImages}
                    disabled={loading}
                    title="بارگذاری مجدد"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="admin-images__variant-selector">
                <label htmlFor="admin-image-variant">
                    تصاویر مربوط به:
                </label>

                <select
                    id="admin-image-variant"
                    value={selectedVariantId}
                    onChange={(event) =>
                        setSelectedVariantId(event.target.value)
                    }
                >
                    <option value="">
                        تصاویر عمومی محصول
                    </option>

                    {variants.map((variant) => (
                        <option
                            key={variant.id}
                            value={variant.id}
                        >
                            {variant.name || variant.sku || variant.id}
                        </option>
                    ))}
                </select>
            </div>

            {selectedVariant && (
                <div className="admin-images__selected-variant">
                    واریانت انتخاب‌شده:{" "}
                    <strong>
                        {selectedVariant.name || selectedVariant.sku}
                    </strong>
                </div>
            )}

            {error && (
                <div className="admin-images__message admin-images__message--error">
                    {error}
                </div>
            )}

            <form
                className="admin-images__upload"
                onSubmit={handleUpload}
            >
                <div className="admin-images__upload-header">
                    <ImagePlus size={20} />
                    <h4>افزودن تصویر جدید</h4>
                </div>

                <div className="admin-images__upload-content">
                    <div className="admin-images__file-area">
                        {previewUrl ? (
                            <div className="admin-images__preview">
                                <img
                                    src={previewUrl}
                                    alt="پیش‌نمایش تصویر"
                                />

                                <button
                                    type="button"
                                    onClick={resetUploadForm}
                                    aria-label="حذف فایل انتخاب‌شده"
                                    title="حذف فایل انتخاب‌شده"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="admin-images__choose-file"
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >
                                <ImagePlus size={25} />
                                <span>انتخاب تصویر</span>
                                <small>حداکثر ۶ مگابایت</small>
                            </button>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleFileChange}
                        />

                        {selectedFile && (
                            <span className="admin-images__file-name">
                                {selectedFile.name}
                            </span>
                        )}
                    </div>

                    <div className="admin-images__upload-fields">
                        <label>
                            متن جایگزین تصویر (AltText)
                            <input
                                type="text"
                                value={altText}
                                onChange={(event) =>
                                    setAltText(event.target.value)
                                }
                                maxLength={300}
                                placeholder="مثلاً نمای جلوی گوشی"
                            />
                        </label>

                        <label className="admin-images__checkbox">
                            <input
                                type="checkbox"
                                checked={isPrimary}
                                onChange={(event) =>
                                    setIsPrimary(event.target.checked)
                                }
                            />
                            تصویر اصلی باشد
                        </label>

                        <button
                            type="submit"
                            className="admin-images__upload-button"
                            disabled={!selectedFile || uploading}
                        >
                            <ImagePlus size={17} />
                            {uploading
                                ? "در حال بارگذاری..."
                                : "بارگذاری تصویر"}
                        </button>
                    </div>
                </div>
            </form>

            <div className="admin-images__list-header">
                <h4>تصاویر ثبت‌شده</h4>
                <span>{images.length} تصویر</span>
            </div>

            {loading ? (
                <div className="admin-images__loading">
                    در حال دریافت تصاویر...
                </div>
            ) : images.length === 0 ? (
                <div className="admin-images__empty">
                    هنوز تصویری برای این بخش ثبت نشده است.
                </div>
            ) : (
                <div className="admin-images__grid">
                    {images.map((image, index) => (
                        <article
                            className="admin-image-card"
                            key={image.id}
                        >
                            <div className="admin-image-card__preview">
                                <img
                                    src={resolveImageUrl(image.imageUrl)}
                                    alt={image.altText || "تصویر محصول"}
                                />

                                {image.isPrimary && (
                                    <span className="admin-image-card__primary">
                                        <Star size={13} fill="currentColor" />
                                        تصویر اصلی
                                    </span>
                                )}
                            </div>

                            <div className="admin-image-card__body">
                                <label>
                                    AltText
                                    <input
                                        type="text"
                                        value={image.altText ?? ""}
                                        maxLength={300}
                                        onChange={(event) =>
                                            handleImageChange(
                                                image.id,
                                                "altText",
                                                event.target.value
                                            )
                                        }
                                    />
                                </label>

                                <label>
                                    ترتیب نمایش
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={image.displayOrder}
                                        onChange={(event) =>
                                            handleImageChange(
                                                image.id,
                                                "displayOrder",
                                                Number(event.target.value)
                                            )
                                        }
                                    />
                                </label>

                                <div className="admin-image-card__actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleMoveImage(index, -1)
                                        }
                                        disabled={
                                            index === 0 ||
                                            savingImageId !== null
                                        }
                                        title="انتقال به بالا"
                                    >
                                        <ArrowUp size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleMoveImage(index, 1)
                                        }
                                        disabled={
                                            index === images.length - 1 ||
                                            savingImageId !== null
                                        }
                                        title="انتقال به پایین"
                                    >
                                        <ArrowDown size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSetPrimary(image)
                                        }
                                        disabled={
                                            image.isPrimary ||
                                            savingImageId !== null
                                        }
                                        title="تعیین تصویر اصلی"
                                    >
                                        <Star size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSaveImage(image)
                                        }
                                        disabled={
                                            savingImageId === image.id
                                        }
                                        title="ذخیره تغییرات"
                                    >
                                        <Save size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-image-card__delete"
                                        onClick={() =>
                                            handleDelete(image)
                                        }
                                        disabled={
                                            deletingImageId === image.id
                                        }
                                        title="حذف تصویر"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
