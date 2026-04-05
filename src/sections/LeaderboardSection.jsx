import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { supabase } from "../../lib/supabaseClient.js";
import { Reveal } from "../components/Reveal.jsx";
import { SectionLabel } from "../components/SectionLabel.jsx";
import { OwnerPinModal } from "../components/OwnerPinModal.jsx";
import {
  clearUnlockSession,
  formatOwnerRpcError,
  getSessionPin,
  persistUnlockSession,
} from "../lib/ownerPinStorage.js";
import { useOwnerUnlock } from "../hooks/useOwnerUnlock.js";

const POLL_MS = 25_000;

/** Shown when Supabase is unavailable or `strength_leaderboard` is not migrated yet. */
const FALLBACK_MEN = [
  { id: null, rank: 1, name: "Akshay", stat: "185 kg", lift: "Bench", weightKg: 185 },
  { id: null, rank: 2, name: "Vikram", stat: "180 kg", lift: "Bench", weightKg: 180 },
  { id: null, rank: 3, name: "Rohan", stat: "220 kg", lift: "Deadlift", weightKg: 220 },
  { id: null, rank: 4, name: "Arjun", stat: "140 kg", lift: "Bench", weightKg: 140 },
  { id: null, rank: 5, name: "Sanjay", stat: "200 kg", lift: "Squat", weightKg: 200 },
];

const FALLBACK_WOMEN = [
  { id: null, rank: 1, name: "Reva", stat: "95 kg", lift: "Bench", weightKg: 95 },
  { id: null, rank: 2, name: "Priya", stat: "90 kg", lift: "Bench", weightKg: 90 },
  { id: null, rank: 3, name: "Neha", stat: "110 kg", lift: "Deadlift", weightKg: 110 },
  { id: null, rank: 4, name: "Ananya", stat: "85 kg", lift: "Bench", weightKg: 85 },
  { id: null, rank: 5, name: "Shruti", stat: "100 kg", lift: "Squat", weightKg: 100 },
];

function formatWeightKg(n) {
  const w = Number(n);
  if (!Number.isFinite(w)) return "—";
  const rounded = Math.round(w * 10) / 10;
  const s = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${s} kg`;
}

function mapDbRow(r) {
  return {
    id: r.id,
    rank: r.rank_order,
    name: r.display_name,
    stat: formatWeightKg(r.weight_kg),
    lift: r.lift_type,
    weightKg: Number(r.weight_kg),
  };
}

export function LeaderboardSection() {
  const { unlocked } = useOwnerUnlock();
  const [tab, setTab] = useState("men");
  const [menRows, setMenRows] = useState(FALLBACK_MEN);
  const [womenRows, setWomenRows] = useState(FALLBACK_WOMEN);
  const [dbConnected, setDbConnected] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const realtimeChannelId = useRef(
    `lb-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`
  ).current;

  const loadLeaderboard = useCallback(async () => {
    const { data, error } = await supabase
      .from("strength_leaderboard")
      .select("id,gender,rank_order,display_name,weight_kg,lift_type")
      .order("gender", { ascending: true })
      .order("rank_order", { ascending: true });
    if (error) {
      console.warn("[strength_leaderboard]", error.message ?? error);
      setDbConnected(false);
      setMenRows(FALLBACK_MEN);
      setWomenRows(FALLBACK_WOMEN);
      return;
    }
    if (!data?.length) {
      setDbConnected(false);
      setMenRows(FALLBACK_MEN);
      setWomenRows(FALLBACK_WOMEN);
      return;
    }
    setDbConnected(true);
    const men = data.filter((r) => r.gender === "men").map(mapDbRow);
    const women = data.filter((r) => r.gender === "women").map(mapDbRow);
    setMenRows(men.length ? men : FALLBACK_MEN);
    setWomenRows(women.length ? women : FALLBACK_WOMEN);
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    if (!dbConnected) return undefined;

    const channel = supabase
      .channel(`strength_leaderboard:${realtimeChannelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "strength_leaderboard" },
        () => {
          void loadLeaderboard();
        }
      )
      .subscribe();

    const poll = setInterval(() => {
      void loadLeaderboard();
    }, POLL_MS);

    return () => {
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [dbConnected, loadLeaderboard, realtimeChannelId]);

  const rows = tab === "men" ? menRows : womenRows;

  const applyEditForRow = (r) => {
    setEditId(r.id);
    setDraft({
      name: r.name,
      weightKg: r.weightKg,
      lift: r.lift,
    });
    setSaveError("");
  };

  const cancelEdit = () => {
    setEditId(null);
    setDraft(null);
    setSaveError("");
  };

  const openEdit = (r) => {
    if (!dbConnected || !r.id || saveBusy || !unlocked) return;
    const editing = editId === r.id && draft;
    if (editing) return;
    applyEditForRow(r);
  };

  const handlePinUnlock = async (pin) => {
    if (!pin?.trim()) {
      setPinError("Enter your PIN.");
      return;
    }
    setPinBusy(true);
    setPinError("");
    try {
      const { error } = await supabase.rpc("verify_owner_pin", { p_pin: pin.trim() });
      if (error) throw error;
      persistUnlockSession(pin);
      setPinModalOpen(false);
    } catch (e) {
      setPinError(formatOwnerRpcError(e, "Could not verify PIN."));
    } finally {
      setPinBusy(false);
    }
  };

  const closePinModal = () => {
    if (pinBusy) return;
    setPinModalOpen(false);
  };

  const saveEdit = async () => {
    if (!editId || !draft) return;
    const pin = getSessionPin();
    if (!pin) {
      setPinModalOpen(true);
      return;
    }
    setSaveBusy(true);
    setSaveError("");
    try {
      const w = Number(draft.weightKg);
      if (!Number.isFinite(w) || w <= 0) {
        throw new Error("Enter a valid weight.");
      }
      const { error } = await supabase.rpc("update_strength_leaderboard_entry", {
        p_pin: pin,
        p_id: editId,
        p_display_name: draft.name.trim(),
        p_weight_kg: w,
        p_lift_type: draft.lift.trim(),
      });
      if (error) throw error;
      await loadLeaderboard();
      cancelEdit();
    } catch (e) {
      const msg =
        typeof e?.message === "string" && e.message.includes("Enter a valid weight")
          ? e.message
          : formatOwnerRpcError(e, "Could not save.");
      setSaveError(msg);
      const invalid =
        e?.message?.includes("Invalid PIN") ||
        e?.message === "Invalid PIN" ||
        String(msg).includes("Invalid PIN");
      if (invalid) {
        clearUnlockSession();
        setPinModalOpen(true);
        setPinError("Wrong PIN. Enter PIN again.");
      }
    } finally {
      setSaveBusy(false);
    }
  };

  const handleTabChange = (id) => {
    setTab(id);
    cancelEdit();
  };

  return (
    <section id="leaderboard" className="py-24 md:py-32 bg-zinc-950 border-y border-zinc-900">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal>
            <SectionLabel>Competition</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2
              className="text-5xl font-black uppercase"
              style={{ fontFamily: "'Oswald', sans-serif" }}
            >
              STRENGTH <span className="text-red-600">LEADERBOARD</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">
              Top lifts — updated monthly at APEX
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
            {[
              ["men", "Men"],
              ["women", "Women"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-colors ${
                  tab === id
                    ? "bg-red-600 text-white"
                    : "bg-black border border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {dbConnected && unlocked && (
            <p className="text-center text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-6">
            
            </p>
          )}
          {!dbConnected && (
            <p className="text-center text-[10px] text-zinc-600 mb-6 uppercase tracking-widest">
              Showing default leaderboard — apply Supabase migrations for live data and owner edit.
            </p>
          )}
          {dbConnected && !unlocked && (
            <div className="text-center mb-6 space-y-3">
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest">
                Editing is available to the owner after PIN verification.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPinError("");
                  setPinModalOpen(true);
                }}
                className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 hover:border-zinc-600"
              >
                Enter owner PIN
              </button>
            </div>
          )}

          <div className="space-y-2">
            {rows.map((r, i) => {
              const editing = editId === r.id && draft && r.id;
              return (
                <motion.div
                  key={r.id ?? `${tab}-${r.rank}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => {
                    if (!dbConnected || !unlocked || editing) return;
                    openEdit(r);
                  }}
                  onKeyDown={(e) => {
                    if (!dbConnected || !unlocked || editing) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openEdit(r);
                    }
                  }}
                  role={dbConnected && unlocked && !editing ? "button" : undefined}
                  tabIndex={dbConnected && unlocked && !editing ? 0 : undefined}
                  aria-label={
                    dbConnected && unlocked && !editing
                      ? "Owner: edit this leaderboard row"
                      : undefined
                  }
                  className={`rounded-xl border border-zinc-800 bg-black/60 px-4 py-3.5 transition-colors ${
                    dbConnected && unlocked && !editing
                      ? "cursor-pointer hover:border-red-600/40"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <span
                        className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sm font-black text-red-500 shrink-0"
                        style={{ fontFamily: "'Oswald', sans-serif" }}
                      >
                        {r.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="font-black uppercase text-white text-sm truncate"
                          style={{ fontFamily: "'Oswald', sans-serif" }}
                        >
                          {r.name}
                        </p>
                        <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                          {r.lift}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {dbConnected && unlocked && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(r);
                          }}
                          className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 border border-red-600/40 rounded-lg px-2 py-1"
                        >
                          Edit
                        </button>
                      )}
                      <span
                        className="text-lg font-black text-red-500"
                        style={{ fontFamily: "'Oswald', sans-serif" }}
                      >
                        {r.stat}
                      </span>
                    </div>
                  </div>

                  {editing ? (
                    <div
                      className="mt-3 space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3"
                      onClick={(e) => e.stopPropagation()}
                      role="region"
                      aria-label="Edit leaderboard entry"
                    >
                      <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500">
                        Name
                      </label>
                      <input
                        value={draft.name}
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                        disabled={saveBusy}
                        className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                        style={{ fontFamily: "'Oswald', sans-serif" }}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">
                            Weight (kg)
                          </label>
                          <input
                            type="number"
                            min={0.5}
                            step={0.5}
                            value={draft.weightKg}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, weightKg: e.target.value }))
                            }
                            disabled={saveBusy}
                            className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">
                            Lift
                          </label>
                          <input
                            value={draft.lift}
                            onChange={(e) => setDraft((d) => ({ ...d, lift: e.target.value }))}
                            disabled={saveBusy}
                            className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                            style={{ fontFamily: "'Oswald', sans-serif" }}
                          />
                        </div>
                      </div>
                      {saveError ? (
                        <p className="text-[10px] text-red-400 font-semibold" role="alert">
                          {saveError}
                        </p>
                      ) : null}
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          disabled={saveBusy}
                          className="min-h-[40px] px-4 rounded-xl border border-zinc-700 text-zinc-300 text-xs font-black uppercase tracking-wider hover:bg-zinc-900 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void saveEdit()}
                          disabled={saveBusy}
                          className="min-h-[40px] px-4 rounded-xl bg-red-600 text-white text-xs font-black uppercase tracking-wider hover:bg-red-500 disabled:opacity-50"
                        >
                          {saveBusy ? "…" : "Save"}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              );
            })}
          </div>
        </Reveal>
      </div>

      <OwnerPinModal
        open={pinModalOpen}
        onClose={closePinModal}
        onUnlock={handlePinUnlock}
        busy={pinBusy}
        error={pinError}
        onDismissError={() => setPinError("")}
        title="Owner PIN"
        description="Enter the same PIN as live occupancy to edit the leaderboard (unlocks this browser for 5 hours)."
      />
    </section>
  );
}
