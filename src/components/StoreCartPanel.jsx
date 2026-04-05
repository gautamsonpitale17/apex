import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { digitsOnly, isValidMobilePhone } from "../lib/phoneValidation.js";
import { buildStoreOrderWhatsAppUrl } from "../lib/storeOrderWhatsApp.js";

export function StoreCartPanel() {
  const {
    cartOpen,
    closeCart,
    lineItems,
    grandTotal,
    totalCount,
    isEmpty,
    setLineQty,
    removeLine,
    clearCart,
  } = useCart();
  const addToast = useToast();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [orderSent, setOrderSent] = useState(false);

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [cartOpen]);

  const phoneDigits = digitsOnly(customerPhone);
  const phoneOk = isValidMobilePhone(customerPhone);
  const phoneError = phoneTouched && customerPhone.trim() && !phoneOk;
  const nameOk = customerName.trim().length >= 2;
  const canPlace = nameOk && phoneOk && !isEmpty;

  const handlePlaceOrder = () => {
    setPhoneTouched(true);
    if (!canPlace) return;

    const orderId = `APEX-${Date.now().toString(36).toUpperCase()}`;
    const orderedAtIso = new Date().toISOString();
    const displayPhone =
      phoneDigits.length === 10 ? `${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}` : customerPhone.trim();

    const url = buildStoreOrderWhatsAppUrl({
      customerName: customerName.trim(),
      customerPhoneDisplay: displayPhone,
      lines: lineItems.map((l) => ({
        name: l.name,
        qty: l.qty,
        unitPrice: l.unitPrice,
        lineTotal: l.lineTotal,
      })),
      grandTotal,
      orderId,
      orderedAtIso,
    });

    setOrderSent(true);
    clearCart();
    setCustomerName("");
    setCustomerPhone("");
    setPhoneTouched(false);

    const w = window.open(url, "_blank", "noopener,noreferrer");
    if (!w) {
      addToast("Opening WhatsApp…", "whatsapp");
      window.location.href = url;
    } else {
      addToast("Opening WhatsApp with your order…", "whatsapp");
    }
  };

  const handleClose = () => {
    closeCart();
    setOrderSent(false);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] bg-black/70 backdrop-blur-sm"
            aria-label="Close cart"
            onClick={handleClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className="fixed top-0 right-0 z-[170] h-full w-full max-w-md bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <h2 id="cart-title" className="text-xl font-black uppercase text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
                Your cart
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="w-10 h-10 rounded-full border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 flex items-center justify-center text-lg leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {orderSent && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 rounded-2xl border border-emerald-600/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200"
                >
                  Order sent. Opening WhatsApp… If it did not open, check pop-up settings.
                </motion.div>
              )}

              {isEmpty ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-2">
                  <div className="w-16 h-16 rounded-full border border-zinc-800 flex items-center justify-center mb-4 text-zinc-600">
                    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M2 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-zinc-400 text-sm mb-6">Your cart is empty. Add supplements and other products from the store.</p>
                  <a
                    href="#store"
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-full font-black uppercase text-xs tracking-widest transition-colors"
                  >
                    Browse store
                  </a>
                </div>
              ) : (
                <ul className="space-y-4">
                  {lineItems.map((item) => (
                    <li key={item.productId} className="flex gap-3 pb-4 border-b border-zinc-800/80">
                      <img src={item.img} alt="" className="w-16 h-16 rounded-xl object-cover bg-zinc-900 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-white text-sm truncate">{item.name}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">₹{item.unitPrice.toLocaleString("en-IN")} each</div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => setLineQty(item.productId, item.qty - 1)}
                            className="w-8 h-8 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 font-bold text-sm"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="text-sm font-bold text-white w-6 text-center">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => setLineQty(item.productId, item.qty + 1)}
                            className="w-8 h-8 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 font-bold text-sm"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLine(item.productId)}
                            className="ml-auto text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-red-500"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-black text-red-500">₹{item.lineTotal.toLocaleString("en-IN")}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!isEmpty && (
              <div className="border-t border-zinc-800 px-5 py-4 space-y-4 bg-black/40">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Total ({totalCount} items)</span>
                  <span className="text-2xl font-black text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2">Full name *</label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-red-600 rounded-2xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2">Mobile number *</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    onBlur={() => setPhoneTouched(true)}
                    placeholder="10-digit mobile"
                    className={`w-full bg-zinc-900 border rounded-2xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 outline-none transition-colors ${
                      phoneError ? "border-red-500" : "border-zinc-800 focus:border-red-600"
                    }`}
                  />
                  {phoneError && <p className="mt-1 text-[10px] text-red-500 font-bold">Enter a valid 10-digit mobile number</p>}
                </div>

                <motion.button
                  type="button"
                  whileHover={canPlace ? { scale: 1.01 } : {}}
                  whileTap={canPlace ? { scale: 0.98 } : {}}
                  onClick={handlePlaceOrder}
                  disabled={!canPlace}
                  className={`w-full py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-colors flex items-center justify-center gap-2 ${
                    canPlace ? "bg-red-600 hover:bg-red-500 text-white glow-red-sm" : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden>
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Place order
                </motion.button>
                <p className="text-[10px] text-center text-zinc-600 font-bold uppercase tracking-wider">Opens WhatsApp with your order details</p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
