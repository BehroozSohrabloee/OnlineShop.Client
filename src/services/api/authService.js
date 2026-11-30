
import axiosInstance from "./axiosInstance";

export const login = async ({ identifier, password }) => {
    const response = await axiosInstance.post("/Auth/login", {
        identifier,
        password,
    });

    const data = response.data;

    return {
        accessToken: data.accessToken ?? data.AccessToken,
        refreshToken: data.refreshToken ?? data.RefreshToken,
        accessTokenExpiresAt:
            data.accessTokenExpiresAt ?? data.AccessTokenExpiresAt,
        refreshTokenExpiresAt:
            data.refreshTokenExpiresAt ?? data.RefreshTokenExpiresAt,
        userId: data.userId ?? data.UserId,
        email: data.email ?? data.Email,
        userName: data.userName ?? data.UserName,
        fullName: data.fullName ?? data.FullName,
        roles: data.roles ?? data.Roles ?? [],
    };
};
