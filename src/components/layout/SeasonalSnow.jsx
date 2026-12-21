import { lazy, Suspense, useEffect, useState } from "react";

const SnowCanvas = lazy(() => import("./SnowCanvas"));

export default function SeasonalSnow({ still = false }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let started = false;
    let timer;
    const events = ["scroll", "wheel", "touchstart"];
    const go = () => {
      if (started) return;
      started = true;
      events.forEach((name) => window.removeEventListener(name, go));
      window.clearTimeout(timer);
      setReady(true);
    };
    const afterLoad = () => { timer = window.setTimeout(go, 3000); };
    events.forEach((name) => window.addEventListener(name, go, { passive: true, once: true }));
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    return () => {
      events.forEach((name) => window.removeEventListener(name, go));
      window.removeEventListener("load", afterLoad);
      window.clearTimeout(timer);
    };
  }, []);

  return ready ? <Suspense fallback={null}><SnowCanvas still={still} /></Suspense> : null;
}
