import {
    Package,
    FolderTree,
    Layers,
    Images,
    ArrowUpLeft
} from "lucide-react";

import { Link } from "react-router-dom";

const dashboardCards = [
    {
        title: "دسته‌بندی‌ها",
        description: "مدیریت دسته‌بندی‌های فروشگاه",
        icon: FolderTree,
        path: "/admin/categories"
    },
    {
        title: "کالاها",
        description: "ثبت و مدیریت کالاها",
        icon: Package,
        path: "/admin/products"
    },
    {
        title: "ویژگی‌ها و مشخصات",
        description: "مدیریت ویژگی‌ها و گزینه‌ها",
        icon: Layers,
        path: "/admin/attributes"
    },
    {
        title: "تصاویر",
        description: "مدیریت تصاویر کالاها",
        icon: Images,
        path: "/admin/images"
    }
];

function DashboardPage() {
    return (
        <div className="admin-dashboard">

            <div className="admin-welcome">
                <div>
                    <span>خوش آمدید</span>
                    <h2>به پنل مدیریت فروشگاه خوش آمدید</h2>
                    <p>
                        از این قسمت می‌توانید اطلاعات و کاتالوگ
                        فروشگاه را مدیریت کنید.
                    </p>
                </div>
            </div>

            <div className="admin-section-heading">
                <h2>مدیریت فروشگاه</h2>
                <span>دسترسی سریع به بخش‌ها</span>
            </div>

            <div className="admin-dashboard-grid">

                {dashboardCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <Link
                            to={card.path}
                            className="admin-dashboard-card"
                            key={card.path}
                        >
                            <div className="admin-card-icon">
                                <Icon size={25} />
                            </div>

                            <h3>{card.title}</h3>

                            <p>{card.description}</p>

                            <span className="admin-card-link">
                                ورود به بخش
                                <ArrowUpLeft size={17} />
                            </span>
                        </Link>
                    );
                })}

            </div>

        </div>
    );
}

export default DashboardPage;