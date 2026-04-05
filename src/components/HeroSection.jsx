import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { supabase } from "../../lib/supabaseClient.js";
import {
  getSessionPin,
  hasSessionPin,
  isUnlocked,
  persistUnlockSession,
} from "../lib/ownerPinStorage.js";
import { OwnerPinModal } from "./OwnerPinModal.jsx";
import { isGymOpen } from "../lib/gymOpenStatus.js";

const POLL_MS = 25_000;
const OPEN_STATUS_TICK_MS = 60_000;

export function HeroSection() {
  const [count, setCount] = useState(null);
  const [capacity, setCapacity] = useState(40);
  const [modalOpen, setModalOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [busy, setBusy] = useState(false);
  const realtimeChannelId = useRef(
    `occ-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`
  ).current;

  const [gymOpen, setGymOpen] = useState(() => isGymOpen());

  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 600], [0, 120]);
  const fgY = useTransform(scrollY, [0, 400], [0, -40]);
  const cardScale = useTransform(scrollY, [0, 300], [1, 0.96]);

  const loadOccupancy = useCallback(async () => {
    const { data, error } = await supabase
      .from("live_occupancy")
      .select("current_count, capacity")
      .eq("id", 1)
      .single();
    if (error) {
      console.error(error);
      return;
    }
    if (data) {
      setCount(data.current_count);
      setCapacity(data.capacity ?? 40);
    }
  }, []);

  useEffect(() => {
    void loadOccupancy();
  }, [loadOccupancy]);

  useEffect(() => {
    const tick = () => setGymOpen(isGymOpen());
    tick();
    const id = setInterval(tick, OPEN_STATUS_TICK_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel(`live_occupancy:${realtimeChannelId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "live_occupancy" },
        (payload) => {
          const next = payload.new;
          if (next?.current_count != null) setCount(next.current_count);
          if (next?.capacity != null) setCapacity(next.capacity);
        }
      )
      .subscribe();

    const poll = setInterval(() => {
      void loadOccupancy();
    }, POLL_MS);

    return () => {
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [loadOccupancy, realtimeChannelId]);

  const applyCount = useCallback(
    async (nextCount, pin) => {
      setBusy(true);
      setPinError("");
      try {
        const { error } = await supabase.rpc("set_live_occupancy", {
          p_pin: pin,
          p_count: nextCount,
        });
        if (error) throw error;
        setCount(nextCount);
      } catch (e) {
        const msg =
          e?.message?.includes("Invalid PIN") || e?.message === "Invalid PIN"
            ? "Wrong PIN."
            : e?.message || "Could not update occupancy.";
        setPinError(msg);
        throw e;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const handleOccupancyCardClick = () => {
    if (busy) return;
    if (isUnlocked() && hasSessionPin()) {
      setEditorOpen((o) => !o);
      return;
    }
    setPinError("");
    setModalOpen(true);
  };

  const handlePinUnlock = async (pin) => {
    if (!pin) {
      setPinError("Enter your PIN.");
      return;
    }
    if (count == null) {
      setPinError("Loading occupancy… try again.");
      return;
    }
    try {
      await applyCount(count, pin);
      persistUnlockSession(pin);
      setModalOpen(false);
      setPinError("");
      setEditorOpen(true);
    } catch {
      /* pinError set in applyCount */
    }
  };

  const handleDelta = async (delta) => {
    if (count == null || busy) return;
    const pin = getSessionPin();
    if (!pin) {
      setPinError("");
      setModalOpen(true);
      return;
    }
    const next = Math.max(0, Math.min(capacity, count + delta));
    if (next === count) return;
    try {
      await applyCount(next, pin);
    } catch {
      /* surfaced via pinError — also show toast-like on editor */
    }
  };

  const displayCount = gymOpen ? count ?? "—" : 0;
  const pct =
    gymOpen && count != null && capacity > 0 ? (count / capacity) * 100 : 0;

  const words = ["PERFORMANCE", "DEFINED"];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden perspective-1000">
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0 scale-110 will-change-transform"
      >
        <img
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop"
          className="w-full h-full object-cover opacity-55"
          alt="APEX Gym"
          loading="lazy"
        />
      </motion.div>

      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-black via-black/60 to-black/10" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black via-transparent to-black/30" />
      <div className="absolute bottom-0 left-1/4 w-96 h-64 bg-red-600/15 rounded-full blur-[120px] z-[1]" />

      <motion.div
        style={{ y: fgY }}
        className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 pt-24 pb-8 md:pb-16 w-full will-change-transform"
      >
        <div className="max-w-4xl pr-[10.25rem] min-[400px]:pr-[11rem] sm:pr-[12.5rem] md:pr-56 lg:pr-60">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex items-center gap-3 mb-8"
          >
            <span
              className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              APEX Fitness Wardha
            </span>
          </motion.div>

          <div
            style={{ fontFamily: "'Oswald', sans-serif" }}
            className="overflow-visible min-w-0"
          >
            {words.map((word, wi) => (
              <div key={wi} className="overflow-visible">
                <motion.h1
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    delay: 0.5 + wi * 0.15,
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`font-black uppercase leading-[0.88] tracking-tighter
                    ${wi === 0 ? "text-white whitespace-nowrap" : "text-red-600 break-words"}
                  `}
                  style={{
                    display: "block",
                    fontSize:
                      wi === 0
                        ? "clamp(2.5rem, calc(4.1vw + 1.35rem), 7.35rem)"
                        : "clamp(3.5rem, 11vw, 9rem)",
                  }}
                >
                  {word}
                </motion.h1>
              </div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="text-zinc-400 text-sm md:text-base max-w-sm mt-6 leading-relaxed font-semibold"
          >
            Wardha&apos;s most elite training facility, where champions are forged and limits become legends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="flex flex-wrap gap-3 sm:gap-4 mt-8"
          >
            <motion.a
              href="#contact"
              whileHover={{
                scale: 1.04,
                y: -2,
                boxShadow: "0 16px 32px rgba(220,38,38,0.35)",
              }}
              whileTap={{ scale: 0.96, y: 0 }}
              className="inline-flex items-center justify-center min-h-[44px] bg-red-600 hover:bg-red-500 text-white px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-black uppercase text-xs sm:text-sm tracking-widest glow-red transition-all"
            >
              Start Free Trial
            </motion.a>
            <motion.a
              href="#services"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96, y: 0 }}
              className="inline-flex items-center justify-center min-h-[44px] border border-zinc-700 hover:border-red-600 text-white px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-black uppercase text-xs sm:text-sm tracking-widest transition-all"
            >
              Explore Facility
            </motion.a>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
        style={{ scale: cardScale }}
        className="absolute right-3 min-[400px]:right-4 sm:right-6 md:right-8 lg:right-10 top-24 sm:top-28 md:top-32 z-20 w-[9.75rem] min-[400px]:w-44 sm:w-52 flex flex-col gap-2.5 sm:gap-3 will-change-transform pointer-events-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          className="bg-black/65 backdrop-blur-md border border-zinc-800 rounded-2xl sm:rounded-3xl px-3 py-2.5 sm:px-3.5 sm:py-3 shadow-lg"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-zinc-500 leading-tight">
              Gym
            </span>
            <span
              className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${gymOpen ? "bg-green-500" : "bg-zinc-600"}`}
              aria-hidden
            />
          </div>
          <p
            className={`text-xl sm:text-2xl font-black leading-none tracking-tight ${gymOpen ? "text-green-400" : "text-zinc-500"}`}
            style={{ fontFamily: "'Oswald', sans-serif" }}
          >
            {gymOpen ? "Open" : "Closed"}
          </p>
        </motion.div>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="bg-black/65 backdrop-blur-md border border-zinc-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-lg"
        >
          <button
            type="button"
            onClick={handleOccupancyCardClick}
            disabled={busy}
            aria-expanded={editorOpen}
            aria-haspopup={!isUnlocked() || !hasSessionPin() ? "dialog" : undefined}
            className="w-full text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black/80 disabled:opacity-60"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3 gap-1">
              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-zinc-500 leading-tight">
                Live Occupancy
              </span>
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse shrink-0" />
            </div>
            <div className="flex items-end gap-1.5 sm:gap-2 flex-wrap">
              <span
                className="text-3xl sm:text-4xl font-black leading-none"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                {displayCount}
              </span>
              <span className="text-zinc-500 text-[11px] sm:text-xs font-bold mb-0.5">
                / {capacity}
              </span>
            </div>
            <p className="text-[9px] sm:text-[10px] text-zinc-600 font-bold uppercase tracking-wide mt-0.5">
              members
            </p>
            <div className="mt-2 sm:mt-2.5 h-1.5 sm:h-2 bg-zinc-900 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-red-600 rounded-full"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </button>

          {editorOpen && isUnlocked() && hasSessionPin() && (
            <div className="mt-3 flex items-center justify-center gap-2 border-t border-zinc-800 pt-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleDelta(-1);
                }}
                disabled={busy || count === null || count <= 0}
                aria-label="Decrease occupancy"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xl font-black hover:bg-red-600/80 hover:border-red-500 disabled:opacity-40 disabled:pointer-events-none"
              >
                −
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleDelta(1);
                }}
                disabled={busy || count === null || count >= capacity}
                aria-label="Increase occupancy"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xl font-black hover:bg-red-600/80 hover:border-red-500 disabled:opacity-40 disabled:pointer-events-none"
              >
                +
              </button>
            </div>
          )}
          {pinError && editorOpen && (
            <p className="mt-2 text-[10px] text-red-400 font-semibold text-center" role="alert">
              {pinError}
            </p>
          )}
        </motion.div>

        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="grid grid-cols-3 gap-1 sm:gap-2 will-change-transform"
        >
          {[
            ["500+", "Members"],
            ["8+", "Trainers"],
            ["18°", "Temp"],
          ].map(([n, l]) => (
            <div
              key={l}
              className="bg-black/60 backdrop-blur-md border border-zinc-800 rounded-xl sm:rounded-2xl p-2 sm:p-2.5 text-center"
            >
              <div
                className="text-base sm:text-lg font-black text-red-600 leading-none"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                {n}
              </div>
              <div className="text-[7px] sm:text-[8px] text-zinc-500 font-bold uppercase tracking-wide mt-1 leading-tight">
                {l}
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <OwnerPinModal
        open={modalOpen}
        onClose={() => !busy && setModalOpen(false)}
        onUnlock={handlePinUnlock}
        busy={busy}
        error={pinError}
        onDismissError={() => setPinError("")}
        description="Enter PIN"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-px h-8 bg-gradient-to-b from-zinc-600 to-transparent"
        />
      </motion.div>
    </section>
  );
}
