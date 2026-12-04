
import { useCallback, useEffect, useState } from "react";
import { X, Package, MapPin, User, RefreshCw } from "lucide-react";

import { orderService } from "../../../services/api/orderService";
import {
    getAllowedOrderTransitions,
    getOrderStatusClass,
    getOrderStatusLabel,
} from "../../../utils/orderStatus";

import "./OrderDetailsModal.css";

const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(Number(price ?? 0)) + " تومان";

const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "long",
        timeStyle: "short",
    }).format(new Date(date));
};

function getApiError(error) {
    return (
        error.response?.data?.detail ||
        error.response?.data?.title ||
        error.response?.data?.message ||
        "عملیات با خطا مواجه شد."
    );
}

export default function OrderDetailsModal({
    orderId,
    onClose,
    onUpdated,
}) {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    const loadOrder = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await orderService.getOrderById(orderId);
            setOrder(result);
        } catch (err) {
            setError(getApiError(err));
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        loadOrder();
    }, [loadOrder]);

    const handleStatusChange = async (newStatus) => {
        if (!order || updating) return;

        const nextStatus = Number(newStatus);

        const allowedStatuses = getAllowedOrderTransitions(
            Number(order.status)
        );

        if (!allowedStatuses.includes(nextStatus)) {
            setError("تغییر وضعیت انتخاب‌شده مجاز نیست.");
            return;
        }

        const confirmed = window.confirm(
            `آیا از تغییر وضعیت سفارش به «${getOrderStatusLabel(nextStatus)}» مطمئن هستید؟`
        );

        if (!confirmed) return;

        try {
            setUpdating(true);
            setError("");

            await orderService.updateOrderStatus(
                orderId,
                nextStatus
            );

            // دریافت مجدد جزئیات برای نمایش وضعیت قطعی سرور
            const updatedOrder = await orderService.getOrderById(orderId);
            setOrder(updatedOrder);

            await onUpdated?.();
        } catch (err) {
            setError(getApiError(err));
        } finally {
            setUpdating(false);
        }
    };

    const allowedTransitions = order
        ? getAllowedOrderTransitions(Number(order.status))
        : [];

    return (
        <div
            className="admin-order-modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !updating) {
                    onClose();
                }
            }}
        >
            <div
                className="admin-order-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-order-modal-title"
            >
                <div className="admin-order-modal-header">
                    <div>
                        <h2 id="admin-order-modal-title">
                            جزئیات سفارش
                        </h2>
                        {order && (
                            <span>{order.orderNumber}</span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={updating}
                        aria-label="بستن"
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="admin-order-modal-body">
                    {loading ? (
                        <div className="admin-order-modal-message">
                            در حال دریافت اطلاعات سفارش...
                        </div>
                    ) : error && !order ? (
                        <div className="admin-order-modal-error">
                            {error}
                            <button type="button" onClick={loadOrder}>
                                تلاش مجدد
                            </button>
                        </div>
                    ) : order ? (
                        <>
                            {error && (
                                <div className="admin-order-modal-error">
                                    {error}
                                </div>
                            )}

                            <section className="admin-order-detail-section">
                                <h3>
                                    <User size={18} />
                                    اطلاعات مشتری
                                </h3>

                                <div className="admin-order-detail-grid">
                                    <div>
                                        <span>نام مشتری</span>
                                        <strong>{order.customerName}</strong>
                                    </div>

                                    <div>
                                        <span>شماره موبایل</span>
                                        <strong dir="ltr">{order.mobile}</strong>
                                    </div>
                                </div>
                            </section>

                            <section className="admin-order-detail-section">
                                <h3>
                                    <MapPin size={18} />
                                    اطلاعات ارسال
                                </h3>

                                <div className="admin-order-address">
                                    <strong>{order.shippingAddress}</strong>

                                    <span>
                                        کد پستی: {order.postalCode || "ثبت نشده"}
                                    </span>
                                </div>
                            </section>

                            <section className="admin-order-detail-section">
                                <h3>
                                    <Package size={18} />
                                    اقلام سفارش
                                </h3>

                                <div className="admin-order-items">
                                    {order.items?.map((item, index) => (
                                        <div
                                            className="admin-order-item"
                                            key={`${item.productVariantId}-${index}`}
                                        >
                                            <div className="admin-order-item-info">
                                                <strong>{item.productName}</strong>
                                                <span>{item.variantName}</span>
                                                <small>
                                                    کد محصول: {item.sku}
                                                </small>
                                                <small>
                                                    تعداد: {Number(item.quantity).toLocaleString("fa-IR")}
                                                </small>
                                            </div>

                                            <div className="admin-order-item-price">
                                                <strong>
                                                    {formatPrice(item.totalPrice)}
                                                </strong>
                                                <small>
                                                    هر عدد: {formatPrice(item.finalUnitPrice)}
                                                </small>
                                            </div>
                                        </div>
                                    ))}

                                    {!order.items?.length && (
                                        <p>اقلامی برای این سفارش ثبت نشده است.</p>
                                    )}
                                </div>
                            </section>

                            <section className="admin-order-detail-section">
                                <h3>خلاصه مالی</h3>

                                <div className="admin-order-financials">
                                    <div>
                                        <span>مبلغ محصولات</span>
                                        <strong>{formatPrice(order.totalAmount)}</strong>
                                    </div>

                                    <div>
                                        <span>تخفیف</span>
                                        <strong>{formatPrice(order.discountAmount)}</strong>
                                    </div>

                                    <div>
                                        <span>هزینه ارسال</span>
                                        <strong>{formatPrice(order.shippingCost)}</strong>
                                    </div>

                                    <div className="total">
                                        <span>مبلغ نهایی</span>
                                        <strong>{formatPrice(order.payableAmount)}</strong>
                                    </div>
                                </div>
                            </section>

                            <section className="admin-order-detail-section">
                                <h3>وضعیت سفارش</h3>

                                <div className="admin-order-status-management">
                                    <span
                                        className={`admin-order-status ${getOrderStatusClass(order.status)}`}
                                    >
                                        {getOrderStatusLabel(order.status)}
                                    </span>

                                    {allowedTransitions.length > 0 ? (
                                        <div className="admin-order-status-actions">
                                            <span>تغییر وضعیت به:</span>

                                            {allowedTransitions.map((status) => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    disabled={updating}
                                                    onClick={() => handleStatusChange(status)}
                                                >
                                                    {updating ? (
                                                        <RefreshCw size={14} />
                                                    ) : null}
                                                    {getOrderStatusLabel(status)}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <small>
                                            برای این سفارش تغییر وضعیت دیگری تعریف نشده است.
                                        </small>
                                    )}
                                </div>
                            </section>

                            <section className="admin-order-detail-section">
                                <div className="admin-order-dates">
                                    <span>
                                        تاریخ ثبت: {formatDate(order.createdAt)}
                                    </span>

                                    <span>
                                        آخرین بروزرسانی: {formatDate(order.updatedAt)}
                                    </span>
                                </div>
                            </section>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
