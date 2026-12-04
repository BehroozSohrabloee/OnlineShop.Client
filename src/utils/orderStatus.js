
export const ORDER_STATUS = {
    PENDING: 1,
    AWAITING_PAYMENT: 2,
    PAID: 3,
    PROCESSING: 4,
    SHIPPED: 5,
    DELIVERED: 6,
    CANCELLED: 7,
    REFUNDED: 8,
};

export const ORDER_STATUS_LABELS = {
    1: "در انتظار شروع پرداخت",
    2: "در انتظار تکمیل پرداخت",
    3: "پرداخت‌شده",
    4: "در حال پردازش",
    5: "ارسال‌شده",
    6: "تحویل‌شده",
    7: "لغوشده",
    8: "بازپرداخت‌شده",
};

// دقیقاً مطابق IsTransitionAllowed در Backend
export const ALLOWED_ORDER_TRANSITIONS = {
    1: [2, 7],
    2: [7],
    3: [4],
    4: [5],
    5: [6],
    6: [],
    7: [],
    8: [],
};

export function getOrderStatusLabel(status) {
    return ORDER_STATUS_LABELS[status] ?? "نامشخص";
}

export function getOrderStatusClass(status) {
    const classes = {
        1: "pending",
        2: "awaiting-payment",
        3: "paid",
        4: "processing",
        5: "shipped",
        6: "delivered",
        7: "cancelled",
        8: "refunded",
    };

    return classes[status] ?? "unknown";
}

export function getAllowedOrderTransitions(status) {
    return ALLOWED_ORDER_TRANSITIONS[status] ?? [];
}
