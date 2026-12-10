
import {
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    Info,
    X,
} from "lucide-react";

import { useEffect } from "react";

const toastConfig = {
    success: {
        icon: CheckCircle2,
        title: "موفقیت",
    },
    error: {
        icon: AlertCircle,
        title: "خطا",
    },
    warning: {
        icon: AlertTriangle,
        title: "هشدار",
    },
    info: {
        icon: Info,
        title: "اطلاع‌رسانی",
    },
};

function Toast({ toast, onClose }) {
    const config = toastConfig[toast.type] || toastConfig.info;
    const Icon = config.icon;

    useEffect(() => {
        if (toast.duration <= 0) return;

        const timer = setTimeout(() => {
            onClose(toast.id);
        }, toast.duration);

        return () => clearTimeout(timer);
    }, [toast.id, toast.duration, onClose]);

    return (
        <div
            className={`app-toast app-toast-${toast.type}`}
            role={toast.type === "error" ? "alert" : "status"}
            aria-live={toast.type === "error" ? "assertive" : "polite"}
        >
            <div className="app-toast-icon">
                <Icon size={22} />
            </div>

            <div className="app-toast-content">
                <strong>{config.title}</strong>
                <p>{toast.message}</p>
            </div>

            <button
                type="button"
                className="app-toast-close"
                onClick={() => onClose(toast.id)}
                aria-label="بستن اعلان"
            >
                <X size={18} />
            </button>
        </div>
    );
}

export default Toast;
