import { useState, useEffect, createContext, useContext, useCallback } from "react";
import { HiCheckCircle, HiExclamationCircle, HiInformationCircle, HiXCircle, HiX } from "react-icons/hi";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

const icons = {
  success: HiCheckCircle,
  error: HiXCircle,
  warning: HiExclamationCircle,
  info: HiInformationCircle,
};

const colors = {
  success: { accent: "#16a34a", bg: "rgba(22, 163, 74, 0.12)", border: "rgba(22, 163, 74, 0.25)" },
  error: { accent: "#dc2626", bg: "rgba(220, 38, 38, 0.12)", border: "rgba(220, 38, 38, 0.25)" },
  warning: { accent: "#d97706", bg: "rgba(217, 119, 6, 0.12)", border: "rgba(217, 119, 6, 0.25)" },
  info: { accent: "#2563eb", bg: "rgba(37, 99, 235, 0.12)", border: "rgba(37, 99, 235, 0.25)" },
};

function ToastItem({ toast, onDismiss }) {
  const Icon = icons[toast.type] || HiInformationCircle;
  const color = colors[toast.type] || colors.info;

  useEffect(() => {
    if (toast.noAutoDismiss) return;
    const timer = setTimeout(() => onDismiss(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss, toast.noAutoDismiss]);

  return (
    <div
      className="flex items-start gap-3 px-5 py-4 min-w-[340px] max-w-[420px] relative overflow-hidden"
      style={{
        background: "#1a1a1a",
        border: `1px solid ${color.border}`,
        borderRadius: "12px",
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03) inset`,
        animation: "toastSlideIn 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: color.accent }} />
      <div className="flex-shrink-0 mt-0.5" style={{ color: color.accent }}>
        <Icon size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-medium text-white/90">{toast.title}</p>
        {toast.message && <p className="text-[13px] text-white/40 mt-1">{toast.message}</p>}
      </div>
      <button onClick={() => onDismiss(toast.id)} className="flex-shrink-0 p-1 text-white/30 hover:text-white/70 transition-colors">
        <HiX size={16} />
      </button>
      {!toast.noAutoDismiss && (
        <div className="absolute bottom-0 left-5 right-5 h-[2px] bg-white/5 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ background: color.accent, animation: "toastProgress 3s linear forwards" }} />
        </div>
      )}
    </div>
  );
}

function ConfirmModal({ confirmData, onConfirm, onCancel }) {
  if (!confirmData) return null;
  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4" style={{ backdropFilter: "blur(4px)" }}>
      <div className="w-full max-w-md relative" style={{
        background: "#1a1a1a",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "16px",
        boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
        animation: "confirmSlideIn 0.3s cubic-bezier(0.16,1,0.3,1)",
      }}>
        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl" style={{ background: "#d97706" }} />
        <div className="p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(217,119,6,0.15)" }}>
              <HiExclamationCircle size={22} style={{ color: "#d97706" }} />
            </div>
            <h3 className="text-lg font-medium text-white/90">{confirmData.title || "Confirm"}</h3>
          </div>
          <p className="text-[14px] text-white/50 mb-8 pl-[52px]">{confirmData.message}</p>
          <div className="flex justify-end gap-3">
            <button onClick={onCancel} className="px-5 py-2.5 text-[13px] font-medium rounded-lg border border-white/10 text-white/60 hover:bg-white/5 hover:text-white/80 transition-all">
              {confirmData.cancelText || "Cancel"}
            </button>
            <button onClick={onConfirm} className="px-5 py-2.5 text-[13px] font-medium rounded-lg text-white transition-all" style={{ background: confirmData.danger ? "#dc2626" : "#d97706" }}>
              {confirmData.confirmText || "Confirm"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmData, setConfirmData] = useState(null);
  const [confirmResolve, setConfirmResolve] = useState(null);

  const addToast = useCallback((type, title, message = "") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, title, message }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback((title, message, options = {}) => {
    return new Promise((resolve) => {
      setConfirmData({ title, message, ...options });
      setConfirmResolve(() => resolve);
    });
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmResolve) confirmResolve(true);
    setConfirmData(null);
    setConfirmResolve(null);
  }, [confirmResolve]);

  const handleCancel = useCallback(() => {
    if (confirmResolve) confirmResolve(false);
    setConfirmData(null);
    setConfirmResolve(null);
  }, [confirmResolve]);

  const toast = {
    success: (title, message) => addToast("success", title, message),
    error: (title, message) => addToast("error", title, message),
    warning: (title, message) => addToast("warning", title, message),
    info: (title, message) => addToast("info", title, message),
    confirm,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
        ))}
      </div>

      <ConfirmModal confirmData={confirmData} onConfirm={handleConfirm} onCancel={handleCancel} />

      <style>{`
        @keyframes toastSlideIn {
          0% { transform: translateX(calc(100% + 24px)); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes toastProgress {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes confirmSlideIn {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </ToastContext.Provider>
  );
}
