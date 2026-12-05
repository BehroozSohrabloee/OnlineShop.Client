
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    UserRound,
    Phone,
    Mail,
    LockKeyhole,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./RegisterPage.css";

function getErrorMessage(error) {
    const data = error?.response?.data;

    if (data?.errors) {
        return Object.values(data.errors)
            .flat()
            .join(" ");
    }

    return (
        data?.detail ||
        data?.title ||
        data?.message ||
        error?.message ||
        "ثبت‌نام انجام نشد. لطفاً اطلاعات را بررسی کنید."
    );
}

function RegisterPage() {
    const { register, loading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phoneNumber: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");

    // حفظ مقصد قبلی کاربر؛ مثلاً صفحه تأیید سفارش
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

        if (error) {
            setError("");
        }
    };

    const validateForm = () => {
        const {
            firstName,
            lastName,
            phoneNumber,
            email,
            password,
            confirmPassword,
        } = formData;

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !phoneNumber.trim() ||
            !password ||
            !confirmPassword
        ) {
            return "لطفاً تمام فیلدهای الزامی را تکمیل کنید.";
        }

        if (!/^09\d{9}$/.test(phoneNumber.trim())) {
            return "شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.";
        }

        if (email.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email.trim())) {
                return "فرمت ایمیل واردشده معتبر نیست.";
            }
        }

        if (password.length < 8) {
            return "رمز عبور باید حداقل ۸ کاراکتر باشد.";
        }

        // هماهنگ با تنظیمات Password در ASP.NET Identity
        if (!/[A-Z]/.test(password)) {
            return "رمز عبور باید حداقل شامل یک حرف انگلیسی بزرگ باشد.";
        }

        if (!/[a-z]/.test(password)) {
            return "رمز عبور باید حداقل شامل یک حرف انگلیسی کوچک باشد.";
        }

        if (!/\d/.test(password)) {
            return "رمز عبور باید حداقل شامل یک عدد باشد.";
        }

        if (!/[^a-zA-Z0-9]/.test(password)) {
            return "رمز عبور باید حداقل شامل یک کاراکتر خاص باشد.";
        }

        if (password !== confirmPassword) {
            return "رمز عبور و تکرار آن یکسان نیستند.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            await register({
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                phoneNumber: formData.phoneNumber.trim(),
                email: formData.email.trim() || null,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            });

            // بازگشت به همان مقصد قبلی، همراه با State آن
            navigate(redirectPath, {
                replace: true,
                state: redirectTo?.state,
            });
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        }
    };

    return (
        <main className="account-page">
            <div className="account-card register-card">
                <div className="account-heading">
                    <div className="account-icon">
                        <UserRound size={28} />
                    </div>

                    <h1>ایجاد حساب کاربری</h1>

                    <p>
                        برای خرید آسان‌تر، حساب کاربری خود را ایجاد کنید.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="account-form">
                    <div className="register-name-fields">
                        <div className="account-field">
                            <label htmlFor="firstName">نام</label>

                            <input
                                className="register-input"
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="نام"
                                autoComplete="given-name"
                                disabled={loading}
                            />
                        </div>

                        <div className="account-field">
                            <label htmlFor="lastName">نام خانوادگی</label>

                            <input
                                className="register-input"
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="نام خانوادگی"
                                autoComplete="family-name"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="account-field">
                        <label htmlFor="phoneNumber">شماره موبایل</label>

                        <div className="account-input-wrapper">
                            <Phone size={19} />

                            <input
                                id="phoneNumber"
                                name="phoneNumber"
                                type="tel"
                                dir="ltr"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                placeholder="09123456789"
                                autoComplete="tel"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="account-field">
                        <label htmlFor="email">
                            ایمیل
                            <span className="optional-label">
                                (اختیاری)
                            </span>
                        </label>

                        <div className="account-input-wrapper">
                            <Mail size={19} />

                            <input
                                id="email"
                                name="email"
                                type="email"
                                dir="ltr"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@email.com"
                                autoComplete="email"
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
                                placeholder="حداقل ۸ کاراکتر"
                                autoComplete="new-password"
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

                    <div className="account-field">
                        <label htmlFor="confirmPassword">
                            تکرار رمز عبور
                        </label>

                        <div className="account-input-wrapper">
                            <LockKeyhole size={19} />

                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={
                                    showConfirmPassword
                                        ? "text"
                                        : "password"
                                }
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="رمز عبور را مجدداً وارد کنید"
                                autoComplete="new-password"
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="account-password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(
                                        (previous) => !previous
                                    )
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "مخفی کردن تکرار رمز عبور"
                                        : "نمایش تکرار رمز عبور"
                                }
                            >
                                {showConfirmPassword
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
                        {loading
                            ? "در حال ثبت‌نام..."
                            : "ایجاد حساب کاربری"}
                    </button>
                </form>

                <div className="account-footer">
                    <span>قبلاً ثبت‌نام کرده‌اید؟</span>

                    <Link
                        to="/login"
                        state={location.state}
                    >
                        وارد شوید
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default RegisterPage;
