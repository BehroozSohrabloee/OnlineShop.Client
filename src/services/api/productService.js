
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

