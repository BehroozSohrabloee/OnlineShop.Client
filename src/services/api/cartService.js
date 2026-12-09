
import axiosInstance from "./axiosInstance";

async function request(config) {
    try {
        const response = await axiosInstance.request(config);
        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ??
            error.response?.data?.title ??
            error.message ??
            "خطا در ارتباط با سرور";

        throw new Error(message);
    }
}

export const cartService = {
    async createCart() {
        return request({
            method: "POST",
            url: "/cart",
        });
    },

    async mergeGuestCart(guestCartId) {
        return request({
            method: "POST",
            url: "/cart/merge",
            data: {
                guestCartId,
            },
        });
    },

    async getCart(cartId) {
        return request({
            method: "GET",
            url: `/cart/${encodeURIComponent(cartId)}`,
        });
    },

    async addItem(cartId, productVariantId, quantity) {
        return request({
            method: "POST",
            url: `/cart/${encodeURIComponent(cartId)}/items`,
            data: {
                productVariantId,
                quantity,
            },
        });
    },

    async updateItem(cartId, cartItemId, quantity) {
        return request({
            method: "PUT",
            url: `/cart/${encodeURIComponent(cartId)}/items/${encodeURIComponent(cartItemId)}`,
            data: {
                quantity,
            },
        });
    },

    async removeItem(cartId, cartItemId) {
        return request({
            method: "DELETE",
            url: `/cart/${encodeURIComponent(cartId)}/items/${encodeURIComponent(cartItemId)}`,
        });
    },

    async clearCart(cartId) {
        return request({
            method: "DELETE",
            url: `/cart/${encodeURIComponent(cartId)}/items`,
        });
    },
};
