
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
