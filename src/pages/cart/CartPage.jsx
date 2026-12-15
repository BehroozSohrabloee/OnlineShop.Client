import { useState } from "react";
import { ShoppingBag } from "lucide-react";

import { useCart } from "../../context/CartContext";
import CartItem from "../../components/cart/CartItem";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";


export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    totalDiscount,
    loading,
    error,
  } = useCart();

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const hasUnavailableItems = cartItems.some(
    (item) =>
        !item.isAvailable ||
        item.quantity > item.stockQuantity
  );

  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price) + " تومان";

  // اجرای امن عملیات سبد خرید
  const handleCartAction = async (action) => {
    try {
      setActionLoading(true);
      setActionError("");

      await action();
    } catch (err) {
      setActionError(
        err.message || "خطا در انجام عملیات سبد خرید"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleContinueCheckout = () => {
    if (isAuthenticated) {
        navigate("/checkout");
        return;
    }

    navigate("/login", {
        state: {
            from: {
                pathname: "/checkout",
            },
        },
    });
 };

  // نمایش وضعیت بارگذاری
  if (loading) {
    return (
      <div className="cart-page">
        <p>در حال دریافت اطلاعات سبد خرید...</p>
      </div>
    );
  }

  // نمایش خطای دریافت اولیه سبد
  if (error) {
    return (
      <div className="cart-page">
        <p className="error-message">{error}</p>

        <Link to="/products" className="continue-shopping">
          بازگشت به محصولات
        </Link>
      </div>
    );
  }

  // سبد خرید خالی
  if (cartItems.length === 0) {
    return (
      <div className="cart-page cart-empty">
        <ShoppingBag size={64} />

        <h1>سبد خرید شما خالی است</h1>

        <p>هنوز محصولی به سبد خرید خود اضافه نکرده‌اید.</p>

        {actionError && (
          <p className="error-message">{actionError}</p>
        )}

        <Link to="/products" className="continue-shopping">
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>سبد خرید</h1>
        <span>{totalItems} عدد محصول</span>
      </div>

      {actionError && (
        <p className="error-message">{actionError}</p>
      )}

      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item) => (
            <CartItem
              key={item.cartItemId}
              item={item}
              actionLoading={actionLoading}
              formatPrice={formatPrice}
              onUpdateQuantity={(cartItemId, quantity) =>
                handleCartAction(() =>
                  updateQuantity(cartItemId, quantity)
                )
              }
              onRemove={(cartItemId) =>
                handleCartAction(() =>
                  removeFromCart(cartItemId)
                )
              }
            />
          ))}

          <button
            type="button"
            className="clear-cart-button"
            onClick={() => handleCartAction(clearCart)}
            disabled={actionLoading}
          >
            {actionLoading
              ? "در حال انجام..."
              : "خالی کردن سبد خرید"}
          </button>
        </div>

        {hasUnavailableItems && (
          <p className="error-message">
            بعضی از کالاهای سبد خرید ناموجود هستند یا تعداد انتخاب‌شده
            بیشتر از موجودی فعلی آن‌هاست. لطفاً سبد خرید را اصلاح کنید.
          </p>
        )}


        <aside className="cart-summary">
          <h2>خلاصه سفارش</h2>

          <div className="summary-row">
            <span>مبلغ کالاها</span>
            <span>
              {formatPrice(totalPrice + totalDiscount)}
            </span>
          </div>

          <div className="summary-row discount">
            <span>تخفیف</span>
            <span>{formatPrice(totalDiscount)}</span>
          </div>

          <div className="summary-total">
            <span>مبلغ قابل پرداخت</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          {/* <button type="button" className="checkout-button" disabled={cartItems.length === 0 || loading || actionLoading} onClick={() => navigate("/checkout")}        >
            ادامه فرایند خرید
          </button> */}

          <button
            type="button"
            className="checkout-button"
            disabled={cartItems.length === 0 || loading || actionLoading || hasUnavailableItems}
            onClick={handleContinueCheckout}
          >
            ادامه فرایند خرید
          </button>
  
          <Link to="/products" className="continue-shopping">
            بازگشت به فروشگاه و ادامه خرید
          </Link>
        </aside>
      </div>
    </div>
  );
}