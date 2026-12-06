
import { Link } from "react-router-dom";
import {
    Package,
    MapPin,
    ChevronLeft,
} from "lucide-react";

function AccountDashboard() {
    return (
        <div className="account-dashboard">
            <div className="account-dashboard-header">
                <h1>حساب کاربری من</h1>
                <p>
                    از این بخش می‌توانی سفارش‌ها و آدرس‌های خودت را مدیریت کنی.
                </p>
            </div>

            <div className="account-dashboard-cards">
                <Link
                    to="/account/orders"
                    className="account-dashboard-card"
                >
                    <div className="account-dashboard-card-icon orders">
                        <Package size={24} />
                    </div>

                    <div className="account-dashboard-card-info">
                        <strong>سفارش‌های من</strong>
                        <span>مشاهده سوابق و وضعیت سفارش‌ها</span>
                    </div>

                    <ChevronLeft size={20} />
                </Link>

                <Link
                    to="/account/addresses"
                    className="account-dashboard-card"
                >
                    <div className="account-dashboard-card-icon addresses">
                        <MapPin size={24} />
                    </div>

                    <div className="account-dashboard-card-info">
                        <strong>آدرس‌های من</strong>
                        <span>مدیریت آدرس‌های محل تحویل سفارش</span>
                    </div>

                    <ChevronLeft size={20} />
                </Link>
            </div>
        </div>
    );
}

export default AccountDashboard;
