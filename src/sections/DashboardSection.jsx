import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { supabase } from "../../lib/supabaseClient.js";
import { Reveal } from "../components/Reveal.jsx";
import { SectionLabel } from "../components/SectionLabel.jsx";
import { OwnerPinModal } from "../components/OwnerPinModal.jsx";
import {
  formatOwnerRpcError,
  getSessionPin,
  persistUnlockSession,
} from "../lib/ownerPinStorage.js";
import { useOwnerUnlock } from "../hooks/useOwnerUnlock.js";

const POLL_MS = 25_000;

/** Default rows when Supabase is unavailable or `member_challenges` is not migrated yet. */
const FALLBACK_CHALLENGES = [
  { id: "local-1", sort_order: 1, name: "30-Day Squat Challenge", participants: 124, winner: "Akshay R.", progress: 100, ended: true },
  { id: "local-2", sort_order: 2, name: "Cardio King — Oct", participants: 89, winner: "In Progress", progress: 68, ended: false },
  { id: "local-3", sort_order: 3, name: "Yoga Flow 14 Days", participants: 57, winner: "Kavita D.", progress: 100, ended: true },
  { id: "local-4", sort_order: 4, name: "HIIT Blitz — Nov", participants: 43, winner: "In Progress", progress: 30, ended: false },
];

/** Trophy SVG — only used next to declared challenge winners */
function WinnerTrophyIcon({ className = "w-8 h-8 text-amber-400 flex-shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M6 4h12v2a4 4 0 01-4 4h-4a4 4 0 01-4-4V4z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2"/>
      <path d="M8 4V3a1 1 0 011-1h6a1 1 0 011 1v1" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M9 14h6v3a3 3 0 01-3 3v0a3 3 0 01-3-3v-3z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.12"/>
      <path d="M4 6H2v1a3 3 0 003 3h1M20 6h2v1a3 3 0 01-3 3h-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function isDeclaredWinner(c) {
  return c.ended && c.winner !== "In Progress";
}

export function DashboardSection() {
  const { unlocked } = useOwnerUnlock();
  const [challenges, setChallenges] = useState(() => FALLBACK_CHALLENGES);
  /** When true, data came from Supabase and owner edit / realtime are enabled. */
  const [dbConnected, setDbConnected] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const realtimeChannelId = useRef(
    `ch-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`
  ).current;
  /** Challenge the owner chose to edit; after PIN we open the editor for it. */
  const pendingEditRef = useRef(null);

  const loadChallenges = useCallback(async () => {
    const { data, error } = await supabase
      .from("member_challenges")
      .select("id,sort_order,name,participants,winner,progress,ended")
      .order("sort_order", { ascending: true });
    if (error) {
      console.warn("[member_challenges]", error.message ?? error);
      setDbConnected(false);
      setChallenges(FALLBACK_CHALLENGES);
      return;
    }
    setDbConnected(true);
    setChallenges(data?.length ? data : FALLBACK_CHALLENGES);
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  useEffect(() => {
    if (!dbConnected) return undefined;

    const channel = supabase
      .channel(`member_challenges:${realtimeChannelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "member_challenges" },
        () => {
          void loadChallenges();
        }
      )
      .subscribe();

    const poll = setInterval(() => {
      void loadChallenges();
    }, POLL_MS);

    return () => {
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [dbConnected, loadChallenges, realtimeChannelId]);

  const applyEditForChallenge = (c) => {
    setEditId(c.id);
    setDraft({
      name: c.name,
      participants: c.participants,
      winner: c.winner,
      progress: c.progress,
      ended: c.ended,
    });
    setSaveError("");
  };

  const openEdit = (c) => {
    if (!dbConnected) return;
    if (!unlocked) {
      pendingEditRef.current = c;
      setPinError("");
      setPinModalOpen(true);
      return;
    }
    pendingEditRef.current = null;
    applyEditForChallenge(c);
  };

  const handlePinUnlock = async (pin) => {
    if (!pin) {
      setPinError("Enter your PIN.");
      return;
    }
    setPinBusy(true);
    setPinError("");
    try {
      const { error } = await supabase.rpc("verify_owner_pin", { p_pin: pin });
      if (error) throw error;
      persistUnlockSession(pin);
      setPinModalOpen(false);
      const pending = pendingEditRef.current;
      pendingEditRef.current = null;
      if (pending) applyEditForChallenge(pending);
    } catch (e) {
      setPinError(formatOwnerRpcError(e, "Could not verify PIN."));
    } finally {
      setPinBusy(false);
    }
  };

  const closePinModal = () => {
    if (pinBusy) return;
    setPinModalOpen(false);
    pendingEditRef.current = null;
  };

  const cancelEdit = () => {
    setEditId(null);
    setDraft(null);
    setSaveError("");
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
      const { error } = await supabase.rpc("update_member_challenge", {
        p_pin: pin,
        p_id: editId,
        p_name: draft.name.trim(),
        p_participants: Number(draft.participants),
        p_winner: draft.winner.trim(),
        p_progress: Number(draft.progress),
        p_ended: Boolean(draft.ended),
      });
      if (error) throw error;
      await loadChallenges();
      cancelEdit();
    } catch (e) {
      setSaveError(formatOwnerRpcError(e, "Could not save challenge."));
    } finally {
      setSaveBusy(false);
    }
  };

  return (
    <section className="py-24 md:py-32 bg-black">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Members Area</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              YOUR <span className="text-red-600">DASHBOARD</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}><p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">Conquer challenges. Claim your glory.</p></Reveal>
        </div>

        <Reveal delay={0.2}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h3 className="text-2xl font-black uppercase text-white" style={{fontFamily:"'Oswald', sans-serif"}}>Active Challenges</h3>
            {unlocked && dbConnected && (
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Owner edit</span>
            )}
          </div>

          {!dbConnected && (
            <p className="text-[10px] text-zinc-600 mb-4 text-center uppercase tracking-widest">
              Showing default challenges — apply Supabase migrations for live data and owner edit.
            </p>
          )}

          <div className="space-y-3">
            {challenges.map((c, i) => {
              const champion = isDeclaredWinner(c);
              const editing = editId === c.id && draft;
              return (
              <motion.div
                key={c.id}
                initial={{opacity:0,y:20}}
                whileInView={{opacity:1,y:0}}
                viewport={{once:true}}
                transition={{delay:i*0.08}}
                onClick={() => {
                  if (!dbConnected || editing) return;
                  openEdit(c);
                }}
                onKeyDown={(e) => {
                  if (!dbConnected || editing) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openEdit(c);
                  }
                }}
                role={dbConnected && !editing ? "button" : undefined}
                tabIndex={dbConnected && !editing ? 0 : undefined}
                aria-label={dbConnected && !editing ? "Owner: edit this challenge" : undefined}
                className={`rounded-xl p-4 transition-colors bg-zinc-950 border border-zinc-800 ${
                  champion
                    ? "border-l-2 border-l-amber-800/50 pl-[0.875rem] hover:border-zinc-700"
                    : "hover:border-red-600/40"
                } ${dbConnected && !editing ? "cursor-pointer" : ""}`}
              >
                <div className="relative flex flex-wrap items-start justify-between gap-2 mb-2">
                  <h4 className="font-black uppercase text-sm text-white min-w-0 flex-1 leading-snug">{c.name}</h4>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-zinc-500 whitespace-nowrap">{c.participants} members</span>
                    {dbConnected && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(c);
                      }}
                      className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 border border-red-600/40 rounded-lg px-2 py-1"
                    >
                      {unlocked ? "Edit" : "Unlock & edit"}
                    </button>
                    )}
                  </div>
                </div>

                {editing ? (
                  <div className="mb-3 space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500">Name</label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">Members joined</label>
                        <input
                          type="number"
                          min={0}
                          value={draft.participants}
                          onChange={(e) => setDraft((d) => ({ ...d, participants: e.target.value }))}
                          className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">Progress %</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={draft.progress}
                          onChange={(e) => setDraft((d) => ({ ...d, progress: e.target.value }))}
                          className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-1">Winner / status</label>
                      <input
                        value={draft.winner}
                        onChange={(e) => setDraft((d) => ({ ...d, winner: e.target.value }))}
                        placeholder="Name or In Progress"
                        className="w-full rounded-xl border border-zinc-700 bg-black/50 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-zinc-500"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.ended}
                        onChange={(e) => setDraft((d) => ({ ...d, ended: e.target.checked }))}
                        className="rounded border-zinc-600"
                      />
                      <span className="font-bold uppercase tracking-widest text-[10px]">Ended</span>
                    </label>
                    {saveError && (
                      <p className="text-[10px] text-red-400 font-semibold" role="alert">{saveError}</p>
                    )}
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        disabled={saveBusy}
                        className="min-h-[40px] px-4 rounded-xl border border-zinc-700 text-zinc-300 text-xs font-black uppercase tracking-wider hover:bg-zinc-900"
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
                ) : (
                  <>
                {champion ? (
                  <div className="relative mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-zinc-800/90 bg-zinc-900/50 px-3 py-2.5">
                    <WinnerTrophyIcon className="w-7 h-7 text-zinc-500 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-0.5">Winner</p>
                      <p className="text-lg sm:text-xl font-bold uppercase tracking-tight text-zinc-200" style={{fontFamily:"'Oswald', sans-serif"}}>
                        {c.winner}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 flex justify-end">
                    <span className="text-xs font-black px-3 py-1 rounded-full bg-red-600/15 text-red-300 border border-red-500/40">
                      {c.winner}
                    </span>
                  </div>
                )}

                <div className="h-1.5 bg-zinc-900 rounded-full mb-1.5 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${c.ended ? "bg-yellow-500" : "bg-red-600"}`}
                    initial={{width:0}}
                    whileInView={{width:`${c.progress}%`}}
                    viewport={{once:true}}
                    transition={{delay:0.3+i*0.1,duration:0.8}}/>
                </div>
                <div className="flex justify-between text-[10px] text-zinc-600 uppercase tracking-widest">
                  <span>{c.ended ? "Completed" : "In Progress"}</span>
                  <span>{c.progress}%</span>
                </div>
                  </>
                )}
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
        description="Enter the same PIN as live occupancy to edit challenges (unlocks this browser for 5 hours)."
      />
    </section>
  );
}
