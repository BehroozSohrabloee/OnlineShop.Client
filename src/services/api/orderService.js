import axiosInstance from "./axiosInstance";

export const orderService = {
    async createOrder(orderData, idempotencyKey) {
        const response = await axiosInstance.post(
            "/Orders",
            orderData,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey,
                },
            }
        );

        return response.data;
    },

    async getOrders(pageNumber = 1, pageSize = 10) {
        const response = await axiosInstance.get("/Orders", {
            params: { pageNumber, pageSize },
        });

        return response.data;
    },

    async getOrderById(orderId) {
        const response = await axiosInstance.get(`/Orders/${orderId}`);
        return response.data;
    },

    async updateOrderStatus(orderId, newStatus) {
        const response = await axiosInstance.put(
            `/Orders/${orderId}/status`,
            { newStatus }
        );

        return response.data;
    },

    async initiatePayment(orderId) {
        const response = await axiosInstance.post(
            `/Payments/orders/${orderId}/initiate`
        );

        return response.data;
    },

    async completeMockPayment(authority, isSuccessful) {
        const response = await axiosInstance.post(
            "/Payments/mock/complete",
            {
                authority,
                isSuccessful,
            }
        );

        return response.data;
    },
};

export async function createOrder(orderData, idempotencyKey) {
    return orderService.createOrder(orderData, idempotencyKey);
}