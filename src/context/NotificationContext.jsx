
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
} from "react";

import ToastContainer from "../components/notifications/ToastContainer";
import ConfirmDialog from "../components/notifications/ConfirmDialog";
import "../components/notifications//notifications.css";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [confirmation, setConfirmation] = useState(null);

    const toastIdRef = useRef(0);
    const confirmationResolverRef = useRef(null);

    const removeToast = useCallback((id) => {
        setToasts((current) =>
            current.filter((toast) => toast.id !== id)
        );
    }, []);

    const showToast = useCallback((type, message, options = {}) => {
        if (!message) return;

        const id = ++toastIdRef.current;

        const toast = {
            id,
            type,
            message,
            duration: options.duration ?? (
                type === "error" ? 6000 : 4000
            ),
        };

        setToasts((current) => [...current, toast]);

        return id;
    }, []);

    const notify = useMemo(() => ({
        success: (message, options) =>
            showToast("success", message, options),

        error: (message, options) =>
            showToast("error", message, options),

        warning: (message, options) =>
            showToast("warning", message, options),

        info: (message, options) =>
            showToast("info", message, options),
    }), [showToast]);

    const confirm = useCallback((options = {}) => {
        // اگر پنجره تأیید قبلی هنوز باز است، آن را لغو می‌کنیم.
        if (confirmationResolverRef.current) {
            confirmationResolverRef.current(false);
        }

        return new Promise((resolve) => {
            confirmationResolverRef.current = resolve;

            setConfirmation({
                title: options.title || "تأیید عملیات",
                message: options.message || "آیا از انجام این عملیات اطمینان دارید؟",
                confirmText: options.confirmText || "تأیید",
                cancelText: options.cancelText || "انصراف",
                danger: options.danger ?? false,
            });
        });
    }, []);

    const closeConfirmation = useCallback((result) => {
        const resolver = confirmationResolverRef.current;

        confirmationResolverRef.current = null;
        setConfirmation(null);

        resolver?.(result);
    }, []);

    const value = useMemo(() => ({
        notify,
        confirm,
    }), [notify, confirm]);

    return (
        <NotificationContext.Provider value={value}>
            {children}

            <ToastContainer
                toasts={toasts}
                onClose={removeToast}
            />

            <ConfirmDialog
                confirmation={confirmation}
                onConfirm={() => closeConfirmation(true)}
                onCancel={() => closeConfirmation(false)}
            />
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotification must be used inside NotificationProvider"
        );
    }

    return context;
}
