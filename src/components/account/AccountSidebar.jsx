
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Package,
    MapPin,
    LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function AccountSidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        {
            title: "پیشخوان",
            path: "/account",
            icon: LayoutDashboard,
            end: true,
        },
        {
            title: "سفارش‌های من",
            path: "/account/orders",
            icon: Package,
        },
        {
            title: "آدرس‌های من",
            path: "/account/addresses",
            icon: MapPin,
        },
    ];

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <aside className="account-sidebar">
            <div className="account-sidebar-user">
                <div className="account-sidebar-avatar">
                    {(user?.fullName || user?.userName || "ک")
                        .charAt(0)}
                </div>

                <div className="account-sidebar-user-info">
                    <strong>
                        {user?.fullName || user?.userName || "کاربر"}
                    </strong>
                    <span>حساب کاربری</span>
                </div>
            </div>

            <nav className="account-sidebar-nav">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `account-sidebar-link ${
                                    isActive ? "active" : ""
                                }`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.title}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <button
                type="button"
                className="account-sidebar-logout"
                onClick={handleLogout}
            >
                <LogOut size={18} />
                <span>خروج از حساب</span>
            </button>
        </aside>
    );
}

export default AccountSidebar;
