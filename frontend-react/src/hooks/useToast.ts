
import { useEffect, useRef, useState } from "react";

type ToastType = "success" | "error" | "info";

type ToastData = {
  message: string;
  type: ToastType;
};

export default function useToast() {
  const [toast, setToast] = useState<ToastData | null>(null);
  const timerRef = useRef<number | null>(null);

  const hideToast = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setToast(null);
  };

  const showToast = (
    message: string,
    type: ToastType = "success"
  ) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    setToast({ message, type });

    timerRef.current = window.setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { toast, showToast, hideToast };
}
