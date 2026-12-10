
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

function ConfirmDialog({
    confirmation,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!confirmation) return;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onCancel();
            }

            if (event.key === "Enter") {
                onConfirm();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [confirmation, onConfirm, onCancel]);

    if (!confirmation) return null;

    return (
        <div
            className="app-confirm-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onCancel();
                }
            }}
        >
            <div
                className="app-confirm-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="app-confirm-title"
                aria-describedby="app-confirm-message"
            >
                <div className={`app-confirm-icon ${confirmation.danger ? "danger" : ""}`}>
                    <AlertTriangle size={25} />
                </div>

                <h3 id="app-confirm-title">
                    {confirmation.title}
                </h3>

                <p id="app-confirm-message">
                    {confirmation.message}
                </p>

                <div className="app-confirm-actions">
                    <button
                        type="button"
                        className="app-confirm-cancel"
                        onClick={onCancel}
                    >
                        {confirmation.cancelText}
                    </button>

                    <button
                        type="button"
                        className={`app-confirm-submit ${confirmation.danger ? "danger" : ""}`}
                        onClick={onConfirm}
                    >
                        {confirmation.confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;
