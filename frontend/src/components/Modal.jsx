import { useEffect } from "react";
import { CloseIcon } from "./Icons";

export function Modal({
    isOpen,
    title,
    subtitle,
    onClose,
    maxWidth = "max-w-lg",
    children,
}) {
    useEffect(() => {
        if (!isOpen) return undefined;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs print:hidden"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl ${maxWidth} print:max-h-none print:border-0 print:shadow-none`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 print:hidden">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="mt-0.5 text-xs text-slate-500">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <CloseIcon className="h-4 w-4" />
                    </button>
                </div>

                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}

export function ConfirmDialog({
    isOpen,
    title,
    message,
    confirmLabel = "Hapus",
    isProcessing = false,
    errorMessage = "",
    onCancel,
    onConfirm,
}) {
    return (
        <Modal
            isOpen={isOpen}
            title={title}
            onClose={isProcessing ? () => {} : onCancel}
            maxWidth="max-w-md"
        >
            <p className="text-sm leading-relaxed text-slate-600">{message}</p>

            {errorMessage && (
                <div
                    role="alert"
                    className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                >
                    {errorMessage}
                </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isProcessing}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Batal
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isProcessing}
                    className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-400"
                >
                    {isProcessing ? "Memproses..." : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}

