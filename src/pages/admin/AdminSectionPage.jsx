function AdminSectionPage({ title, description }) {
    return (
        <div className="admin-section-page">

            <div className="admin-page-title">
                <h2>{title}</h2>
                <p>{description}</p>
            </div>

            <div className="admin-placeholder">
                <p>
                    این بخش در مراحل بعدی پیاده‌سازی خواهد شد.
                </p>
            </div>

        </div>
    );
}

export default AdminSectionPage;