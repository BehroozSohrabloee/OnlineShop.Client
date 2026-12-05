
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Phone } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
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

    const redirectPath = redirectTo?.pathname
        ? `${redirectTo.pathname}${redirectTo.search || ""}${redirectTo.hash || ""}`
        : "/";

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

         ////////////////
        console.log("Login location state:", location.state);
        console.log("Redirect target:", redirectTo);
        console.log("Redirect path:", redirectPath);
        ////////////////

        try {
            const user = await login({
                identifier: formData.identifier.trim(),
                password: formData.password,
            });

            ////////////////
            console.log("Authenticated user:", user);
            console.log("Navigating to:", redirectPath);
            ////////////////


            const isAdmin = user.roles?.some((role) =>
                ["Admin", "SuperAdmin"].includes(role)
            );

            if (isAdmin) {
                navigate("/admin", { replace: true });
                return;
            }

            // بازگشت به مسیر قبلی همراه با اطلاعات state آن مسیر
            navigate(redirectPath, {
                replace: true,
                state: redirectTo?.state,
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
                            />
                        </div>
                    </div>

                    <div className="account-field">
                        <label htmlFor="password">رمز عبور</label>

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
                                    : <Eye size={19} />}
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
