
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";

import {
    login as loginRequest,
    register as registerRequest,
} from "../services/api/authService";

import { setAccessToken } from "../services/api/axiosInstance";

const AuthContext = createContext(null);

// تبدیل پاسخ احراز هویت به اطلاعات کاربر
function mapUserData(authData) {
    return {
        id: authData.userId,
        email: authData.email,
        userName: authData.userName,
        fullName: authData.fullName,
        roles: authData.roles ?? [],
        accessTokenExpiresAt: authData.accessTokenExpiresAt,
        refreshToken: authData.refreshToken,
        refreshTokenExpiresAt: authData.refreshTokenExpiresAt,
    };
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    // ثبت توکن و اطلاعات کاربر پس از احراز هویت موفق
    const completeAuthentication = useCallback((authData) => {
        if (!authData.accessToken) {
            throw new Error("توکن ورود از سرور دریافت نشد.");
        }

        setAccessToken(authData.accessToken);

        const userData = mapUserData(authData);

        setUser(userData);

        return userData;
    }, []);

    // ورود مدیر یا مشتری
    const login = useCallback(
        async (credentials) => {
            setLoading(true);

            try {
                const authData = await loginRequest(credentials);

                return completeAuthentication(authData);
            } finally {
                setLoading(false);
            }
        },
        [completeAuthentication]
    );

    // ثبت‌نام مشتری و ورود خودکار پس از ثبت‌نام
    const register = useCallback(
        async (customerData) => {
            setLoading(true);

            try {
                const authData = await registerRequest(customerData);

                return completeAuthentication(authData);
            } finally {
                setLoading(false);
            }
        },
        [completeAuthentication]
    );

    // خروج از حساب
    const logout = useCallback(() => {
        setAccessToken(null);
        setUser(null);
    }, []);

    // بررسی نقش کاربر
    const hasRole = useCallback(
        (role) =>
            user?.roles?.some(
                (item) =>
                    item.toLowerCase() === role.toLowerCase()
            ) ?? false,
        [user]
    );

    const value = useMemo(
        () => ({
            user,
            loading,
            isAuthenticated: Boolean(user),
            login,
            register,
            logout,
            hasRole,
        }),
        [user, loading, login, register, logout, hasRole]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth باید داخل AuthProvider استفاده شود.");
    }

    return context;
}
