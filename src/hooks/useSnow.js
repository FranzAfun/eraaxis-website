import { useEffect, useState } from "react";

const PREFERENCE_KEY = "eraaxis-snow-off";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function useSnow() {
  const [off, setOff] = useState(() => {
    try { return localStorage.getItem(PREFERENCE_KEY) === "1"; }
    catch { return false; }
  });
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(MOTION_QUERY).matches);

  useEffect(() => {
    const motion = window.matchMedia(MOTION_QUERY);
    const change = (event) => setReducedMotion(event.matches);
    motion.addEventListener("change", change);
    return () => motion.removeEventListener("change", change);
  }, []);

  function toggleSnow() {
    const next = !off;
    setOff(next);
    try {
      if (next) localStorage.setItem(PREFERENCE_KEY, "1");
      else localStorage.removeItem(PREFERENCE_KEY);
    } catch { /* The current page still respects the preference. */ }
  }

  return { snowOff: off, reducedMotion, toggleSnow };
}
