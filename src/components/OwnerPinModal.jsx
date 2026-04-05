import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function OwnerPinModal({
  open,
  onClose,
  onUnlock,
  busy,
  error,
  onDismissError,
  title = "Owner PIN",
  description,
}) {
  const labelId = useId();
  const inputRef = useRef(null);
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (!open) {
      setPin("");
      return;
    }
    const t = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(t);
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    void onUnlock(pin.trim());
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm px-4"
          onClick={() => !busy && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id={labelId}
              className="font-black uppercase text-white text-xl mb-1"
              style={{ fontFamily: "'Oswald', sans-serif" }}
            >
              {title}
            </h2>
            {description && (
              <p className="text-zinc-500 text-[11px] uppercase tracking-widest mb-5 leading-relaxed">
                {description}
              </p>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-pin-input"
                  className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2"
                >
                  PIN
                </label>
                <input
                  id="owner-pin-input"
                  ref={inputRef}
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  value={pin}
                  onChange={(e) => {
                    onDismissError?.();
                    setPin(e.target.value);
                  }}
                  disabled={busy}
                  className="w-full rounded-2xl border border-zinc-700 bg-black/60 px-4 py-3 text-white text-sm tracking-widest placeholder:text-zinc-600 outline-none transition-colors focus:border-red-600 focus:ring-2 focus:ring-red-600/30 disabled:opacity-60"
                  placeholder="••••"
                />
              </div>
              {error ? (
                <p className="text-[11px] text-red-400 font-semibold" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className="flex-1 min-h-[44px] rounded-2xl border border-zinc-700 text-zinc-300 text-xs font-black uppercase tracking-widest hover:bg-zinc-900 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 min-h-[44px] rounded-2xl bg-red-600 text-white text-xs font-black uppercase tracking-widest hover:bg-red-500 disabled:opacity-50"
                >
                  {busy ? "…" : "Unlock"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
