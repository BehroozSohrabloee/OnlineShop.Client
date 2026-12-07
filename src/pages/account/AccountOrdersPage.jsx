
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Package,
    Eye,
    ChevronRight,
    ChevronLeft,
    RefreshCw,
} from "lucide-react";

import { customerOrderService } from "../../services/api/customerOrderService";

import "./AccountOrdersPage.css";
import { useNavigate } from "react-router-dom";
import { orderService } from "../../services/api/orderService";

const PAGE_SIZE = 10;

const orderStatuses = {
    1: { label: "در انتظار شروع پرداخت", className: "pending" },
    2: { label: "در انتظار تکمیل پرداخت", className: "awaiting-payment" },
    3: { label: "پرداخت شده", className: "paid" },
    4: { label: "در حال پردازش", className: "processing" },
    5: { label: "ارسال شده", className: "shipped" },
    6: { label: "تحویل شده", className: "delivered" },
    7: { label: "لغو شده", className: "cancelled" },
    8: { label: "مسترد شده", className: "refunded" },
};

function formatPrice(value) {
    return new Intl.NumberFormat("fa-IR").format(value ?? 0);
}

function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("fa-IR");
}

function getStatus(status) {
    return orderStatuses[status] ?? {
        label: "نامشخص",
        className: "unknown",
    };
}

function AccountOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await customerOrderService.getOrders(
                pageNumber,
                PAGE_SIZE
            );

            setOrders(result.items ?? []);
            setTotalPages(result.totalPages ?? 0);
            setTotalCount(result.totalCount ?? 0);
        } catch (err) {
            console.error("Failed to load customer orders:", err);
            setError(
                err.response?.data?.message ||
                "دریافت سفارش‌ها با خطا مواجه شد."
            );
        } finally {
            setLoading(false);
        }
    }, [pageNumber]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    return (
        <section className="account-orders-page">
            <div className="account-orders-header">
                <div>
                    <h1>سفارش‌های من</h1>
                    <p>
                        سوابق خرید و وضعیت سفارش‌های خود را مشاهده کنید.
                    </p>
                </div>

                <button
                    type="button"
                    className="account-orders-refresh"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    بروزرسانی
                </button>
            </div>

            {error && (
                <div className="account-orders-error">
                    <span>{error}</span>
                    <button type="button" onClick={loadOrders}>
                        تلاش مجدد
                    </button>
                </div>
            )}

            <div className="account-orders-summary">
                <span>تعداد کل سفارش‌ها</span>
                <strong>{formatPrice(totalCount)}</strong>
            </div>

            <div className="account-orders-table-wrapper">
                <table className="account-orders-table">
                    <thead>
                        <tr>
                            <th>شماره سفارش</th>
                            <th>تاریخ ثبت</th>
                            <th>تعداد اقلام</th>
                            <th>مبلغ قابل پرداخت</th>
                            <th>وضعیت</th>
                            <th>جزئیات</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="account-orders-empty">
                                    در حال دریافت سفارش‌ها...
                                </td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="account-orders-empty">
                                    <Package size={32} />
                                    <span>هنوز سفارشی ثبت نکرده‌اید.</span>
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => {
                                const status = getStatus(order.status);

                                return (
                                    <tr key={order.id}>
                                        <td className="account-order-number">
                                            {order.orderNumber}
                                        </td>

                                        <td>{formatDate(order.createdAt)}</td>

                                        <td>
                                            {formatPrice(order.itemCount)}
                                        </td>

                                        <td className="account-order-price">
                                            {formatPrice(order.payableAmount)}
                                            <small> تومان</small>
                                        </td>

                                        <td>
                                            <span
                                                className={`account-order-status ${status.className}`}
                                            >
                                                {status.label}
                                            </span>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/account/orders/${order.id}`}
                                                className="account-order-details-button"
                                            >
                                                <Eye size={15} />
                                                مشاهده
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {!loading && totalPages > 1 && (
                <div className="account-orders-pagination">
                    <span>
                        صفحه {formatPrice(pageNumber)} از{" "}
                        {formatPrice(totalPages)}
                    </span>

                    <div>
                        <button
                            type="button"
                            onClick={() => setPageNumber((p) => p - 1)}
                            disabled={pageNumber <= 1}
                        >
                            <ChevronRight size={17} />
                            قبلی
                        </button>

                        <button
                            type="button"
                            onClick={() => setPageNumber((p) => p + 1)}
                            disabled={pageNumber >= totalPages}
                        >
                            بعدی
                            <ChevronLeft size={17} />
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default AccountOrdersPage;
