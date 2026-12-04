import { ClipboardList } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    FolderTree,
    Package,
    Tags,
    Layers,
    Images,
    Store
} from "lucide-react";

const menuItems = [
    {
        title: "داشبورد",
        path: "/admin",
        icon: LayoutDashboard,
        end: true
    },
    {
        title: "دسته‌بندی‌ها",
        path: "/admin/categories",
        icon: FolderTree
    },
    {
        title: "کالاها",
        path: "/admin/products",
        icon: Package
    },
    {
        title: "ویژگی‌ها",
        path: "/admin/attributes",
        icon: Tags
    },
    {
        title: "سفارش‌ها",
        path: "/admin/orders",
        icon: ClipboardList,
        end: false
    }
    // {
    //     title: "واریانت‌ها",
    //     path: "/admin/variants",
    //     icon: Layers
    // },
    // {
    //     title: "تصاویر",
    //     path: "/admin/images",
    //     icon: Images
    // }
];

function AdminSidebar({ isOpen, onNavigate }) {
    return (
        <>
            {isOpen && (
                <button
                    className="admin-sidebar-backdrop"
                    onClick={onNavigate}
                    aria-label="بستن منو"
                />
            )}

            <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
                <div className="admin-sidebar-brand">
                    <div className="admin-brand-icon">
                        <Store size={25} />
                    </div>

                    <div>
                        <strong>OnlineShop</strong>
                        <span>پنل مدیریت</span>
                    </div>
                </div>

                <div className="admin-menu-title">
                    منوی اصلی
                </div>

                <nav className="admin-navigation">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) =>
                                    `admin-nav-link ${isActive ? "active" : ""}`
                                }
                                onClick={onNavigate}
                            >
                                <Icon size={19} />
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-footer">
                    <span>نسخه مدیریت فروشگاه</span>
                    <strong>OnlineShop Admin</strong>
                </div>
            </aside>
        </>
    );
}

export default AdminSidebar;