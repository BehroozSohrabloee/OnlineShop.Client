
import { Menu, Bell, UserCircle, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pageTitles = {
    "/admin": "داشبورد",
    "/admin/categories": "مدیریت دسته‌بندی‌ها",
    "/admin/products": "مدیریت کالاها",
    "/admin/attributes": "مدیریت ویژگی‌ها",
    "/admin/variants": "مدیریت واریانت‌ها",
    "/admin/images": "مدیریت تصاویر"
};

function AdminHeader({ onMenuClick }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const pageTitle = pageTitles[location.pathname] || "پنل مدیریت";

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="admin-header">
            <div className="admin-header-right">
                <button
                    className="admin-menu-toggle"
                    onClick={onMenuClick}
                    aria-label="باز کردن منو"
                >
                    <Menu size={23} />
                </button>

                <div>
                    <h1>{pageTitle}</h1>
                    <span>مدیریت فروشگاه آنلاین</span>
                </div>
            </div>

            <div className="admin-header-left">
                <button
                    className="admin-header-icon"
                    aria-label="اعلان‌ها"
                >
                    <Bell size={20} />
                </button>

                <div className="admin-user">
                    <UserCircle size={27} />
                    <div>
                        <strong>
                            {user?.fullName || user?.userName || "مدیر فروشگاه"}
                        </strong>
                        <span>مدیر سیستم</span>
                    </div>
                </div>

                <button
                    className="admin-logout-button"
                    onClick={handleLogout}
                    title="خروج از حساب کاربری"
                    aria-label="خروج از حساب کاربری"
                >
                    <LogOut size={19} />
                    <span>خروج</span>
                </button>
            </div>
        </header>
    );
}

export default AdminHeader;
