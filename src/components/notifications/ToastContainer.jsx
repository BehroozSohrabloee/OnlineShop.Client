
import Toast from "./Toast";

function ToastContainer({ toasts, onClose }) {
    if (!toasts.length) return null;

    return (
        <div className="app-toast-container">
            {toasts.map((toast) => (
                <Toast
                    key={toast.id}
                    toast={toast}
                    onClose={onClose}
                />
            ))}
        </div>
    );
}

export default ToastContainer;
