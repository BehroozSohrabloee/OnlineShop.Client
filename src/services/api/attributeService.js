
import axiosInstance from "./axiosInstance";

// ===============================
// Product Attributes
// ===============================

// دریافت فهرست ویژگی‌ها
export const getProductAttributes = async () => {
    const response = await axiosInstance.get("/ProductAttributes");
    return response.data;
};

// ایجاد ویژگی
export const createProductAttribute = async (data) => {
    const response = await axiosInstance.post("/ProductAttributes", {
        
        name: data.name,
        code: data.code,
        isVariantAttribute: data.isVariantAttribute,
    });

    return response.data;
};

// ویرایش ویژگی
export const updateProductAttribute = async (id, data) => {
    const response = await axiosInstance.put(`/ProductAttributes/${id}`, {
        id,
        name: data.name,
        code: data.code,
        isVariantAttribute: data.isVariantAttribute,
    });

    return response.data;
};

// حذف ویژگی
export const deleteProductAttribute = async (id) => {
    const response = await axiosInstance.delete(`/ProductAttributes/${id}`);
    return response.data;
};


// ===============================
// Product Attribute Options
// ===============================

// دریافت گزینه‌های یک ویژگی
export const getProductAttributeOptions = async (attributeId) => {
    const response = await axiosInstance.get(
        `/ProductAttributes/${attributeId}/options`
    );

    return response.data;
};

// ایجاد گزینه برای یک ویژگی
export const createProductAttributeOption = async (data) => {
    const response = await axiosInstance.post(
        "/ProductAttributes/options",
        {
            productAttributeId: data.productAttributeId,
            value: data.value,
            displayName: data.displayName || null,
            displayOrder: Number(data.displayOrder) || 0,
        }
    );

    return response.data;
};

// ویرایش گزینه
export const updateProductAttributeOption = async (id, data) => {
    const response = await axiosInstance.put(
        `/ProductAttributes/options/${id}`,
        {
            id,
            value: data.value,
            displayName: data.displayName || null,
            displayOrder: Number(data.displayOrder) || 0,
            isActive: data.isActive,
        }
    );

    return response.data;
};

// حذف گزینه
export const deleteProductAttributeOption = async (id) => {
    const response = await axiosInstance.delete(
        `/ProductAttributes/options/${id}`
    );

    return response.data;
};
