
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
    CheckCircle2,
    Package,
    ShoppingBag,
    CreditCard,
    MapPin,
    User,
    Phone,
    LoaderCircle,
    XCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { orderService } from "../../services/api/orderService";

import "./OrderConfirmationPage.css";

const ORDER_STATUS_LABELS = {
    1: "در انتظار شروع پرداخت",
    2: "در انتظار تکمیل پرداخت",
    3: "پرداخت‌شده",
    4: "در حال پردازش",
    5: "ارسال‌شده",
    6: "تحویل‌شده",
    7: "لغوشده",
    8: "بازپرداخت‌شده",
};

function formatPrice(price) {
    return (
        new Intl.NumberFormat("fa-IR").format(Number(price ?? 0)) +
        " تومان"
    );
}

function getOrderStatus(order) {
    const status = order.status ?? order.orderStatus;
    const numericStatus = Number(status);

    if (ORDER_STATUS_LABELS[numericStatus]) {
        return ORDER_STATUS_LABELS[numericStatus];
    }

    return typeof status === "string" ? status : "نامشخص";
}

function getErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === "string") {
        return data;
    }

    return (
        data?.detail ||
        data?.title ||
        data?.message ||
        error?.message ||
        "خطایی در شروع فرایند پرداخت رخ داد."
    );
}

export default function OrderConfirmationPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const { isAuthenticated } = useAuth();

    const order = location.state?.order;
    const paymentResult = location.state?.paymentResult;

    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    // جلوگیری از اجرای چندباره درخواست پرداخت
    const paymentStarted = useRef(false);

    const formatNumber = (value) =>
        Number(value ?? 0).toLocaleString("fa-IR");

    // شروع فرایند پرداخت
    const startPayment = useCallback(async () => {
        if (paymentStarted.current || paying) {
            return;
        }

        const orderId = order?.orderId ?? order?.id;

        if (!orderId) {
            setError("شناسه سفارش در دسترس نیست.");
            return;
        }

        paymentStarted.current = true;

        setPaying(true);
        setError("");

        try {
            const payment =
                await orderService.initiatePayment(order.orderId);

            if (!payment?.isSuccess || !payment?.paymentUrl) {
                throw new Error(
                    payment?.errorMessage ||
                    "شروع فرایند پرداخت ناموفق بود."
                );
            }

            navigate("/mock-payment", {
                state: {
                    order,
                    payment,
                },
            });
        } catch (requestError) {
            setError(getErrorMessage(requestError));

            // اجازه تلاش مجدد در صورت خطا
            paymentStarted.current = false;
        } finally {
            setPaying(false);
        }
    }, [order, navigate, paying]);

    // انتقال به صفحه ورود در صورت عدم احراز هویت
    const handlePayment = () => {
         console.log("Order object:", order);
         console.log("Order ID:", order?.id);
       
        if (!isAuthenticated) {
            navigate("/login", {
                state: {
                    from: {
                        pathname: location.pathname,
                        search: location.search,
                        hash: location.hash,
                        state: {
                            ...location.state,
                            resumePayment: true,
                        },
                    },
                },
            });

            return;
        }

        startPayment();
    };

    // پس از ورود موفق، پرداخت به‌صورت خودکار آغاز شود
    useEffect(() => {
        if (
            isAuthenticated &&
            location.state?.resumePayment === true &&
            !paymentStarted.current
        ) {
            startPayment();
        }
    }, [
        isAuthenticated,
        location.state?.resumePayment,
        startPayment,
    ]);

    if (!order) {
        return (
            <div className="order-confirmation">
                <div className="order-confirmation-card">
                    <Package size={44} />

                    <h1>اطلاعات سفارش در دسترس نیست</h1>

                    <p>
                        برای مشاهده جزئیات سفارش، لطفاً از حساب کاربری
                        یا بخش سفارش‌ها اقدام کنید.
                    </p>

                    <Link
                        to="/products"
                        className="order-confirmation-button"
                    >
                        مشاهده محصولات
                    </Link>
                </div>
            </div>
        );
    }

    const orderStatus = getOrderStatus(order);

    const isPaymentSuccessful =
        paymentResult?.isSuccess === true ||
        Number(order.status ?? order.orderStatus) === 3;

    const items = order.items ?? [];

    return (
        <div className="order-confirmation">
            <div className="order-confirmation-card">

                {/* وضعیت سفارش */}
                <div
                    className={`order-confirmation-status ${
                        isPaymentSuccessful ? "success" : "pending"
                    }`}
                >
                    {isPaymentSuccessful ? (
                        <CheckCircle2 size={54} />
                    ) : paymentResult && !paymentResult.isSuccess ? (
                        <XCircle size={54} />
                    ) : (
                        <Package size={54} />
                    )}

                    <h1>
                        {isPaymentSuccessful
                            ? "پرداخت سفارش با موفقیت انجام شد"
                            : paymentResult && !paymentResult.isSuccess
                                ? "پرداخت ناموفق بود"
                                : "سفارش شما با موفقیت ثبت شد"}
                    </h1>

                    <p className="order-confirmation-description">
                        {isPaymentSuccessful
                            ? "پرداخت شما تأیید شده و سفارش در انتظار پردازش است."
                            : paymentResult && !paymentResult.isSuccess
                                ? "سفارش شما ثبت شده اما پرداخت آن تکمیل نشده است."
                                : "لطفاً جزئیات سفارش را بررسی کرده و برای پرداخت اقدام کنید."}
                    </p>
                </div>

                {/* شماره سفارش */}
                <div className="order-confirmation-number">
                    <span>شماره سفارش</span>
                    <strong>{order.orderNumber || "—"}</strong>
                </div>

                {/* اطلاعات مشتری */}
                <section className="order-confirmation-section">
                    <h2>
                        <User size={19} />
                        اطلاعات گیرنده
                    </h2>

                    <div className="order-confirmation-info">
                        <div>
                            <span>نام گیرنده</span>
                            <strong>
                                {order.customerName || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>
                                <Phone size={15} />
                                شماره موبایل
                            </span>
                            <strong>{order.mobile || "—"}</strong>
                        </div>

                        <div className="order-confirmation-address">
                            <span>
                                <MapPin size={15} />
                                آدرس ارسال
                            </span>
                            <strong>
                                {order.shippingAddress || "—"}
                            </strong>
                        </div>

                        {order.postalCode && (
                            <div>
                                <span>کد پستی</span>
                                <strong>{order.postalCode}</strong>
                            </div>
                        )}
                    </div>
                </section>

                {/* اقلام سفارش */}
                <section className="order-confirmation-section">
                    <h2>
                        <ShoppingBag size={19} />
                        اقلام سفارش
                    </h2>

                    {items.length > 0 ? (
                        <div className="order-confirmation-items">
                            {items.map((item, index) => (
                                <div
                                    className="order-confirmation-item"
                                    key={
                                        item.orderItemId ??
                                        item.productVariantId ??
                                        index
                                    }
                                >
                                    <div>
                                        <strong>
                                            {item.productName}
                                        </strong>

                                        {item.variantName && (
                                            <small>
                                                {item.variantName}
                                            </small>
                                        )}

                                        <small>
                                            تعداد:{" "}
                                            {formatNumber(item.quantity)}
                                        </small>
                                    </div>

                                    <span>
                                        {formatPrice(item.totalPrice)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>
                            اطلاعات اقلام سفارش در دسترس نیست.
                        </p>
                    )}
                </section>

                {/* خلاصه مالی */}
                <section className="order-confirmation-section">
                    <h2>خلاصه مالی سفارش</h2>

                    <div className="order-confirmation-financial">
                        <div>
                            <span>مبلغ کل کالاها</span>
                            <strong>
                                {formatPrice(order.totalAmount)}
                            </strong>
                        </div>

                        <div>
                            <span>تخفیف</span>
                            <strong className="order-confirmation-discount">
                                {formatPrice(order.discountAmount)}
                            </strong>
                        </div>

                        <div>
                            <span>هزینه ارسال</span>
                            <strong>
                                {formatPrice(order.shippingCost)}
                            </strong>
                        </div>

                        <div className="order-confirmation-payable">
                            <span>مبلغ قابل پرداخت</span>
                            <strong>
                                {formatPrice(order.payableAmount)}
                            </strong>
                        </div>
                    </div>
                </section>

                {/* وضعیت پرداخت */}
                <div className="order-confirmation-payment-status">
                    <span>وضعیت سفارش</span>
                    <strong>{orderStatus}</strong>
                </div>

                {isPaymentSuccessful ? (
                    <Link
                        to="/products"
                        className="order-confirmation-button"
                    >
                        <ShoppingBag size={18} />
                        ادامه خرید
                    </Link>
                ) : (
                    <button
                        type="button"
                        className="order-confirmation-button"
                        onClick={handlePayment}
                        disabled={paying}
                    >
                        {paying ? (
                            <LoaderCircle
                                size={19}
                                className="order-confirmation-spinner"
                            />
                        ) : (
                            <CreditCard size={19} />
                        )}

                        {paying
                            ? "در حال اتصال به درگاه..."
                            : "تأیید سفارش و پرداخت"}
                    </button>
                )}

                {error && (
                    <div className="order-confirmation-error">
                        {error}
                    </div>
                )}

                {paymentResult && !paymentResult.isSuccess && (
                    <p className="order-confirmation-payment-error">
                        {paymentResult.errorMessage ||
                            "پرداخت انجام نشد. می‌توانید دوباره تلاش کنید."}
                    </p>
                )}

                <Link
                    to="/products"
                    className="order-confirmation-back"
                >
                    بازگشت به فروشگاه
                </Link>
            </div>
        </div>
    );
}
