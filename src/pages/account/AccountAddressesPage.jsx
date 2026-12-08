
import { useCallback, useEffect, useState } from "react";
import {
    MapPin,
    Plus,
    Pencil,
    Trash2,
    Star,
    RefreshCw,
    X,
    Save,
} from "lucide-react";

import { customerAddressService } from "../../services/api/customerAddressService";

import "./AccountAddressesPage.css";

const emptyForm = {
    title: "",
    recipientName: "",
    mobile: "",
    province: "",
    city: "",
    address: "",
    postalCode: "",
    isDefault: false,
};

function AccountAddressesPage() {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const loadAddresses = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await customerAddressService.getAddresses();

            setAddresses(Array.isArray(result) ? result : result.items ?? []);
        } catch (err) {
           // console.error("Failed to load addresses:", err);
            setError(
                err.response?.data?.message ||
                "دریافت آدرس‌ها با خطا مواجه شد."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAddresses();
    }, [loadAddresses]);

    const openCreateModal = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    const openEditModal = (address) => {
        setEditingId(address.id);

        setForm({
            title: address.title ?? "",
            recipientName: address.recipientName ?? "",
            mobile: address.mobile ?? "",
            province: address.province ?? "",
            city: address.city ?? "",
            address: address.address ?? "",
            postalCode: address.postalCode ?? "",
            isDefault: address.isDefault ?? false,
        });

        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingId(null);
        setForm({ ...emptyForm });
    };

    const handleChange = (event) => {
        const { name, value, checked, type } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const validateForm = () => {
        if (!form.title.trim()) return "عنوان آدرس را وارد کنید.";
        if (!form.recipientName.trim()) return "نام گیرنده را وارد کنید.";

        if (!/^09\d{9}$/.test(form.mobile)) {
            return "شماره موبایل باید ۱۱ رقم و با 09 شروع شود.";
        }

        if (!form.province.trim()) return "استان را وارد کنید.";
        if (!form.city.trim()) return "شهر را وارد کنید.";
        if (!form.address.trim()) return "نشانی را وارد کنید.";

        if (!/^\d{10}$/.test(form.postalCode)) {
            return "کد پستی باید دقیقاً ۱۰ رقم باشد.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                title: form.title.trim(),
                recipientName: form.recipientName.trim(),
                mobile: form.mobile.trim(),
                province: form.province.trim(),
                city: form.city.trim(),
                address: form.address.trim(),
                postalCode: form.postalCode.trim(),
                isDefault: form.isDefault,
            };

            if (editingId) {
                await customerAddressService.updateAddress(
                    editingId,
                    payload
                );
            } else {
                await customerAddressService.createAddress(payload);
            }

            setModalOpen(false);
            setEditingId(null);
            setForm({ ...emptyForm });
            setSuccess(
                editingId
                    ? "آدرس با موفقیت ویرایش شد."
                    : "آدرس جدید با موفقیت ثبت شد."
            );

            await loadAddresses();
        } catch (err) {
            //console.error("Failed to save address:", err);
            setError(
                err.response?.data?.message ||
                "ذخیره آدرس با خطا مواجه شد."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (address) => {
        const confirmed = window.confirm(
            `آیا از حذف آدرس «${address.title}» مطمئن هستید؟`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await customerAddressService.deleteAddress(address.id);

            setSuccess("آدرس با موفقیت حذف شد.");
            await loadAddresses();
        } catch (err) {
            console.error("Failed to delete address:", err);
            setError(
                err.response?.data?.message ||
                "حذف آدرس با خطا مواجه شد."
            );
        }
    };

    const handleSetDefault = async (addressId) => {
        try {
            setError("");
            setSuccess("");

            await customerAddressService.setDefaultAddress(addressId);

            setSuccess("آدرس پیش‌فرض با موفقیت تغییر کرد.");
            await loadAddresses();
        } catch (err) {
           // console.error("Failed to set default address:", err);
            setError(
                err.response?.data?.message ||
                "تغییر آدرس پیش‌فرض با خطا مواجه شد."
            );
        }
    };

    return (
        <section className="account-addresses-page">
            <div className="account-addresses-header">
                <div>
                    <h1>آدرس‌های من</h1>
                    <p>
                        آدرس‌های محل تحویل سفارش‌های خود را مدیریت کنید.
                    </p>
                </div>

                <button
                    type="button"
                    className="account-address-add-button"
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    افزودن آدرس
                </button>
            </div>

            {error && !modalOpen && (
                <div className="account-address-message error">
                    {error}
                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="account-address-message success">
                    {success}
                    <button
                        type="button"
                        onClick={() => setSuccess("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {loading ? (
                <div className="account-address-empty">
                    در حال دریافت آدرس‌ها...
                </div>
            ) : addresses.length === 0 ? (
                <div className="account-address-empty">
                    <MapPin size={38} />
                    <strong>هنوز آدرسی ثبت نکرده‌اید.</strong>
                    <span>
                        برای ثبت آدرس جدید، روی دکمه افزودن آدرس کلیک کنید.
                    </span>
                </div>
            ) : (
                <div className="account-address-list">
                    {addresses.map((address) => (
                        <article
                            className="account-address-card"
                            key={address.id}
                        >
                            <div className="account-address-card-header">
                                <div className="account-address-title">
                                    <MapPin size={19} />
                                    <strong>{address.title}</strong>

                                    {address.isDefault && (
                                        <span className="account-address-default-badge">
                                            آدرس پیش‌فرض
                                        </span>
                                    )}
                                </div>

                                <div className="account-address-actions">
                                    {!address.isDefault && (
                                        <button
                                            type="button"
                                            title="تعیین به عنوان پیش‌فرض"
                                            onClick={() =>
                                                handleSetDefault(address.id)
                                            }
                                        >
                                            <Star size={16} />
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        title="ویرایش"
                                        onClick={() =>
                                            openEditModal(address)
                                        }
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        className="delete"
                                        title="حذف"
                                        onClick={() =>
                                            handleDelete(address)
                                        }
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="account-address-card-body">
                                <div>
                                    <span>گیرنده:</span>
                                    <strong>{address.recipientName}</strong>
                                </div>

                                <div>
                                    <span>موبایل:</span>
                                    <strong>{address.mobile}</strong>
                                </div>

                                <div>
                                    <span>استان و شهر:</span>
                                    <strong>
                                        {address.province}، {address.city}
                                    </strong>
                                </div>

                                <div className="full-width">
                                    <span>نشانی:</span>
                                    <strong>{address.address}</strong>
                                </div>

                                <div>
                                    <span>کد پستی:</span>
                                    <strong>{address.postalCode}</strong>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div
                    className="account-address-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="account-address-modal">
                        <div className="account-address-modal-header">
                            <h2>
                                {editingId ? "ویرایش آدرس" : "افزودن آدرس جدید"}
                            </h2>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {error && (
                                <div className="account-address-message error">
                                    {error}
                                </div>
                            )}

                            <div className="account-address-form-grid">
                                <label>
                                    عنوان آدرس
                                    <input
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="مثلاً خانه یا محل کار"
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label>
                                    نام گیرنده
                                    <input
                                        name="recipientName"
                                        value={form.recipientName}
                                        onChange={handleChange}
                                        maxLength={150}
                                        required
                                    />
                                </label>

                                <label>
                                    شماره موبایل
                                    <input
                                        name="mobile"
                                        value={form.mobile}
                                        onChange={handleChange}
                                        inputMode="numeric"
                                        maxLength={11}
                                        placeholder="09123456789"
                                        required
                                    />
                                </label>

                                <label>
                                    استان
                                    <input
                                        name="province"
                                        value={form.province}
                                        onChange={handleChange}
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label>
                                    شهر
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label>
                                    کد پستی
                                    <input
                                        name="postalCode"
                                        value={form.postalCode}
                                        onChange={handleChange}
                                        inputMode="numeric"
                                        maxLength={10}
                                        required
                                    />
                                </label>

                                <label className="full-width">
                                    نشانی کامل
                                    <textarea
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        rows={3}
                                        maxLength={1000}
                                        required
                                    />
                                </label>
                            </div>

                            <label className="account-address-default-checkbox">
                                <input
                                    type="checkbox"
                                    name="isDefault"
                                    checked={form.isDefault}
                                    onChange={handleChange}
                                />
                                این آدرس به عنوان آدرس پیش‌فرض ثبت شود.
                            </label>

                            <div className="account-address-modal-actions">
                                <button
                                    type="button"
                                    className="secondary"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    انصراف
                                </button>

                                <button
                                    type="submit"
                                    className="primary"
                                    disabled={saving}
                                >
                                    <Save size={16} />
                                    {saving ? "در حال ذخیره..." : "ذخیره آدرس"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

export default AccountAddressesPage;
