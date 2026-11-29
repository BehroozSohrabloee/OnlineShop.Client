import { Menu, Bell, UserCircle } from "lucide-react";
import { useLocation } from "react-router-dom";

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

    const pageTitle =
        pageTitles[location.pathname] || "پنل مدیریت";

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
                        <strong>مدیر فروشگاه</strong>
                        <span>مدیر سیستم</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default AdminHeader;