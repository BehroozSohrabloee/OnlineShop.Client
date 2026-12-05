
import axiosInstance from "./axiosInstance";

// یکسان‌سازی نام فیلدهای پاسخ API
function mapAuthResponse(data) {
    return {
        accessToken: data.accessToken ?? data.AccessToken,
        refreshToken: data.refreshToken ?? data.RefreshToken,
        accessTokenExpiresAt: data.accessTokenExpiresAt ?? data.AccessTokenExpiresAt,
        refreshTokenExpiresAt: data.refreshTokenExpiresAt ?? data.RefreshTokenExpiresAt,
        userId: data.userId ?? data.UserId,
        email: data.email ?? data.Email,
        userName: data.userName ?? data.UserName,
        fullName: data.fullName ?? data.FullName,
        roles: data.roles ?? data.Roles ?? [],
    };
}

// ورود
export const login = async ({ identifier, password }) => {
    const response = await axiosInstance.post("/Auth/login", {
        identifier,
        password,
    });

    return mapAuthResponse(response.data);
};

// ثبت‌نام مشتری
export const register = async ({
    firstName,
    lastName,
    phoneNumber,
    email,
    password,
    confirmPassword,
}) => {
    const response = await axiosInstance.post("/Auth/register", {
        firstName,
        lastName,
        phoneNumber,
        email: email?.trim() || null,
        password,
        confirmPassword,
    });

    return mapAuthResponse(response.data);
};
