
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
    ShoppingCart,
    UserRound,
    Search,
    Menu,
    X,
    LogOut,
} from "lucide-react";

import "./Header.css";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    const navigate = useNavigate();

    const { totalItems, loading } = useCart();

    const {
        user,
        isAuthenticated,
        logout,
    } = useAuth();

    const displayName =
        user?.fullName?.trim() ||
        user?.userName ||
        "کاربر";

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/", { replace: true });
    };

    return (
        <>
            <header className="site-header">
                <div className="container header-content">
                    <button
                        className="mobile-menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="باز کردن منو"
                    >
                        {menuOpen ? <X /> : <Menu />}
                    </button>

                    <Link to="/" className="logo">
                        Online<span>Shop</span>
                    </Link>

                    <div className="header-search">
                        <Search size={19} />
                        <input
                            type="search"
                            placeholder="جستجوی محصولات..."
                            aria-label="جستجوی محصولات"
                        />
                    </div>

                    <div className="header-actions">
                        {isAuthenticated ? (
                            <div className="header-account">
                                <Link
                                    to="/account"
                                    className="header-icon-link"
                                    title="حساب کاربری"
                                >
                                    <UserRound size={21} />
                                    <span>{displayName}</span>
                                </Link>

                                <button
                                    type="button"
                                    className="header-logout-button"
                                    onClick={handleLogout}
                                    title="خروج از حساب"
                                >
                                    <LogOut size={17} />
                                    <span>خروج</span>
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="header-icon-link"
                                onClick={closeMenu}
                            >
                                <UserRound size={21} />
                                <span>ورود / ثبت‌نام</span>
                            </Link>
                        )}

                        <Link
                            to="/cart"
                            className="cart-link"
                            aria-label="سبد خرید"
                        >
                            <ShoppingCart size={22} />

                            {!loading && totalItems > 0 && (
                                <span className="cart-count">
                                    {totalItems}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>

                <nav
                    className={`main-nav ${
                        menuOpen ? "mobile-open" : ""
                    }`}
                >
                    <div className="container nav-content">
                        <NavLink to="/" onClick={closeMenu}>
                            صفحه اصلی
                        </NavLink>

                        <NavLink to="/products" onClick={closeMenu}>
                            همه محصولات
                        </NavLink>

                        <NavLink to="/categories" onClick={closeMenu}>
                            دسته‌بندی‌ها
                        </NavLink>

                        <NavLink to="/special-offers" onClick={closeMenu}>
                            پیشنهادهای ویژه
                        </NavLink>
                    </div>
                </nav>
            </header>

            {menuOpen && (
                <button
                    className="mobile-menu-backdrop"
                    onClick={closeMenu}
                    aria-label="بستن منو"
                />
            )}
        </>
    );
}

export default Header;
