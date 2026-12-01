
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, UserRound, LogIn } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
    const { login, isAuthenticated, hasRole, loading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const from = location.state?.from?.pathname || "/admin";

    if (isAuthenticated) {
        if (hasRole("Admin") || hasRole("SuperAdmin")) {
            return <Navigate to={from} replace />;
        }

        return (
            <div className="admin-login">
                <div className="admin-login__card">
                    <h2>دسترسی غیرمجاز</h2>
                    <p>حساب کاربری شما مجوز ورود به پنل مدیریت را ندارد.</p>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="admin-login__button"
                    >
                        بازگشت به فروشگاه
                    </button>
                </div>
            </div>
        );
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const loggedInUser = await login({
                identifier: identifier.trim(),
                password,
            });

            const isAdmin = loggedInUser.roles?.some((role) =>
                ["admin", "superadmin"].includes(role.toLowerCase())
            );

            if (!isAdmin) {
                setError("این حساب کاربری دسترسی ورود به پنل مدیریت را ندارد.");
                return;
            }

            navigate(from, { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.title ||
                "نام کاربری یا رمز عبور صحیح نیست.";

            setError(message);
        }
    };

    return (
        <div className="admin-login" dir="rtl">
            <form className="admin-login__card" onSubmit={handleSubmit}>
                <div className="admin-login__icon">
                    <LockKeyhole size={28} />
                </div>

                <h1>ورود به پنل مدیریت</h1>
                <p>برای ادامه، اطلاعات حساب مدیر را وارد کنید.</p>

                <label htmlFor="identifier">نام کاربری یا ایمیل</label>
                <div className="admin-login__input-wrapper">
                    <UserRound size={18} />
                    <input
                        id="identifier"
                        type="text"
                        value={identifier}
                        onChange={(event) => setIdentifier(event.target.value)}
                        placeholder="نام کاربری یا ایمیل"
                        autoComplete="username"
                        required
                    />
                </div>

                <label htmlFor="password">رمز عبور</label>
                <div className="admin-login__input-wrapper">
                    <LockKeyhole size={18} />
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="رمز عبور"
                        autoComplete="current-password"
                        required
                    />
                </div>

                {error && (
                    <div className="admin-login__error" role="alert">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="admin-login__button"
                    disabled={loading}
                >
                    <LogIn size={18} />
                    {loading ? "در حال ورود..." : "ورود"}
                </button>
            </form>
        </div>
    );
}

export default LoginPage;
