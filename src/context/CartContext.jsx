
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { cartService } from "../services/api/cartService";
import { resolveImageUrl } from "../utils/imageUrl";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "online-shop-cart-id";

// تبدیل خروجی API به ساختار مورد استفاده React
function mapCartResponse(cart) {
  return (cart?.items ?? []).map((item) => ({
    id: item.id,
    cartItemId: item.id,
    productId: item.productId,
    variantId: item.productVariantId,
    name: item.productName,
    variantName: item.variantName,
     image: resolveImageUrl(item.imageUrl),
    price: Number(item.unitPrice ?? 0),
    originalPrice: Number(item.originalPrice ?? item.unitPrice ?? 0),
    quantity: Number(item.quantity ?? 0),
    stockQuantity: Number(item.stockQuantity ?? 0),
  }));
}

export function CartProvider({ children }) {
  const [cartId, setCartId] = useState(
    () => localStorage.getItem(CART_STORAGE_KEY)
  );

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ذخیره شناسه سبد خرید
  const saveCartId = useCallback((id) => {
    localStorage.setItem(CART_STORAGE_KEY, id);
    setCartId(id);
  }, []);

  // حذف شناسه ذخیره‌شده سبد خرید
  const removeSavedCartId = useCallback(() => {
    localStorage.removeItem(CART_STORAGE_KEY);
    setCartId(null);
    setCartItems([]);
  }, []);

  // اعمال اطلاعات سبد خرید در State
  const applyCart = useCallback((cart) => {
    setCartItems(mapCartResponse(cart));
  }, []);

  // دریافت اطلاعات سبد خرید از سرور
  const refreshCart = useCallback(
    async (id) => {
      const cart = await cartService.getCart(id);
      applyCart(cart);
      return cart;
    },
    [applyCart]
  );

  // ایجاد یا دریافت سبد خرید
  const getOrCreateCart = useCallback(async () => {
    if (cartId) {
      await refreshCart(cartId);
      return cartId;
    }

    const result = await cartService.createCart();

    const newCartId = result?.cartId ?? result?.id;

    if (!newCartId) {
      throw new Error("شناسه سبد خرید از سرور دریافت نشد.");
    }

    saveCartId(newCartId);

    // دریافت اطلاعات کامل سبد خرید جدید
    await refreshCart(newCartId);

    return newCartId;
  }, [cartId, refreshCart, saveCartId]);

  // بارگذاری اولیه سبد خرید
  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      if (!cartId) {
        setCartItems([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const cart = await cartService.getCart(cartId);

        if (!cancelled) {
          applyCart(cart);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "خطا در دریافت سبد خرید");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCart();

    return () => {
      cancelled = true;
    };
  }, [cartId, applyCart]);

  // اجرای عملیات سبد خرید همراه با مدیریت خطا
  const executeCartAction = useCallback(async (action) => {
     return action();
  }, []);

  // افزودن محصول به سبد خرید
  const addToCart = useCallback(
    async (product, variant, quantity = 1) => {
      return executeCartAction(async () => {
        if (!variant?.id) {
          throw new Error("تنوع محصول معتبر نیست.");
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new Error("تعداد محصول باید عددی صحیح و بیشتر از صفر باشد.");
        }

        const id = await getOrCreateCart();

        const cart = await cartService.addItem(
          id,
          variant.id,
          quantity
        );

        applyCart(cart);
        return cart;
      });
    },
    [executeCartAction, getOrCreateCart, applyCart]
  );

  // تغییر تعداد محصول
  const updateQuantity = useCallback(
    async (cartItemId, quantity) => {
      return executeCartAction(async () => {
        if (!cartId) {
          throw new Error("سبد خریدی برای به‌روزرسانی وجود ندارد.");
        }

        if (!Number.isInteger(quantity)) {
          throw new Error("تعداد محصول معتبر نیست.");
        }

        if (quantity <= 0) {
          const cart = await cartService.removeItem(
            cartId,
            cartItemId
          );

          applyCart(cart);
          return cart;
        }

        const cart = await cartService.updateItem(
          cartId,
          cartItemId,
          quantity
        );

        applyCart(cart);
        return cart;
      });
    },
    [cartId, executeCartAction, applyCart]
  );

  // حذف محصول
  const removeFromCart = useCallback(
    async (cartItemId) => {
      return executeCartAction(async () => {
        if (!cartId) {
          throw new Error("سبد خریدی برای حذف محصول وجود ندارد.");
        }

        const cart = await cartService.removeItem(
          cartId,
          cartItemId
        );

        applyCart(cart);
        return cart;
      });
    },
    [cartId, executeCartAction, applyCart]
  );

 // خالی کردن سبد خرید
const clearCart = useCallback(async () => {
    return executeCartAction(async () => {
        if (!cartId) {
            setCartItems([]);
            return;
        }

        const cart = await cartService.clearCart(cartId);

        applyCart(cart);
        return cart;
    });
}, [cartId, executeCartAction, applyCart]);


// خالی کردن وضعیت محلی سبد خرید پس از ثبت سفارش
const clearLocalCart = useCallback(() => {
    setCartItems([]);
}, []);

  // تعداد کل محصولات
  const totalItems = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
    [cartItems]
  );

  // مبلغ کل سبد خرید
  const totalPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [cartItems]
  );

  // مجموع تخفیف
  const totalDiscount = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum +
          Math.max(0, item.originalPrice - item.price) *
            item.quantity,
        0
      ),
    [cartItems]
  );

  const value = useMemo(
    () => ({
      cartId,
      cartItems,
      loading,
      error,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      clearLocalCart,
      refreshCart,
      totalItems,
      totalPrice,
      totalDiscount,
    }),
    [
      cartId,
      cartItems,
      loading,
      error,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      clearLocalCart,
      refreshCart,
      totalItems,
      totalPrice,
      totalDiscount,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart باید داخل CartProvider استفاده شود.");
  }

  return context;
}
