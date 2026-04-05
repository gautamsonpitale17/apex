const STORAGE_KEY = "apex_owner_unlock_v1";
/** Match copy in Hero / Dashboard (5 hours). */
const TTL_MS = 5 * 60 * 60 * 1000;

function readSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.expiresAt || Date.now() > data.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (data.pin == null || String(data.pin).trim() === "") {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function persistUnlockSession(pin) {
  const expiresAt = Date.now() + TTL_MS;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ pin: String(pin).trim(), expiresAt })
  );
  window.dispatchEvent(new Event("apex-owner-unlock"));
}

export function clearUnlockSession() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("apex-owner-unlock"));
}

export function getSessionPin() {
  const s = readSession();
  return s?.pin != null ? String(s.pin) : null;
}

export function isUnlocked() {
  return readSession() != null;
}

export function hasSessionPin() {
  return Boolean(getSessionPin());
}

export function formatOwnerRpcError(err, fallback = "Something went wrong.") {
  if (err == null) return fallback;
  const msg =
    err.message ??
    err.error_description ??
    err.details ??
    (typeof err === "string" ? err : null);
  if (msg && String(msg).trim()) return String(msg);
  return fallback;
}
