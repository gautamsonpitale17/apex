import { useState, useEffect } from "react";
import { isUnlocked, hasSessionPin } from "../lib/ownerPinStorage.js";

function computeUnlocked() {
  return isUnlocked() && hasSessionPin();
}

export function useOwnerUnlock() {
  const [unlocked, setUnlocked] = useState(computeUnlocked);

  useEffect(() => {
    const sync = () => setUnlocked(computeUnlocked());
    sync();
    window.addEventListener("apex-owner-unlock", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("apex-owner-unlock", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { unlocked };
}
