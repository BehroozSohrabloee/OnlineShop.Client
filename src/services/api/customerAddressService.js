
import axiosInstance from "./axiosInstance";

export const customerAddressService = {
    async getAddresses() {
        const response = await axiosInstance.get("/CustomerAddresses");
        return response.data;
    },

    async createAddress(addressData) {
        const response = await axiosInstance.post(
            "/CustomerAddresses",
            addressData
        );

        return response.data;
    },

    async updateAddress(addressId, addressData) {
        const response = await axiosInstance.put(
            `/CustomerAddresses/${addressId}`,
            addressData
        );

        return response.data;
    },

    async deleteAddress(addressId) {
        await axiosInstance.delete(
            `/CustomerAddresses/${addressId}`
        );
    },

    async setDefaultAddress(addressId) {
        await axiosInstance.put(
            `/CustomerAddresses/${addressId}/default`
        );
    },
};
