import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../../lib/supabaseClient.js";
import { OwnerPinModal } from "./OwnerPinModal.jsx";
import {
  clearUnlockSession,
  formatOwnerRpcError,
  getSessionPin,
  persistUnlockSession,
} from "../lib/ownerPinStorage.js";
import { useOwnerUnlock } from "../hooks/useOwnerUnlock.js";

/** When DB is empty or unavailable — same demo set as legacy strip. */
const FALLBACK_NAMES = [
  "Rahul",
  "Priya",
  "Akshay",
  "Kavita",
  "Sanjay",
  "Neha",
  "Vikram",
  "Ananya",
  "Rohan",
  "Shruti",
];

const ROTATE_MS = 3000;
const POLL_MS = 25_000;
const MAX_JOINERS = 25;

export function JoinedTicker() {
  const { unlocked } = useOwnerUnlock();
  const [rows, setRows] = useState([]);
  /** DB reachable (migration applied); when false, show demo names only. */
  const [dbConnected, setDbConnected] = useState(false);
  const [cur, setCur] = useState(0);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const realtimeChannelId = useRef(
    `rj-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`
  ).current;

  const loadJoiners = useCallback(async () => {
    const { data, error } = await supabase
      .from("recent_joiners")
      .select("id,display_name,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      console.warn("[recent_joiners]", error.message ?? error);
      setDbConnected(false);
      setRows([]);
      return;
    }
    setDbConnected(true);
    setRows(data ?? []);
  }, []);

  useEffect(() => {
    void loadJoiners();
  }, [loadJoiners]);

  useEffect(() => {
    if (!dbConnected) return undefined;

    const channel = supabase
      .channel(`recent_joiners:${realtimeChannelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "recent_joiners" },
        () => {
          void loadJoiners();
        }
      )
      .subscribe();

    const poll = setInterval(() => {
      void loadJoiners();
    }, POLL_MS);

    return () => {
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [dbConnected, loadJoiners, realtimeChannelId]);

  const usingFallback = !dbConnected || rows.length === 0;
  const displayNames = usingFallback ? FALLBACK_NAMES : rows.map((r) => r.display_name);
  const displayListLen = displayNames.length;

  useEffect(() => {
    if (displayListLen <= 1) {
      setCur(0);
      return undefined;
    }
    const i = setInterval(
      () => setCur((p) => (p + 1) % displayListLen),
      ROTATE_MS
    );
    return () => clearInterval(i);
  }, [displayListLen]);

  useEffect(() => {
    if (cur >= displayListLen) setCur(0);
  }, [cur, displayListLen]);

  const handleStripClick = () => {
    setPinError("");
    setActionError("");
    if (unlocked && getSessionPin()) {
      setBulkText("");
      setManageOpen(true);
      return;
    }
    setPinModalOpen(true);
  };

  const handlePinUnlock = async (pin) => {
    if (!pin?.trim()) {
      setPinError("Enter your PIN.");
      return;
    }
    setPinBusy(true);
    setPinError("");
    try {
      const { error } = await supabase.rpc("verify_owner_pin", {
        p_pin: pin.trim(),
      });
      if (error) throw error;
      persistUnlockSession(pin);
      setPinModalOpen(false);
      setBulkText("");
      setManageOpen(true);
    } catch (e) {
      setPinError(formatOwnerRpcError(e, "Could not verify PIN."));
    } finally {
      setPinBusy(false);
    }
  };

  const addNamesFromBulk = async () => {
    const pin = getSessionPin();
    if (!pin) {
      setManageOpen(false);
      setPinModalOpen(true);
      return;
    }
    const lines = bulkText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.length) {
      setActionError("Enter at least one name (one per line).");
      return;
    }
    if (lines.length > MAX_JOINERS) {
      setActionError(`Add at most ${MAX_JOINERS} names at once.`);
      return;
    }
    setActionBusy(true);
    setActionError("");
    try {
      for (const name of lines) {
        const { error } = await supabase.rpc("add_recent_joiner", {
          p_pin: pin,
          p_display_name: name,
        });
        if (error) throw error;
      }
      setBulkText("");
      await loadJoiners();
    } catch (e) {
      const msg = formatOwnerRpcError(e, "Could not add names.");
      setActionError(msg);
      if (
        e?.message?.includes("Invalid PIN") ||
        e?.message === "Invalid PIN" ||
        String(msg).includes("Invalid PIN")
      ) {
        clearUnlockSession();
        setManageOpen(false);
        setPinModalOpen(true);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const removeOne = async (id) => {
    const pin = getSessionPin();
    if (!pin) {
      setManageOpen(false);
      setPinModalOpen(true);
      return;
    }
    setActionBusy(true);
    setActionError("");
    try {
      const { error } = await supabase.rpc("remove_recent_joiner", {
        p_pin: pin,
        p_id: id,
      });
      if (error) throw error;
      await loadJoiners();
    } catch (e) {
      const msg = formatOwnerRpcError(e, "Could not remove.");
      setActionError(msg);
      if (
        e?.message?.includes("Invalid PIN") ||
        e?.message === "Invalid PIN" ||
        String(msg).includes("Invalid PIN")
      ) {
        clearUnlockSession();
        setManageOpen(false);
        setPinModalOpen(true);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const clearAll = async () => {
    const pin = getSessionPin();
    if (!pin) {
      setManageOpen(false);
      setPinModalOpen(true);
      return;
    }
    if (!window.confirm("Remove all names from the joiner strip?")) return;
    setActionBusy(true);
    setActionError("");
    try {
      const { error } = await supabase.rpc("clear_recent_joiners", {
        p_pin: pin,
      });
      if (error) throw error;
      await loadJoiners();
    } catch (e) {
      const msg = formatOwnerRpcError(e, "Could not clear.");
      setActionError(msg);
      if (
        e?.message?.includes("Invalid PIN") ||
        e?.message === "Invalid PIN" ||
        String(msg).includes("Invalid PIN")
      ) {
        clearUnlockSession();
        setManageOpen(false);
        setPinModalOpen(true);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const shownName = displayNames[cur] ?? displayNames[0] ?? "Member";

  return (
    <>
      <div className="py-2.5 bg-zinc-950 border-y border-zinc-900">
        <button
          type="button"
          onClick={handleStripClick}
          className="w-full flex items-center justify-center gap-4 px-4 min-h-[40px] text-left hover:bg-zinc-900/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded-none"
          aria-label="Recent joiners. Tap to manage with owner PIN."
        >
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shrink-0" />
          <AnimatePresence mode="wait">
            <motion.span
              key={`${shownName}-${cur}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-xs font-bold text-zinc-400 uppercase tracking-widest"
            >
              <span className="text-white">{shownName}</span> just joined APEX
              Fitness!
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <OwnerPinModal
        open={pinModalOpen}
        onClose={() => !pinBusy && setPinModalOpen(false)}
        onUnlock={handlePinUnlock}
        busy={pinBusy}
        error={pinError}
        onDismissError={() => setPinError("")}
        title="Owner PIN"
        description="Enter PIN to manage recent joiners (same as Live Occupancy)."
      />

      <AnimatePresence>
        {manageOpen && (
          <motion.div
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm px-4"
            onClick={() => !actionBusy && setManageOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="joiners-manage-title"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/60"
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                id="joiners-manage-title"
                className="font-black uppercase text-white text-xl mb-1"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                Recent joiners
              </h2>
              <p className="text-zinc-500 text-[11px] uppercase tracking-widest mb-4 leading-relaxed">
                Newest first · up to {MAX_JOINERS} names · same PIN as occupancy
              </p>

              <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">
                Add names (one per line)
              </label>
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                disabled={actionBusy}
                rows={4}
                placeholder={"Alex\nJordan"}
                className="w-full rounded-2xl border border-zinc-700 bg-black/60 px-4 py-3 text-white text-sm placeholder:text-zinc-600 outline-none transition-colors focus:border-red-600 focus:ring-2 focus:ring-red-600/30 disabled:opacity-60 mb-3"
              />
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => void addNamesFromBulk()}
                  disabled={actionBusy}
                  className="min-h-[44px] px-5 rounded-2xl bg-red-600 text-white text-xs font-black uppercase tracking-widest hover:bg-red-500 disabled:opacity-50"
                >
                  {actionBusy ? "…" : "Add to strip"}
                </button>
                <button
                  type="button"
                  onClick={() => void clearAll()}
                  disabled={actionBusy || !rows.length}
                  className="min-h-[44px] px-5 rounded-2xl border border-zinc-700 text-zinc-300 text-xs font-black uppercase tracking-widest hover:bg-zinc-900 disabled:opacity-40"
                >
                  Clear all
                </button>
              </div>

              {actionError ? (
                <p
                  className="text-[11px] text-red-400 font-semibold mb-3"
                  role="alert"
                >
                  {actionError}
                </p>
              ) : null}

              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">
                Current list
              </p>
              <ul className="space-y-2 border-t border-zinc-800 pt-3">
                {rows.length === 0 ? (
                  <li className="text-zinc-600 text-sm">No names yet — add above.</li>
                ) : (
                  rows.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-2 text-sm text-zinc-300"
                    >
                      <span className="truncate">{r.display_name}</span>
                      <button
                        type="button"
                        onClick={() => void removeOne(r.id)}
                        disabled={actionBusy}
                        className="shrink-0 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </li>
                  ))
                )}
              </ul>

              <button
                type="button"
                onClick={() => !actionBusy && setManageOpen(false)}
                disabled={actionBusy}
                className="mt-6 w-full min-h-[44px] rounded-2xl border border-zinc-700 text-zinc-300 text-xs font-black uppercase tracking-widest hover:bg-zinc-900 disabled:opacity-50"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
