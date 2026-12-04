
import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Search, RefreshCw, ShoppingBag } from "lucide-react";

import { orderService } from "../../../services/api/orderService";
import {
    getOrderStatusClass,
    getOrderStatusLabel,
} from "../../../utils/orderStatus";

import OrderDetailsModal from "./OrderDetailsModal";
import "./OrdersPage.css";

const PAGE_SIZE = 10;

const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(Number(price ?? 0)) + " تومان";

const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(date));
};

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedOrderId, setSelectedOrderId] = useState(null);

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await orderService.getOrders(
                pageNumber,
                PAGE_SIZE
            );

            setOrders(result.items ?? []);
            setTotalPages(result.totalPages ?? 0);
            setTotalCount(result.totalCount ?? 0);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.title ||
                "دریافت سفارش‌ها با خطا مواجه شد."
            );
        } finally {
            setLoading(false);
        }
    }, [pageNumber]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    // جست‌وجو و فیلتر در اطلاعات صفحه فعلی
    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                !searchText ||
                order.orderNumber?.toLowerCase().includes(searchText) ||
                order.customerName?.toLowerCase().includes(searchText) ||
                order.mobile?.includes(searchText);

            const matchesStatus =
                statusFilter === "" ||
                Number(order.status) === Number(statusFilter);

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const handlePageChange = (nextPage) => {
        if (nextPage < 1 || nextPage > totalPages) return;
        setPageNumber(nextPage);
    };

    return (
        <div className="admin-orders-page">
            <div className="admin-orders-header">
                <div>
                    <h1>مدیریت سفارش‌ها</h1>
                    <p>مشاهده و مدیریت سفارش‌های ثبت‌شده فروشگاه</p>
                </div>

                <button
                    type="button"
                    className="admin-orders-refresh"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    بروزرسانی
                </button>
            </div>

            <div className="admin-orders-stats">
                <div className="admin-orders-stat-card">
                    <span>کل سفارش‌ها</span>
                    <strong>
                        {totalCount.toLocaleString("fa-IR")}
                    </strong>
                </div>
            </div>

            <div className="admin-orders-toolbar">
                <div className="admin-orders-search">
                    <Search size={18} />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="جست‌وجو بر اساس شماره سفارش، مشتری یا موبایل..."
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="فیلتر وضعیت سفارش"
                >
                    <option value="">همه وضعیت‌ها</option>
                    <option value="1">در انتظار شروع پرداخت</option>
                    <option value="2">در انتظار تکمیل پرداخت</option>
                    <option value="3">پرداخت‌شده</option>
                    <option value="4">در حال پردازش</option>
                    <option value="5">ارسال‌شده</option>
                    <option value="6">تحویل‌شده</option>
                    <option value="7">لغوشده</option>
                    <option value="8">بازپرداخت‌شده</option>
                </select>
            </div>

            {error && (
                <div className="admin-orders-error" role="alert">
                    {error}
                    <button type="button" onClick={loadOrders}>
                        تلاش مجدد
                    </button>
                </div>
            )}

            <div className="admin-orders-table-wrapper">
                <table className="admin-orders-table">
                    <thead>
                        <tr>
                            <th>شماره سفارش</th>
                            <th>مشتری</th>
                            <th>موبایل</th>
                            <th>تعداد اقلام</th>
                            <th>مبلغ نهایی</th>
                            <th>وضعیت</th>
                            <th>تاریخ ثبت</th>
                            <th>جزئیات</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="admin-orders-empty">
                                    در حال دریافت سفارش‌ها...
                                </td>
                            </tr>
                        ) : filteredOrders.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="admin-orders-empty">
                                    <ShoppingBag size={30} />
                                    <span>سفارشی پیدا نشد.</span>
                                </td>
                            </tr>
                        ) : (
                            filteredOrders.map((order) => (
                                <tr key={order.id}>
                                    <td className="admin-order-number">
                                        {order.orderNumber}
                                    </td>
                                    <td>{order.customerName}</td>
                                    <td dir="ltr">{order.mobile}</td>
                                    <td>
                                        {Number(order.itemCount ?? 0).toLocaleString("fa-IR")}
                                    </td>
                                    <td className="admin-order-price">
                                        {formatPrice(order.payableAmount)}
                                    </td>
                                    <td>
                                        <span
                                            className={`admin-order-status ${getOrderStatusClass(order.status)}`}
                                        >
                                            {getOrderStatusLabel(order.status)}
                                        </span>
                                    </td>
                                    <td>{formatDate(order.createdAt)}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="admin-order-details-button"
                                            onClick={() => setSelectedOrderId(order.id)}
                                            title="مشاهده جزئیات"
                                        >
                                            <Eye size={17} />
                                            مشاهده
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="admin-orders-pagination">
                <span>
                    صفحه {pageNumber.toLocaleString("fa-IR")} از{" "}
                    {totalPages.toLocaleString("fa-IR")}
                </span>

                <div>
                    <button
                        type="button"
                        onClick={() => handlePageChange(pageNumber - 1)}
                        disabled={loading || pageNumber <= 1}
                    >
                        قبلی
                    </button>

                    <button
                        type="button"
                        onClick={() => handlePageChange(pageNumber + 1)}
                        disabled={loading || pageNumber >= totalPages}
                    >
                        بعدی
                    </button>
                </div>
            </div>

            {selectedOrderId && (
                <OrderDetailsModal
                    orderId={selectedOrderId}
                    onClose={() => setSelectedOrderId(null)}
                    onUpdated={loadOrders}
                />
            )}
        </div>
    );
}
