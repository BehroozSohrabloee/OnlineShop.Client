
import axios from "axios";
import { API_BASE_URL } from "../../utils/constants";

let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

axiosInstance.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    } else {
        delete config.headers.Authorization;
    }

    return config;
});

export default axiosInstance;
