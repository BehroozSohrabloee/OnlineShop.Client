
import axiosInstance from "./axiosInstance";

// دریافت فهرست دسته‌بندی‌ها
export const getCategories = async (params = {}, { signal } = {}) => {
    const response = await axiosInstance.get("/Categories", {
        params,
        signal,
    });

    return response.data;
};

// دریافت یک دسته‌بندی
export const getCategoryById = async (categoryId, { signal } = {}) => {
    if (!categoryId) {
        throw new Error("شناسه دسته‌بندی معتبر نیست.");
    }

    const response = await axiosInstance.get(
        `/Categories/${encodeURIComponent(categoryId)}`,
        { signal }
    );

    return response.data;
};

// دریافت درخت دسته‌بندی‌ها
export const getCategoryTree = async (
    { isActive } = {},
    { signal } = {}
) => {
    const response = await axiosInstance.get("/Categories/Tree", {
        params: isActive === undefined ? {} : { isActive },
        signal,
    });

    return response.data;
};

// ایجاد دسته‌بندی
export const createCategory = async (categoryData) => {
    const response = await axiosInstance.post(
        "/Categories",
        categoryData
    );

    return response.data;
};

// ویرایش دسته‌بندی
export const updateCategory = async (categoryId, categoryData) => {
    if (!categoryId) {
        throw new Error("شناسه دسته‌بندی معتبر نیست.");
    }

    const response = await axiosInstance.put(
        `/Categories/${encodeURIComponent(categoryId)}`,
        categoryData
    );

    return response.data;
};

// حذف دسته‌بندی
export const deleteCategory = async (categoryId) => {
    if (!categoryId) {
        throw new Error("شناسه دسته‌بندی معتبر نیست.");
    }

    const response = await axiosInstance.delete(
        `/Categories/${encodeURIComponent(categoryId)}`
    );

    return response.data;
};

// جابه‌جایی دسته‌بندی
export const moveCategory = async (categoryId, command) => {
    const response = await axiosInstance.put(
        `/Categories/${encodeURIComponent(categoryId)}/Move`,
        command
    );

    return response.data;
};

// تغییر ترتیب نمایش دسته‌بندی
export const updateCategoryDisplayOrder = async (
    categoryId,
    command
) => {
    const response = await axiosInstance.put(
        `/Categories/${encodeURIComponent(categoryId)}/DisplayOrder`,
        command
    );

    return response.data;
};

// دریافت کالاهای یک دسته‌بندی
export const getProductsByCategory = async (
    categoryId,
    {
        includeSubcategories = false,
        pageNumber = 1,
        pageSize = 20,
        signal,
    } = {}
) => {
    const response = await axiosInstance.get(
        `/Categories/${encodeURIComponent(categoryId)}/Products`,
        {
            params: {
                includeSubcategories,
                pageNumber,
                pageSize,
            },
            signal,
        }
    );

    return response.data;
};
