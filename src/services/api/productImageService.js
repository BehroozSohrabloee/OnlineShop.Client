
import axiosInstance from "./axiosInstance";

// دریافت تصاویر محصول یا یک واریانت
export const getProductImages = async (
    productId,
    productVariantId = null,
    { signal } = {}
) => {
    const response = await axiosInstance.get(
        `/Products/${encodeURIComponent(productId)}/Images`,
        {
            params: productVariantId
                ? { productVariantId }
                : {},
            signal,
        }
    );

    return response.data;
};

// آپلود تصویر جدید
export const uploadProductImage = async (
    productId,
    {
        file,
        productVariantId = null,
        altText = "",
        isPrimary = false,
        displayOrder = 0,
    }
) => {
    const formData = new FormData();

    formData.append("file", file);

    if (productVariantId) {
        formData.append("productVariantId", productVariantId);
    }

    formData.append("altText", altText);
    formData.append("isPrimary", String(isPrimary));
    formData.append("displayOrder", String(displayOrder));

    const response = await axiosInstance.post(
        `/Products/${encodeURIComponent(productId)}/Images`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return response.data;
};

// ویرایش اطلاعات تصویر
export const updateProductImage = async (
    productId,
    imageId,
    data
) => {
    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}/Images/${encodeURIComponent(imageId)}`,
        {
            imageUrl: data.imageUrl,
            altText: data.altText || null,
            isPrimary: Boolean(data.isPrimary),
            displayOrder: Number(data.displayOrder),
        }
    );

    return response.data;
};

// حذف تصویر
export const deleteProductImage = async (
    productId,
    imageId
) => {
    const response = await axiosInstance.delete(
        `/Products/${encodeURIComponent(productId)}/Images/${encodeURIComponent(imageId)}`
    );

    return response.data;
};
