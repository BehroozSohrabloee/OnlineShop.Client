
import { Outlet } from "react-router-dom";

import AccountSidebar from "../../components/account/AccountSidebar";

import "./AccountPage.css";

function AccountPage() {
    return (
        <section className="account-page">
            <div className="container">
                <div className="account-layout">
                    <AccountSidebar />

                    <main className="account-content">
                        <Outlet />
                    </main>
                </div>
            </div>
        </section>
    );
}

export default AccountPage;
