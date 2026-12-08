
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowRight,
    Package,
    MapPin,
    UserRound,
    Phone,
    CalendarDays,
    Hash,
    RefreshCw,
} from "lucide-react";

import { customerOrderService } from "../../services/api/customerOrderService";
import { orderService } from "../../services/api/orderService";

import "./AccountOrderDetailsPage.css";

const orderStatuses = {
    1: { label: "در انتظار شروع پرداخت", className: "pending" },
    2: { label: "در انتظار تکمیل پرداخت", className: "awaiting-payment" },
    3: { label: "پرداخت شده", className: "paid" },
    4: { label: "در حال پردازش", className: "processing" },
    5: { label: "ارسال شده", className: "shipped" },
    6: { label: "تحویل شده", className: "delivered" },
    7: { label: "لغو شده", className: "cancelled" },
    8: { label: "مسترد شده", className: "refunded" },
    9: { label: "منقضی شده", className: "expired" },
};

function formatPrice(value) {
    return new Intl.NumberFormat("fa-IR").format(value ?? 0);
}

// تاریخ‌های بدون منطقه زمانی دریافتی از API بر مبنای UTC هستند.
function parseUtcDate(value) {
    if (!value) return null;

    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

    return new Date(hasTimezone ? value : `${value}Z`);
}

function formatDate(value) {
    if (!value) return "-";

    const date = parseUtcDate(value);

    if (!date || Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("fa-IR");
}

function isPaymentExpired(paymentExpiresAt) {
    if (!paymentExpiresAt) return true;

    const expirationDate = parseUtcDate(paymentExpiresAt);

    if (!expirationDate || Number.isNaN(expirationDate.getTime())) {
        return true;
    }

    return expirationDate.getTime() <= Date.now();
}

function getStatus(status, paymentExpiresAt) {
    if (status === 2 && isPaymentExpired(paymentExpiresAt)) {
        return {
            label: "مهلت پرداخت تمام شده",
            className: "expired",
        };
    }

    return orderStatuses[status] ?? {
        label: "نامشخص",
        className: "unknown",
    };
}

function AccountOrderDetailsPage() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrder() {
            try {
                setLoading(true);
                setError("");

                const result =
                    await customerOrderService.getOrderById(orderId);

                if (active) {
                    setOrder(result);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "دریافت جزئیات سفارش با خطا مواجه شد."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrder();

        return () => {
            active = false;
        };
    }, [orderId]);

    const handlePayOrder = async () => {
        try {
            setPaymentLoading(true);
            setPaymentError("");

            const payment = await orderService.initiatePayment(order.id);

            if (!payment?.isSuccess || !payment?.paymentUrl) {
                throw new Error(
                    payment?.message || "امکان شروع پرداخت وجود ندارد."
                );
            }

            navigate("/mock-payment", {
                state: {
                    order,
                    payment,
                },
            });
        } catch (err) {
            setPaymentError(
                err.response?.data?.message ||
                err.message ||
                "خطا در شروع پرداخت"
            );
        } finally {
            setPaymentLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="account-order-details-message">
                در حال دریافت اطلاعات سفارش...
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="account-order-details-message error">
                <p>{error || "سفارش موردنظر پیدا نشد."}</p>

                <Link to="/account/orders">
                    بازگشت به سفارش‌ها
                </Link>
            </div>
        );
    }

    const status = getStatus(
        order.status,
        order.paymentExpiresAt
    );

    const paymentExpired =
        order.status === 9 ||
        (order.status === 2 && isPaymentExpired(order.paymentExpiresAt));

    const canPay =
        order.status === 1 ||
        (
            order.status === 2 &&
            !isPaymentExpired(order.paymentExpiresAt)
        );

    return (
        <section className="account-order-details-page">
            <div className="account-order-details-header">
                <div>
                    <Link
                        to="/account/orders"
                        className="account-order-back-link"
                    >
                        <ArrowRight size={17} />
                        بازگشت به سفارش‌ها
                    </Link>

                    <h1>جزئیات سفارش</h1>

                    <p>
                        شماره سفارش: {order.orderNumber}
                    </p>
                </div>

                <span
                    className={`account-order-status ${status.className}`}
                >
                    {status.label}
                </span>
            </div>

            <div className="account-order-info-card">
                <div className="account-order-info-item">
                    <Hash size={19} />

                    <div>
                        <span>شماره سفارش</span>
                        <strong>{order.orderNumber}</strong>
                    </div>
                </div>

                <div className="account-order-info-item">
                    <CalendarDays size={19} />

                    <div>
                        <span>تاریخ ثبت سفارش</span>
                        <strong>{formatDate(order.createdAt)}</strong>
                    </div>
                </div>

                {order.paymentExpiresAt && (
                    <div className="account-order-info-item">
                        <CalendarDays size={19} />

                        <div>
                            <span>مهلت پرداخت</span>
                            <strong>
                                {formatDate(order.paymentExpiresAt)}
                            </strong>
                        </div>
                    </div>
                )}

                {order.updatedAt && (
                    <div className="account-order-info-item">
                        <RefreshCw size={19} />

                        <div>
                            <span>آخرین بروزرسانی</span>
                            <strong>{formatDate(order.updatedAt)}</strong>
                        </div>
                    </div>
                )}
            </div>

            {paymentExpired && (
                <div className="account-order-expired-notice">
                    <strong>
                        مهلت پرداخت این سفارش به پایان رسیده است.
                    </strong>

                    <p>
                        امکان پرداخت این سفارش وجود ندارد.
                        وضعیت نهایی سفارش پس از بررسی تراکنش مشخص خواهد شد.
                    </p>
                </div>
            )}

            <div className="account-order-details-grid">
                <div className="account-order-main">
                    <div className="account-order-section">
                        <h2>
                            <Package size={19} />
                            اقلام سفارش
                        </h2>

                        {order.items?.length ? (
                            <div className="account-order-items">
                                {order.items.map((item, index) => (
                                    <div
                                        className="account-order-item"
                                        key={`${item.productVariantId}-${index}`}
                                    >
                                        <div className="account-order-item-icon">
                                            <Package size={23} />
                                        </div>

                                        <div className="account-order-item-info">
                                            <strong>{item.productName}</strong>

                                            {item.variantName && (
                                                <span>
                                                    {item.variantName}
                                                </span>
                                            )}

                                            {item.sku && (
                                                <small>
                                                    کد محصول: {item.sku}
                                                </small>
                                            )}
                                        </div>

                                        <div className="account-order-item-price">
                                            <strong>
                                                {formatPrice(item.finalUnitPrice)}
                                                <small> تومان</small>
                                            </strong>

                                            <span>
                                                تعداد: {formatPrice(item.quantity)}
                                            </span>
                                        </div>

                                        <div className="account-order-item-total">
                                            {formatPrice(item.totalPrice)}
                                            <small> تومان</small>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="account-order-no-items">
                                اقلامی برای این سفارش ثبت نشده است.
                            </p>
                        )}
                    </div>

                    <div className="account-order-section">
                        <h2>
                            <MapPin size={19} />
                            اطلاعات ارسال
                        </h2>

                        <div className="account-order-shipping-info">
                            <div>
                                <UserRound size={17} />
                                <span>{order.customerName}</span>
                            </div>

                            <div>
                                <Phone size={17} />
                                <span>{order.mobile}</span>
                            </div>

                            <div>
                                <MapPin size={17} />
                                <span>{order.shippingAddress}</span>
                            </div>

                            {order.postalCode && (
                                <div>
                                    <Hash size={17} />
                                    <span>
                                        کد پستی: {order.postalCode}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <aside className="account-order-summary">
                    <h2>خلاصه پرداخت</h2>

                    <div className="account-order-summary-row">
                        <span>جمع مبلغ کالاها</span>
                        <strong>
                            {formatPrice(order.totalAmount)} تومان
                        </strong>
                    </div>

                    <div className="account-order-summary-row">
                        <span>تخفیف</span>
                        <strong className="discount">
                            {formatPrice(order.discountAmount)} تومان
                        </strong>
                    </div>

                    <div className="account-order-summary-row">
                        <span>هزینه ارسال</span>
                        <strong>
                            {formatPrice(order.shippingCost)} تومان
                        </strong>
                    </div>

                    <div className="account-order-summary-total">
                        <span>مبلغ قابل پرداخت</span>
                        <strong>
                            {formatPrice(order.payableAmount)} تومان
                        </strong>
                    </div>

                    {paymentError && (
                        <p className="error-message">
                            {paymentError}
                        </p>
                    )}

                    {canPay && (
                        <button
                            type="button"
                            className="account-order-pay-button"
                            onClick={handlePayOrder}
                            disabled={paymentLoading}
                        >
                            {paymentLoading
                                ? "در حال انتقال به درگاه..."
                                : "پرداخت سفارش"}
                        </button>
                    )}
                </aside>
            </div>
        </section>
    );
}

export default AccountOrderDetailsPage;
