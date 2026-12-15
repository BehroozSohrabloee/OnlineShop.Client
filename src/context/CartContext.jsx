
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    useRef
} from "react";

import { cartService } from "../services/api/cartService";
import { resolveImageUrl } from "../utils/imageUrl";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "online-shop-cart-id";

const ADMIN_ROLES = [
    "SuperAdmin",
    "ProductManager",
    "OrderManager",
];

// بررسی نقش‌های مدیریتی
function hasAdminRole(user) {
    const roles = Array.isArray(user?.roles)
        ? user.roles
        : [];

    return roles.some((role) =>
        ADMIN_ROLES.some(
            (adminRole) =>
                String(role).toLowerCase() === adminRole.toLowerCase()
        )
    );
}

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
        isAvailable: Boolean(item.isAvailable),
    }));
}

export function CartProvider({ children }) {
    const { user, isAuthenticated } = useAuth();
    const mergeRequestsRef = useRef(new Map());

    // تشخیص کاربران مدیریتی
    const isAdmin = isAuthenticated && hasAdminRole(user);

    // برای هر کاربر یک کلید مستقل و برای مهمان یک کلید جدا داریم.
    const ownerKey = isAuthenticated
        ? `user:${user?.id ?? "unknown"}`
        : "guest";

    const storageKey = `${CART_STORAGE_KEY}:${ownerKey}`;

    const [cartState, setCartState] = useState({
        ownerKey: null,
        cartId: null,
        cartItems: [],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // فقط اطلاعات متعلق به کاربر فعلی در اختیار مصرف‌کنندگان Context قرار می‌گیرد.
    // مدیران همیشه سبد خالی دارند.
    const cartId =
        !isAdmin && cartState.ownerKey === ownerKey
            ? cartState.cartId
            : null;

    const cartItems =
        !isAdmin && cartState.ownerKey === ownerKey
            ? cartState.cartItems
            : [];

    // ذخیره شناسه سبد برای مالک فعلی
    const saveCartId = useCallback(
        (id) => {
            localStorage.setItem(storageKey, id);

            setCartState({
                ownerKey,
                cartId: id,
                cartItems: [],
            });
        },
        [storageKey, ownerKey]
    );

    // اعمال اطلاعات سبد در State، فقط برای مالک فعلی
    const applyCart = useCallback(
        (cart) => {
            setCartState((previous) => {
                if (previous.ownerKey !== ownerKey) {
                    return previous;
                }

                return {
                    ...previous,
                    cartItems: mapCartResponse(cart),
                };
            });
        },
        [ownerKey]
    );

    // دریافت اطلاعات سبد از سرور
    const refreshCart = useCallback(
        async (id) => {
            if (isAdmin) {
                throw new Error("سبد خرید برای کاربران مدیریتی فعال نیست.");
            }

            const cart = await cartService.getCart(id);
            applyCart(cart);
            return cart;
        },
        [applyCart, isAdmin]
    );

    const mergeGuestCartOnce = useCallback((guestCartId) => {
        const requests = mergeRequestsRef.current;

        if (!requests.has(guestCartId)) {
            const request = cartService
                .mergeGuestCart(guestCartId)
                .catch((error) => {
                    requests.delete(guestCartId);
                    throw error;
                });

            requests.set(guestCartId, request);
        }

        return requests.get(guestCartId);
    }, []);
   
    // بارگذاری سبد متعلق به کاربر فعلی
    useEffect(() => {
        let cancelled = false;

        async function loadCart() {

            // مدیران نباید هیچ عملیات API مربوط به سبد خرید داشته باشند.
            // سبد مهمان نیز دست‌نخورده باقی می‌ماند.
            if (isAdmin) {
                setCartState({
                    ownerKey,
                    cartId: null,
                    cartItems: [],
                });

                setError(null);
                setLoading(false);

                return;
            }

            async function load() {
                const savedCartId = localStorage.getItem(storageKey);
                const guestStorageKey = `${CART_STORAGE_KEY}:guest`;

                const guestCartId = isAuthenticated
                    ? localStorage.getItem(guestStorageKey)
                    : null;

                setCartState({
                    ownerKey,
                    cartId: savedCartId,
                    cartItems: [],
                });

                setError(null);
                setLoading(true);

                try {
                    let targetCartId = savedCartId;

                    // اگر مشتری وارد شده و سبد مهمان دارد، ابتدا ادغام می‌کنیم.
                    if (guestCartId) {
                        try {
                            const result = await mergeGuestCartOnce(guestCartId);

                            if (cancelled) return;

                            targetCartId = result?.cartId;

                            if (!targetCartId) {
                                throw new Error(
                                    "شناسه سبد ادغام‌شده دریافت نشد."
                                );
                            }

                            localStorage.setItem(
                                storageKey,
                                targetCartId
                            );

                            localStorage.removeItem(guestStorageKey);
                        } catch (mergeError) {
                            if (cancelled) return;

                            // در صورت خطای ادغام، سبد مهمان را حذف نمی‌کنیم.
                            setError(
                                mergeError.message ||
                                "ادغام سبد مهمان انجام نشد."
                            );

                            // اگر شناسه سبد مشتری را نداریم، از سرور دریافت می‌کنیم.
                            if (!targetCartId) {
                                const result = await cartService.createCart();

                                targetCartId =
                                    result?.cartId ?? result?.id;
                            }
                        }
                    }

                    if (!targetCartId) {
                        if (!cancelled) {
                            setCartState({
                                ownerKey,
                                cartId: null,
                                cartItems: [],
                            });
                        }

                        return;
                    }

                    const cart = await cartService.getCart(targetCartId);

                    if (!cancelled) {
                        localStorage.setItem(
                            storageKey,
                            targetCartId
                        );

                        setCartState({
                            ownerKey,
                            cartId: targetCartId,
                            cartItems: mapCartResponse(cart),
                        });
                    }
                } catch (err) {
                    if (!cancelled) {
                        // شناسه سبد مهمان را در اینجا حذف نمی‌کنیم.
                        setCartState({
                            ownerKey,
                            cartId: null,
                            cartItems: [],
                        });

                        setError(
                            err.message || "خطا در دریافت سبد خرید"
                        );
                    }
                } finally {
                    if (!cancelled) {
                        setLoading(false);
                    }
                }
            }

            await load();
        }

        loadCart();

        return () => {
            cancelled = true;
        };
    }, [
        ownerKey,
        storageKey,
        isAuthenticated,
        isAdmin,
        mergeGuestCartOnce,
    ]);

    // ایجاد یا دریافت سبد خرید
    const getOrCreateCart = useCallback(async () => {
        if (isAdmin) {
            throw new Error("سبد خرید برای کاربران مدیریتی فعال نیست.");
        }

        if (isAuthenticated && !user?.id) {
            throw new Error(
                "شناسه کاربر برای دریافت سبد خرید معتبر نیست."
            );
        }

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

        await refreshCart(newCartId);

        return newCartId;
    }, [
        isAdmin,
        isAuthenticated,
        user?.id,
        cartId,
        refreshCart,
        saveCartId,
    ]);

    // اجرای عملیات سبد خرید
    const executeCartAction = useCallback(
        async (action) => {
            if (isAdmin) {
                throw new Error(
                    "سبد خرید برای کاربران مدیریتی فعال نیست."
                );
            }

            return action();
        },
        [isAdmin]
    );

    // افزودن محصول به سبد خرید
    const addToCart = useCallback(
        async (product, variant, quantity = 1) => {
            return executeCartAction(async () => {
                if (!variant?.id) {
                    throw new Error("تنوع محصول معتبر نیست.");
                }

                if (!Number.isInteger(quantity) || quantity <= 0) {
                    throw new Error(
                        "تعداد محصول باید عددی صحیح و بیشتر از صفر باشد."
                    );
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
        [
            executeCartAction,
            getOrCreateCart,
            applyCart,
        ]
    );

    // تغییر تعداد محصول
    const updateQuantity = useCallback(
        async (cartItemId, quantity) => {
            return executeCartAction(async () => {
                if (!cartId) {
                    throw new Error(
                        "سبد خریدی برای به‌روزرسانی وجود ندارد."
                    );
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
        [
            cartId,
            executeCartAction,
            applyCart,
        ]
    );

    // حذف محصول
    const removeFromCart = useCallback(
        async (cartItemId) => {
            return executeCartAction(async () => {
                if (!cartId) {
                    throw new Error(
                        "سبد خریدی برای حذف محصول وجود ندارد."
                    );
                }

                const cart = await cartService.removeItem(
                    cartId,
                    cartItemId
                );

                applyCart(cart);
                return cart;
            });
        },
        [
            cartId,
            executeCartAction,
            applyCart,
        ]
    );

    // خالی کردن سبد در سرور
    const clearCart = useCallback(async () => {
        return executeCartAction(async () => {
            if (!cartId) {
                setCartState((previous) =>
                    previous.ownerKey === ownerKey
                        ? { ...previous, cartItems: [] }
                        : previous
                );

                return;
            }

            const cart = await cartService.clearCart(cartId);

            applyCart(cart);
            return cart;
        });
    }, [
        cartId,
        ownerKey,
        executeCartAction,
        applyCart,
    ]);

    // پاک کردن وضعیت محلی پس از ثبت سفارش موفق
    const clearLocalCart = useCallback(() => {
        setCartState((previous) =>
            previous.ownerKey === ownerKey
                ? { ...previous, cartItems: [] }
                : previous
        );
    }, [ownerKey]);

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
        throw new Error(
            "useCart باید داخل CartProvider استفاده شود."
        );
    }

    return context;
}
