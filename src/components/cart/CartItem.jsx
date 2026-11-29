import { Trash2 } from "lucide-react";

export default function CartItem({
  item,
  actionLoading,
  onUpdateQuantity,
  onRemove,
  formatPrice,
}) {
  const canIncrease =
    item.stockQuantity > 0 &&
    item.quantity < item.stockQuantity;

  return (
    <div className="cart-item">
      <img
        src={item.image}
        alt={item.name}
        className="cart-item-image"
      />

      <div className="cart-item-info">
        <h3>{item.name}</h3>

        <p>تنوع: {item.variantName || "پیش‌فرض"}</p>

        <div className="cart-item-prices">
          <strong>{formatPrice(item.price)}</strong>

          {item.originalPrice > item.price && (
            <del>{formatPrice(item.originalPrice)}</del>
          )}
        </div>

        <div className="cart-quantity">
          <button
            type="button"
            onClick={() =>
              onUpdateQuantity(item.cartItemId, item.quantity - 1)
            }
            disabled={actionLoading || item.quantity <= 1}
            aria-label="کاهش تعداد"
          >
            -
          </button>

          <span>{item.quantity}</span>

          <button
            type="button"
            onClick={() =>
              onUpdateQuantity(item.cartItemId, item.quantity + 1)
            }
            disabled={actionLoading || !canIncrease}
            aria-label="افزایش تعداد"
          >
            +
          </button>
        </div>

        <p className="cart-stock">
          موجودی: {item.stockQuantity} عدد
        </p>
      </div>

      <div className="cart-item-actions">
        <strong>
          {formatPrice(item.price * item.quantity)}
        </strong>

        <button
          type="button"
          className="remove-cart-item"
          onClick={() => onRemove(item.cartItemId)}
          disabled={actionLoading}
          aria-label="حذف محصول"
        >
          <Trash2 size={18} />
          حذف
        </button>
      </div>
    </div>
  );
}