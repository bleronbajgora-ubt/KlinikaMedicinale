import { createContext, useContext, useState, useCallback } from "react";
import { Button } from "./Button";

const ToastContext = createContext();

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info") => {
      const id = Date.now();
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[1000] flex max-w-sm flex-col space-y-2">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export { ToastProvider };
export default ToastProvider;

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}

function Toast({ toast, onDismiss }) {
  const styles = {
    success: "border-emerald-500/40 bg-emerald-950/90 text-emerald-50",
    error: "border-red-500/40 bg-red-950/90 text-red-50",
    warning: "border-amber-500/40 bg-amber-950/90 text-amber-50",
    info: "border-sky-500/40 bg-slate-900/95 text-slate-100",
  };
  const box = styles[toast.type] || styles.info;

  return (
    <div
      className={`relative max-w-sm rounded-xl border px-4 py-3 shadow-xl backdrop-blur-sm transition-all duration-200 ${box}`}
    >
      <p className="pr-8 text-sm leading-relaxed">{toast.message}</p>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDismiss}
        className="absolute right-2 top-2 h-7 w-7 border-0 p-0 text-current opacity-70 hover:bg-white/10 hover:opacity-100"
        aria-label="Dismiss"
      >
        ×
      </Button>
      <div className="absolute bottom-0 left-0 h-0.5 w-full overflow-hidden rounded-b-xl bg-white/10">
        <div className="h-full w-full origin-left animate-[toast-progress_4s_linear_forwards] bg-white/40" />
      </div>
    </div>
  );
}
