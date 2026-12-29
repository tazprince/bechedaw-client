"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

const ToastContext = createContext(null);

let externalNotify = null;

export function showToast(message, type = "success") {
  if (typeof externalNotify === "function") {
    externalNotify(message, type);
  }
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = "success") => {
    if (!message) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    externalNotify = notify;
    return () => {
      if (externalNotify === notify) externalNotify = null;
    };
  }, [notify]);

  function dismiss(id) {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <ToastContext.Provider value={{ notify, showToast: notify }}>
      {children}

      <div className="pointer-events-none fixed bottom-5 right-5 z-[9999] flex max-w-sm flex-col gap-2">
        {toasts.map((t) => {
          const isError = t.type === "error";
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold shadow-lg ${
                isError
                  ? "border-red-300 bg-red-50 text-red-800"
                  : "border-[#13221c] bg-[#13221c] text-[#fffdf9]"
              }`}
            >
              {isError ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d49b27]" />
              )}
              <span className="flex-1">{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="opacity-70 hover:opacity-100"
                aria-label="Close toast"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { notify: showToast, showToast };
  }
  return ctx;
}