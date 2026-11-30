
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";

import { login as loginRequest } from "../services/api/authService";
import { setAccessToken } from "../services/api/axiosInstance";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    const login = useCallback(async (credentials) => {
        setLoading(true);

        try {
            const authData = await loginRequest(credentials);

            if (!authData.accessToken) {
                throw new Error("توکن ورود از سرور دریافت نشد.");
            }

            setAccessToken(authData.accessToken);

            const userData = {
                id: authData.userId,
                email: authData.email,
                userName: authData.userName,
                fullName: authData.fullName,
                roles: authData.roles,
                accessTokenExpiresAt: authData.accessTokenExpiresAt,
                refreshToken: authData.refreshToken,
                refreshTokenExpiresAt: authData.refreshTokenExpiresAt,
            };

            setUser(userData);

            return userData;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        setAccessToken(null);
        setUser(null);
    }, []);

    const hasRole = useCallback(
        (role) =>
            user?.roles?.some(
                (item) => item.toLowerCase() === role.toLowerCase()
            ) ?? false,
        [user]
    );

    const value = useMemo(
        () => ({
            user,
            loading,
            isAuthenticated: Boolean(user),
            login,
            logout,
            hasRole,
        }),
        [user, loading, login, logout, hasRole]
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
