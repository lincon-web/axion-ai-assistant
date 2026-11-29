
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { motion } from "motion/react";

type ToastProps = {
  message: string;
  type?: "success" | "error" | "info";
};

export default function Toast({
  message,
  type = "success",
}: ToastProps) {
  const icons = {
    success: <CheckCircle2 size={17} />,
    error: <AlertCircle size={17} />,
    info: <Info size={17} />,
  };

  const colors = {
    success: "border-emerald-500/20 text-emerald-600",
    error: "border-destructive/20 text-destructive",
    info: "border-primary/20 text-primary",
  };

  return (
    <motion.div
  role="status"
  aria-live="polite"
  initial={{ opacity: 0, y: 15, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  exit={{ opacity: 0, y: 10, scale: 0.95 }}
  transition={{ duration: 0.2 }}
  className={`fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm shadow-lg ${colors[type]}`}
>
  {icons[type]}
  <span className="text-foreground">{message}</span>
</motion.div>
  );
}
