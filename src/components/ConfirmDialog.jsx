import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}) {
  const confirmClass =
    tone === "danger"
      ? "from-rose-500 to-pink-600 hover:shadow-[0_0_35px_rgba(244,63,94,0.35)]"
      : "from-purple-500 to-pink-500 hover:shadow-[0_0_35px_rgba(168,85,247,0.35)]";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed left-1/2 top-1/2 z-[100] w-[92%] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[30px] border border-white/10 bg-[#0d0d14]/95 p-6 text-white shadow-[0_0_80px_rgba(236,72,153,0.16)] backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={onCancel}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gray-300 transition hover:bg-white/10"
              aria-label="Cancel"
            >
              <X size={18} />
            </button>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-300/20 bg-rose-500/15 text-rose-200">
              <AlertTriangle size={26} />
            </div>

            <h2 className="mt-5 text-2xl font-black">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-gray-300">{message}</p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="h-12 rounded-2xl border border-white/10 bg-white/5 font-bold text-white transition hover:bg-white/10"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`h-12 rounded-2xl bg-gradient-to-r font-bold text-white transition ${confirmClass}`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
