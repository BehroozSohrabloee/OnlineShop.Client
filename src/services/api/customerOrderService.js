
import axiosInstance from "./axiosInstance";

export const customerOrderService = {
    async getOrders(pageNumber = 1, pageSize = 10) {
        const response = await axiosInstance.get("/CustomerOrders", {
            params: { pageNumber, pageSize },
        });

        return response.data;
    },

    async getOrderById(orderId) {
        const response = await axiosInstance.get(
            `/CustomerOrders/${orderId}`
        );

        return response.data;
    },
};
