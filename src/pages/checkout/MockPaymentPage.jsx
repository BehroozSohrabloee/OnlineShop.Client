import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    CheckCircle2,
    CreditCard,
    LoaderCircle,
    ShieldCheck,
    XCircle,
} from "lucide-react";

import { orderService } from "../../services/api/orderService";

import "./MockPaymentPage.css";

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
        "خطایی در انجام عملیات پرداخت رخ داد."
    );
}

function getAuthority(paymentUrl) {
    const prefix = "mock://payment/";

    if (
        typeof paymentUrl !== "string" ||
        !paymentUrl.startsWith(prefix)
    ) {
        return null;
    }

    return paymentUrl.slice(prefix.length);
}

function formatPrice(value) {
    return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function MockPaymentPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const order = location.state?.order;
    const initialPayment = location.state?.payment;

    const [payment, setPayment] = useState(initialPayment);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [paymentResult, setPaymentResult] = useState(null);

    const orderId = order?.orderId ?? order?.id;
    const authority = getAuthority(payment?.paymentUrl);

    const handlePayment = async (isSuccessful) => {
        if (!authority || !orderId) {
            setError("اطلاعات پرداخت معتبر نیست. لطفاً فرایند سفارش را دوباره بررسی کنید.");
            return;
        }

        setSubmitting(true);
        setError("");
        setPaymentResult(null);

        try {
            const result = await orderService.completeMockPayment(
                authority,
                isSuccessful
            );

            setPaymentResult(result);

            if (result?.isSuccess) {
                return;
            }

            setError(
                result?.errorMessage ||
                "پرداخت ناموفق بود. می‌توانید دوباره تلاش کنید."
            );
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetry = async () => {
        if (!orderId) return;

        setSubmitting(true);
        setError("");
        setPaymentResult(null);

        try {
            const newPayment = await orderService.initiatePayment(orderId);

            if (!newPayment?.isSuccess || !newPayment?.paymentUrl) {
                throw new Error(
                    newPayment?.errorMessage ||
                    "امکان شروع مجدد پرداخت وجود ندارد."
                );
            }

            setPayment(newPayment);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleContinue = () => {
        navigate("/order-confirmation", {
            replace: true,
            state: {
                ...order,
                status: 3,
                orderStatus: 3,
            },
        });
    };

    if (!order || !initialPayment) {
        return (
            <main className="mock-payment-page">
                <div className="mock-payment-card mock-payment-error">
                    <XCircle size={48} />
                    <h2>اطلاعات پرداخت در دسترس نیست</h2>
                    <p>
                        برای مشاهده این صفحه، باید فرایند ثبت سفارش را از ابتدا انجام دهید.
                    </p>
                    <Link to="/cart" className="mock-payment-back">
                        بازگشت به سبد خرید
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mock-payment-page">
            <div className="mock-payment-container">
                <Link to="/checkout" className="mock-payment-back-link">
                    <ArrowRight size={18} />
                    بازگشت
                </Link>

                <div className="mock-payment-card">
                    <div className="mock-payment-header">
                        <div className="mock-payment-icon">
                            <CreditCard size={30} />
                        </div>

                        <div>
                            <h1>درگاه پرداخت آزمایشی</h1>
                            <p>این صفحه فقط برای تست فرایند پرداخت فروشگاه است.</p>
                        </div>
                    </div>

                    <div className="mock-payment-warning">
                        <ShieldCheck size={19} />
                        <span>
                            محیط آزمایشی؛ هیچ مبلغی از حساب بانکی شما کسر نمی‌شود.
                        </span>
                    </div>

                    <div className="mock-payment-details">
                        <div>
                            <span>شماره سفارش</span>
                            <strong>{order.orderNumber || "—"}</strong>
                        </div>

                        <div>
                            <span>مبلغ قابل پرداخت</span>
                            <strong className="mock-payment-amount">
                                {formatPrice(order.payableAmount ?? order.amount)}
                            </strong>
                        </div>
                    </div>

                    {paymentResult?.isSuccess ? (
                        <div className="mock-payment-success">
                            <CheckCircle2 size={54} />
                            <h2>پرداخت با موفقیت انجام شد</h2>
                            <p>
                                پرداخت آزمایشی تأیید شد و وضعیت سفارش به پرداخت‌شده تغییر کرد.
                            </p>

                            <button
                                type="button"
                                className="mock-payment-primary"
                                onClick={handleContinue}
                            >
                                مشاهده نتیجه سفارش
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mock-payment-actions">
                                <h2>نتیجه پرداخت را انتخاب کنید</h2>

                                <button
                                    type="button"
                                    className="mock-payment-success-button"
                                    disabled={submitting || !authority}
                                    onClick={() => handlePayment(true)}
                                >
                                    {submitting ? (
                                        <LoaderCircle className="mock-payment-spinner" size={20} />
                                    ) : (
                                        <CheckCircle2 size={20} />
                                    )}
                                    پرداخت موفق
                                </button>

                                <button
                                    type="button"
                                    className="mock-payment-failure-button"
                                    disabled={submitting || !authority}
                                    onClick={() => handlePayment(false)}
                                >
                                    <XCircle size={20} />
                                    پرداخت ناموفق
                                </button>
                            </div>

                            {paymentResult && !paymentResult.isSuccess && (
                                <button
                                    type="button"
                                    className="mock-payment-retry"
                                    disabled={submitting}
                                    onClick={handleRetry}
                                >
                                    تلاش مجدد برای پرداخت
                                </button>
                            )}
                        </>
                    )}

                    {error && (
                        <div className="mock-payment-error-message">
                            {error}
                        </div>
                    )}

                    <div className="mock-payment-footer">
                        <span>Mock Payment Gateway</span>
                        <span dir="ltr">OnlineShop</span>
                    </div>
                </div>
            </div>
        </main>
    );
}