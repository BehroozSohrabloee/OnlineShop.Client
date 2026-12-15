
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Phone } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
    const { login, loading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        identifier: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    // مسیری که کاربر قبل از ورود قصد رفتن به آن را داشته است.
    const redirectTo = location.state?.from;

    // جلوگیری از بازگشت مستقیم به جزئیات سفارش قبلی
    const isOrderDetailsPath =
        /^\/account\/orders\/[^/]+\/?$/.test(
            redirectTo?.pathname ?? ""
        );

    const redirectPath =
        redirectTo?.pathname && !isOrderDetailsPath
            ? `${redirectTo.pathname}${redirectTo.search || ""}${redirectTo.hash || ""}`
            : "/account/orders";

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.identifier.trim() || !formData.password) {
            setError("لطفاً شماره موبایل یا ایمیل و رمز عبور را وارد کنید.");
            return;
        }

        try {
            const user = await login({
                identifier: formData.identifier.trim(),
                password: formData.password,
            });

            // بررسی نقش مدیر بدون حساسیت به بزرگی و کوچکی حروف
            const isAdmin = user.roles?.some((role) =>
                ["admin", "superadmin"].includes(
                    role.toLowerCase()
                )
            );

            if (isAdmin) {
                navigate("/admin", { replace: true });
                return;
            }

            // هدایت مشتری به مقصد معتبر
            navigate(redirectPath, {
                replace: true,
                state: isOrderDetailsPath ? null : redirectTo?.state,
            });

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.title ||
                err.response?.data?.message ||
                err.message ||
                "ورود انجام نشد. اطلاعات واردشده را بررسی کنید."
            );
        }
    };

    return (
        <main className="account-page">
            <div className="account-card">
                <div className="account-heading">
                    <div className="account-icon">
                        <LockKeyhole size={28} />
                    </div>

                    <h1>ورود به حساب کاربری</h1>

                    <p>
                        برای ادامه خرید، وارد حساب کاربری خود شوید.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="account-form">
                    <div className="account-field">
                        <label htmlFor="identifier">
                            شماره موبایل یا ایمیل
                        </label>

                        <div className="account-input-wrapper">
                            <Phone size={19} />

                            <input
                                id="identifier"
                                name="identifier"
                                type="text"
                                value={formData.identifier}
                                onChange={handleChange}
                                placeholder="شماره موبایل یا ایمیل"
                                autoComplete="username"
                                disabled={loading}
                                required
                            />
                        </div>
                    </div>

                    <div className="account-field">
                        <label htmlFor="password">
                            رمز عبور
                        </label>

                        <div className="account-input-wrapper">
                            <LockKeyhole size={19} />

                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="رمز عبور خود را وارد کنید"
                                autoComplete="current-password"
                                disabled={loading}
                                required
                            />

                            <button
                                type="button"
                                className="account-password-toggle"
                                onClick={() =>
                                    setShowPassword((previous) => !previous)
                                }
                                aria-label={
                                    showPassword
                                        ? "مخفی کردن رمز عبور"
                                        : "نمایش رمز عبور"
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="account-error" role="alert">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="account-submit"
                        disabled={loading}
                    >
                        {loading ? "در حال ورود..." : "ورود به حساب"}
                    </button>
                </form>

                <div className="account-footer">
                    <span>حساب کاربری ندارید؟</span>

                    <Link
                        to="/register"
                        state={location.state}
                    >
                        ثبت‌نام کنید
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default LoginPage;
