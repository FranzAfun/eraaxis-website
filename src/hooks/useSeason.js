import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useBootstrap } from "./useBootstrap";
import { resolveSeason } from "../../netlify/shared/season.js";

export function useSeason() {
  const { settings } = useBootstrap();
  const { search } = useLocation();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer;
    const schedule = (date) => {
      // Accra has no daylight saving time: local midnight is UTC midnight.
      const midnight = new Date(date);
      midnight.setUTCHours(24, 0, 0, 0);
      timer = window.setTimeout(refresh, midnight - date);
    };
    function refresh() {
      window.clearTimeout(timer);
      const date = new Date();
      setNow(date);
      schedule(date);
    }
    function onVisibilityChange() {
      if (!document.hidden) refresh();
    }
    schedule(new Date());
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return resolveSeason({
    setting: settings?.seasonalTheme,
    now,
    override: new URLSearchParams(search).get("season"),
  });
}
