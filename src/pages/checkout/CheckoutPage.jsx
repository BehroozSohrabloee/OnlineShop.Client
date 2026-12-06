
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, MapPin } from "lucide-react";

import { useCart } from "../../context/CartContext";
import { createOrder } from "../../services/api/orderService";
import { customerAddressService } from "../../services/api/customerAddressService";
import { useAuth } from "../../context/AuthContext";

import { useEffect, useRef, useState } from "react";

import "./CheckoutPage.css";

const initialForm = {
    customerName: "",
    mobile: "",
    shippingAddress: "",
    postalCode: "",
};

function getIdempotencyKey() {
    if (globalThis.crypto?.randomUUID) {
        return globalThis.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === "string") {
        return data;
    }

    if (data?.detail) {
        return data.detail;
    }

    if (data?.title) {
        return data.title;
    }

    if (data?.errors) {
        return Object.values(data.errors).flat().join(" ");
    }

    return error?.message || "ثبت سفارش با خطا مواجه شد.";
}

function getAddressList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.items)) {
        return response.items;
    }

    return [];
}

function mapAddressToForm(address) {
    const addressParts = [
        address.province,
        address.city,
        address.address,
    ].filter(Boolean);

    return {
        customerName: address.recipientName || "",
        mobile: address.mobile || "",
        shippingAddress: addressParts.join("، "),
        postalCode: address.postalCode || "",
    };
}

export default function CheckoutPage() {
    const navigate = useNavigate();

    const { user, isAuthenticated } = useAuth();

    const {
        cartId,
        cartItems,
        loading,
        totalItems,
        totalPrice,
        totalDiscount,
        clearLocalCart,
    } = useCart();

    const [form, setForm] = useState(initialForm);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // آدرس‌های ذخیره‌شده مشتری
    const [addresses, setAddresses] = useState([]);
    const [addressesLoading, setAddressesLoading] = useState(false);
    const [selectedAddressId, setSelectedAddressId] = useState("");

    // کلید در تلاش‌های مجدد ثابت می‌ماند.
    const idempotencyKeyRef = useRef(null);

    const formatPrice = (price) =>
        new Intl.NumberFormat("fa-IR").format(price) + " تومان";

    // هدایت کاربر مهمان به صفحه ورود
    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login", {
                replace: true,
                state: {
                    from: {
                        pathname: "/checkout",
                    },
                },
            });
        }
    }, [isAuthenticated, navigate]);

    // تکمیل اولیه مشخصات مشتری از حساب کاربری
    useEffect(() => {
        if (!user) return;

        setForm((current) => ({
            ...current,

            customerName:
                current.customerName || user.fullName || "",

            mobile:
                current.mobile ||
                (/^09\d{9}$/.test(user.userName || "")
                    ? user.userName
                    : ""),
        }));
    }, [user]);

    // دریافت آدرس‌های ذخیره‌شده مشتری
    useEffect(() => {
        if (!isAuthenticated) return;

        let isMounted = true;

        const loadAddresses = async () => {
            setAddressesLoading(true);

            try {
                const response =
                    await customerAddressService.getAddresses();

                if (!isMounted) return;

                const addressList = getAddressList(response);

                setAddresses(addressList);

                // انتخاب خودکار آدرس پیش‌فرض
                const defaultAddress = addressList.find(
                    (address) => address.isDefault
                );

                if (defaultAddress) {
                    setSelectedAddressId(defaultAddress.id);

                    setForm((current) => ({
                        ...current,
                        ...mapAddressToForm(defaultAddress),
                    }));
                }
            } catch (err) {
                if (isMounted) {
                    console.error(
                        "خطا در دریافت آدرس‌های مشتری:",
                        err
                    );
                }
            } finally {
                if (isMounted) {
                    setAddressesLoading(false);
                }
            }
        };

        loadAddresses();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    // تغییر اطلاعات فرم
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));

        // اگر کاربر اطلاعات را دستی تغییر دهد،
        // دیگر آدرس انتخاب‌شده به‌عنوان مبنای فرم در نظر گرفته نمی‌شود.
        setSelectedAddressId("");
    };

    // انتخاب آدرس ذخیره‌شده
    const handleAddressSelect = (event) => {
        const addressId = event.target.value;

        setSelectedAddressId(addressId);

        if (!addressId) {
            return;
        }

        const selectedAddress = addresses.find(
            (address) => String(address.id) === addressId
        );

        if (!selectedAddress) return;

        setForm((current) => ({
            ...current,
            ...mapAddressToForm(selectedAddress),
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!isAuthenticated) {
            navigate("/login", {
                replace: true,
                state: {
                    from: {
                        pathname: "/checkout",
                    },
                },
            });

            return;
        }

        if (!cartId || cartItems.length === 0) {
            setError("سبد خرید شما خالی است.");
            return;
        }

        const customerName = form.customerName.trim();
        const mobile = form.mobile.replace(/\s+/g, "");
        const shippingAddress = form.shippingAddress.trim();
        const postalCode = form.postalCode.trim();

        if (!customerName || !mobile || !shippingAddress) {
            setError("لطفاً نام، شماره موبایل و آدرس را تکمیل کنید.");
            return;
        }

        if (!/^09\d{9}$/.test(mobile)) {
            setError("شماره موبایل معتبر نیست. مثال: 09123456789");
            return;
        }

        if (postalCode && !/^\d{10}$/.test(postalCode)) {
            setError("کد پستی باید ۱۰ رقم باشد.");
            return;
        }

        if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current = getIdempotencyKey();
        }

        setSubmitting(true);

        try {
            const order = await createOrder(
                {
                    cartId,
                    customerName,
                    mobile,
                    shippingAddress,
                    postalCode: postalCode || null,
                },
                idempotencyKeyRef.current
            );

            const orderId = order.orderId ?? order.id;

            if (!orderId) {
                throw new Error(
                    "سفارش ثبت شد، اما شناسه سفارش در پاسخ سرور وجود ندارد."
                );
            }

            // ثبت سفارش موفق بوده است.
            idempotencyKeyRef.current = null;

            // خالی کردن وضعیت محلی سبد خرید
            clearLocalCart();

            navigate("/order-confirmation", {
                replace: true,
                state: {
                    order,
                },
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    if (loading) {
        return (
            <div className="checkout-message">
                در حال دریافت اطلاعات سبد خرید...
            </div>
        );
    }

    if (!cartItems.length) {
        return (
            <div className="checkout-message">
                <ShoppingBag size={40} />
                <h2>سبد خرید شما خالی است</h2>

                <Link to="/products" className="checkout-back-link">
                    مشاهده محصولات
                </Link>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <div className="checkout-container">
                <Link to="/cart" className="checkout-back">
                    <ArrowRight size={18} />
                    بازگشت به سبد خرید
                </Link>

                <h1 className="checkout-title">
                    تکمیل اطلاعات سفارش
                </h1>

                <div className="checkout-layout">
                    <form
                        className="checkout-form"
                        onSubmit={handleSubmit}
                    >
                        {addresses.length > 0 && (
                            <section className="checkout-section">
                                <h2>
                                    <MapPin size={19} />
                                    انتخاب آدرس ذخیره‌شده
                                </h2>

                                <div className="checkout-field">
                                    <label htmlFor="savedAddress">
                                        آدرس موردنظر
                                    </label>

                                    <select
                                        id="savedAddress"
                                        className="checkout-address-select"
                                        value={selectedAddressId}
                                        onChange={handleAddressSelect}
                                        disabled={addressesLoading}
                                    >
                                        <option value="">
                                            انتخاب آدرس ذخیره‌شده
                                        </option>

                                        {addresses.map((address) => (
                                            <option
                                                key={address.id}
                                                value={address.id}
                                            >
                                                {address.title}
                                                {address.isDefault
                                                    ? " (پیش‌فرض)"
                                                    : ""}
                                                {" - "}
                                                {address.city}
                                            </option>
                                        ))}
                                    </select>

                                    <small>
                                        با انتخاب آدرس، اطلاعات گیرنده و ارسال
                                        به‌صورت خودکار تکمیل می‌شود.
                                    </small>
                                </div>
                            </section>
                        )}

                        <section className="checkout-section">
                            <h2>اطلاعات گیرنده</h2>

                            <div className="checkout-field">
                                <label htmlFor="customerName">
                                    نام و نام خانوادگی
                                </label>

                                <input
                                    id="customerName"
                                    name="customerName"
                                    type="text"
                                    value={form.customerName}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                    autoComplete="name"
                                    placeholder="نام گیرنده سفارش"
                                />
                            </div>

                            <div className="checkout-field">
                                <label htmlFor="mobile">
                                    شماره موبایل
                                </label>

                                <input
                                    id="mobile"
                                    name="mobile"
                                    type="tel"
                                    value={form.mobile}
                                    onChange={handleChange}
                                    maxLength={11}
                                    required
                                    autoComplete="tel"
                                    placeholder="09123456789"
                                    dir="ltr"
                                />
                            </div>
                        </section>

                        <section className="checkout-section">
                            <h2>اطلاعات ارسال</h2>

                            <div className="checkout-field">
                                <label htmlFor="shippingAddress">
                                    آدرس کامل
                                </label>

                                <textarea
                                    id="shippingAddress"
                                    name="shippingAddress"
                                    value={form.shippingAddress}
                                    onChange={handleChange}
                                    rows={4}
                                    maxLength={1000}
                                    required
                                    autoComplete="street-address"
                                    placeholder="استان، شهر، خیابان، کوچه، پلاک و واحد"
                                />
                            </div>

                            <div className="checkout-field">
                                <label htmlFor="postalCode">
                                    کد پستی (اختیاری)
                                </label>

                                <input
                                    id="postalCode"
                                    name="postalCode"
                                    type="text"
                                    value={form.postalCode}
                                    onChange={handleChange}
                                    maxLength={10}
                                    inputMode="numeric"
                                    autoComplete="postal-code"
                                    placeholder="کد پستی ۱۰ رقمی"
                                    dir="ltr"
                                />
                            </div>
                        </section>

                        {error && (
                            <div className="checkout-error" role="alert">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="checkout-submit"
                            disabled={submitting || !cartId}
                        >
                            {submitting
                                ? "در حال ثبت سفارش..."
                                : "ثبت سفارش"}
                        </button>

                        <p className="checkout-payment-note">
                            پس از ثبت سفارش، به صفحه پرداخت آنلاین منتقل
                            خواهید شد.
                        </p>
                    </form>

                    <aside className="checkout-summary">
                        <h2>خلاصه سفارش</h2>

                        <div className="checkout-summary-items">
                            {cartItems.map((item) => (
                                <div
                                    className="checkout-summary-item"
                                    key={item.cartItemId}
                                >
                                    <div className="checkout-summary-item-info">
                                        <span>{item.name}</span>

                                        {item.variantName && (
                                            <small>{item.variantName}</small>
                                        )}

                                        <small>
                                            تعداد: {item.quantity}
                                        </small>
                                    </div>

                                    <strong>
                                        {formatPrice(
                                            item.price * item.quantity
                                        )}
                                    </strong>
                                </div>
                            ))}
                        </div>

                        <div className="checkout-summary-row">
                            <span>تعداد اقلام</span>
                            <span>
                                {totalItems.toLocaleString("fa-IR")}
                            </span>
                        </div>

                        <div className="checkout-summary-row">
                            <span>مبلغ محصولات</span>
                            <span>{formatPrice(totalPrice)}</span>
                        </div>

                        <div className="checkout-summary-row discount">
                            <span>تخفیف</span>
                            <span>{formatPrice(totalDiscount)}</span>
                        </div>

                        <div className="checkout-summary-row">
                            <span>هزینه ارسال</span>
                            <span>۰ تومان</span>
                        </div>

                        <div className="checkout-summary-total">
                            <span>مبلغ قابل پرداخت</span>
                            <strong>{formatPrice(totalPrice)}</strong>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
