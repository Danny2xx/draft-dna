"use client";
import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CheckCircle2, XCircle, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "warning";
interface Toast { id: number; message: string; type: ToastType; }
interface ToastContextValue { toast: (message: string, type?: ToastType) => void; }

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  let counter = 0;

  const toast = useCallback((message: string, type: ToastType = "success") => {
    const id = ++counter;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  const dismiss = (id: number) => setToasts(t => t.filter(x => x.id !== id));

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(t => (
          <div key={t.id} className={cn(
            "flex items-start gap-3 p-4 rounded-xl shadow-lg border text-sm font-medium animate-fade-in",
            t.type === "success" && "bg-green-50 border-green-200 text-green-800",
            t.type === "error" && "bg-red-50 border-red-200 text-red-800",
            t.type === "warning" && "bg-amber-50 border-amber-200 text-amber-800",
          )}>
            {t.type === "success" && <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-600" />}
            {t.type === "error" && <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />}
            {t.type === "warning" && <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
