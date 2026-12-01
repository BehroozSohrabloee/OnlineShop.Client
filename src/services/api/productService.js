
import axiosInstance from "./axiosInstance";

export const getProducts = async ({
    pageNumber = 1,
    pageSize = 8,
    searchTerm = "",
    sortBy = "CreatedAt",
    sortDescending = true,
    signal,
} = {}) => {
    const response = await axiosInstance.get("/Products", {
        params: {
            PageNumber: pageNumber,
            PageSize: pageSize,
            SortBy: sortBy,
            SortDescending: sortDescending,
            ...(searchTerm.trim()
                ? { SearchTerm: searchTerm.trim() }
                : {}),
        },
        signal,
    });

    return response.data;
};

export const getProductById = async (
    productId,
    { signal } = {}
) => {
    if (!productId) {
        throw new Error("شناسه محصول معتبر نیست.");
    }

    const response = await axiosInstance.get(
        `/Products/${encodeURIComponent(productId)}`,
        { signal }
    );

    return response.data;
};


export const createProduct = async (productData) => {
    const response = await axiosInstance.post("/Products", productData);
    return response.data;
};

export const updateProduct = async (productId, productData) => {
    if (!productId) {
        throw new Error("شناسه کالا معتبر نیست.");
    }

    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}`,
        productData
    );

    return response.data;
};


// ==========================================
// Product Attributes
// ==========================================

// افزودن ویژگی عمومی به کالا
export const assignProductAttributeValue = async (productId, data) => {
    const response = await axiosInstance.post(
        `/Products/${encodeURIComponent(productId)}/Attributes`,
        {
            productAttributeId: data.productAttributeId,
            productAttributeOptionId: data.productAttributeOptionId || null,
            customValue: data.customValue || null,
        }
    );

    return response.data;
};

// ویرایش ویژگی عمومی کالا
export const updateProductAttributeValue = async (
    productId,
    attributeValueId,
    data
) => {
    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}/Attributes/${encodeURIComponent(attributeValueId)}`,
        {
            productId,
            productAttributeValueId: attributeValueId,
            productAttributeOptionId: data.productAttributeOptionId || null,
            customValue: data.customValue || null,
        }
    );

    return response.data;
};

// حذف ویژگی عمومی کالا
export const deleteProductAttributeValue = async (
    productId,
    attributeValueId
) => {
    const response = await axiosInstance.delete(
        `/Products/${encodeURIComponent(productId)}/Attributes/${encodeURIComponent(attributeValueId)}`
    );

    return response.data;
};


// ==========================================
// Product Variant Attributes
// ==========================================

// افزودن ویژگی به واریانت
export const assignProductVariantAttributeValue = async (
    productId,
    variantId,
    data
) => {
    const response = await axiosInstance.post(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/Attributes`,
        {
            productAttributeId: data.productAttributeId,
            productAttributeOptionId: data.productAttributeOptionId || null,
            customValue: data.customValue || null,
        }
    );

    return response.data;
};

// دریافت ویژگی‌های یک واریانت
export const getProductVariantAttributes = async (
    productId,
    variantId,
    { signal } = {}
) => {
    const response = await axiosInstance.get(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/Attributes`,
        { signal }
    );

    return response.data;
};

// ویرایش ویژگی واریانت
export const updateProductVariantAttributeValue = async (
    productId,
    variantId,
    attributeValueId,
    data
) => {
    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/Attributes/${encodeURIComponent(attributeValueId)}`,
        {
            productId,
            productVariantId: variantId,
            productVariantAttributeValueId: attributeValueId,
            productAttributeOptionId: data.productAttributeOptionId || null,
            customValue: data.customValue || null,
        }
    );

    return response.data;
};

// حذف ویژگی واریانت
export const deleteProductVariantAttributeValue = async (
    productId,
    variantId,
    attributeValueId
) => {
    const response = await axiosInstance.delete(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/Attributes/${encodeURIComponent(attributeValueId)}`
    );

    return response.data;
};

// دریافت واریانت‌های یک محصول
export const getProductVariants = async (productId, { signal } = {}) => {
    const response = await axiosInstance.get(
        `/Products/${encodeURIComponent(productId)}/Variants`,
        { signal }
    );

    return response.data;
};

// ایجاد واریانت جدید
export const createProductVariant = async (productId, data) => {
    const response = await axiosInstance.post(
        `/Products/${encodeURIComponent(productId)}/Variants`,
        {
            sku: data.sku,
            name: data.name || null,
            price: Number(data.price),
            discountPrice:
                data.discountPrice === "" || data.discountPrice == null
                    ? null
                    : Number(data.discountPrice),
            stockQuantity: Number(data.stockQuantity),
            isDefault: Boolean(data.isDefault),
            isActive: Boolean(data.isActive),
        }
    );

    return response.data;
};

// ویرایش واریانت
export const updateProductVariant = async (productId, variantId, data) => {
    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}`,
        {
            sku: data.sku,
            name: data.name || null,
            price: Number(data.price),
            discountPrice:
                data.discountPrice === "" || data.discountPrice == null
                    ? null
                    : Number(data.discountPrice),
            stockQuantity: Number(data.stockQuantity),
            isActive: Boolean(data.isActive),
        }
    );

    return response.data;
};

// حذف واریانت
export const deleteProductVariant = async (productId, variantId) => {
    const response = await axiosInstance.delete(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}`
    );

    return response.data;
};

// تعیین واریانت پیش‌فرض
export const setDefaultProductVariant = async (productId, variantId) => {
    const response = await axiosInstance.put(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/SetDefault`
    );

    return response.data;
};

// تغییر موجودی واریانت
export const adjustProductVariantStock = async (
    productId,
    variantId,
    quantity,
    operation
) => {
    const response = await axiosInstance.patch(
        `/Products/${encodeURIComponent(productId)}/Variants/${encodeURIComponent(variantId)}/stock`,
        {
            quantity: Number(quantity),
            operation,
        }
    );

    return response.data;
};


