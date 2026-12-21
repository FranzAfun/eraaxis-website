import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Falling snow, and the small drifts it leaves: along the bottom of the page's
// hero (its first, dark section) and along the top of the footer.
//
// The flakes are one fixed canvas in front of the page. Each drift is a small
// canvas inside the element it rests on, so it scrolls, holds and is covered
// exactly as that element is (the home page's stacked sections included). A
// drift never grows past a few pixels, so it stays inside the hero's bottom
// padding, clear of words and buttons, and it starts again on every page.
//
// `still` (the visitor asks for less motion): nothing falls; the drifts are
// simply there, already settled.

const COLUMN = 3;          // px of drift per height sample
const SPREAD = 3;          // columns either side that a landed flake piles onto
const LAND_CHANCE = 0.55;  // of the flakes crossing an open drift, how many settle on it
const FILL_SECONDS = 80;   // the drift's quiet build, on top of what lands
const GROW_EVERY = 0.25;   // s between steps of that quiet build
const SYNC_MS = 800;       // how often to look for a new hero (pages load late)

const capFor = (viewWidth) => (viewWidth < 768 ? 5 : 7);

function createFlake(width, height, fromTop = false) {
  const radius = 1 + Math.random() * 1.4;
  return {
    x: Math.random() * width,
    y: fromTop ? -radius : Math.random() * height,
    radius,
    speed: 10 + Math.random() * 14,
    drift: (Math.random() - 0.5) * 9,
    opacity: 0.35 + Math.random() * 0.35,
  };
}

function findHero() {
  const first = document.querySelector("main section");
  return first?.classList.contains("dark-surface") ? first : null;
}

function findFooter() {
  return document.querySelector("[data-snow-ground]");
}

function sizeGround(ground, colours, still) {
  const width = ground.el.clientWidth;
  const cap = capFor(window.innerWidth);
  const box = cap + 2;
  const cols = Math.ceil(width / COLUMN) + 1;
  const [a, b, c] = ground.seed;
  const profile = new Float32Array(cols);
  const heights = new Float32Array(cols);
  const old = ground.heights;
  for (let i = 0; i < cols; i += 1) {
    const x = i * COLUMN;
    // Rolling, uneven ground: the most a drift reaches at each point.
    const shape = 0.55 + 0.2 * Math.sin(x / 150 + a) + 0.15 * Math.sin(x / 47 + b) + 0.1 * Math.sin(x / 15 + c);
    profile[i] = cap * Math.min(1, Math.max(0.3, shape));
    const kept = old.length ? old[Math.min(old.length - 1, Math.round((i * old.length) / cols))] : 0;
    heights[i] = still ? profile[i] : Math.min(profile[i], kept);
  }

  const { canvas, ctx } = ground;
  const place = ground.kind === "hero" ? "bottom:0;z-index:30" : "bottom:100%;z-index:20";
  canvas.style.cssText = `position:absolute;left:0;width:100%;height:${box}px;pointer-events:none;${place}`;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(width * pixelRatio));
  canvas.height = Math.round(box * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = colours.white;
  ctx.strokeStyle = colours.edge;
  ctx.lineWidth = 0.75;
  ctx.lineJoin = "round";
  Object.assign(ground, { width, box, cols, profile, heights, wait: 0, full: still, dirty: true });
}

function createGround(kind, el, colours, still) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.seasonalDrift = kind;
  const ground = {
    kind,
    el,
    canvas,
    ctx: canvas.getContext("2d"),
    seed: [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3],
    heights: new Float32Array(0),
  };
  if (!ground.ctx) return null;
  el.appendChild(canvas);
  sizeGround(ground, colours, still);
  return ground;
}

function drawGround(ground) {
  const { ctx, width, box, cols, heights } = ground;
  ground.dirty = false;
  ctx.clearRect(0, 0, width, box);
  if (!cols) return;

  ctx.beginPath();
  ctx.moveTo(0, box);
  ctx.lineTo(0, box - heights[0]);
  for (let i = 1; i < cols; i += 1) {
    const x0 = (i - 1) * COLUMN;
    const y0 = box - heights[i - 1];
    ctx.quadraticCurveTo(x0, y0, x0 + COLUMN / 2, (y0 + box - heights[i]) / 2);
  }
  ctx.lineTo(width, box - heights[cols - 1]);
  ctx.lineTo(width, box);
  ctx.closePath();
  ctx.globalAlpha = 0.92;
  ctx.fill();

  // A faint edge where there is snow, so a drift still shows on a light section.
  ctx.beginPath();
  for (let i = 1; i < cols; i += 1) {
    if (heights[i - 1] < 0.5 && heights[i] < 0.5) continue;
    ctx.moveTo((i - 1) * COLUMN, box - heights[i - 1]);
    ctx.lineTo(i * COLUMN, box - heights[i]);
  }
  ctx.globalAlpha = 0.4;
  ctx.stroke();
}

// A flake settles: a small mound where it landed, never above the drift's cap.
function settle(ground, col) {
  const amount = 0.7 + Math.random() * 0.8;
  for (let k = -SPREAD; k <= SPREAD; k += 1) {
    const i = col + k;
    if (i < 0 || i >= ground.cols) continue;
    const weight = 1 - (k * k) / ((SPREAD + 1) * (SPREAD + 1));
    ground.heights[i] = Math.min(ground.profile[i], ground.heights[i] + amount * weight);
  }
  ground.dirty = true;
}

// The quiet build: the drift thickens slowly everywhere, up to its shape.
function grow(ground, seconds) {
  if (ground.full) return;
  ground.wait += seconds;
  if (ground.wait < GROW_EVERY) return;
  const step = ground.wait / FILL_SECONDS;
  ground.wait = 0;
  let full = true;
  for (let i = 0; i < ground.cols; i += 1) {
    const top = ground.profile[i];
    const next = Math.min(top, ground.heights[i] + top * step);
    ground.heights[i] = next;
    if (next < top) full = false;
  }
  ground.full = full;
  ground.dirty = true;
}

// Where a drift's surface is on screen, or null when flakes cannot reach it
// (off screen, or the hero is being covered by the next section).
function openLine(ground, viewHeight) {
  const { el, kind } = ground;
  if (!el.isConnected || el.hasAttribute("data-covered")) return null;
  const rect = el.getBoundingClientRect();
  const line = kind === "hero" ? rect.bottom : rect.top + el.clientTop;
  if (line <= 0 || line > viewHeight) return null;
  if (kind === "hero") {
    const next = el.nextElementSibling;
    if (next && next.getBoundingClientRect().top < line - 1) return null;
  }
  return { ground, line, left: rect.left };
}

export default function SnowCanvas({ still = false }) {
  const ref = useRef(null);
  const restart = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const colours = {
      white: styles.getPropertyValue("--color-text-inverse").trim(),
      edge: styles.getPropertyValue("--color-text-muted").trim(),
    };
    const grounds = { hero: null, footer: null };
    const finders = { hero: findHero, footer: findFooter };

    const removeGround = (kind) => {
      grounds[kind]?.canvas.remove();
      grounds[kind] = null;
    };

    const sync = () => {
      for (const kind of Object.keys(finders)) {
        const el = finders[kind]();
        const current = grounds[kind];
        if (current && current.el === el && current.canvas.isConnected) continue;
        removeGround(kind);
        if (el) grounds[kind] = createGround(kind, el, colours, still);
      }
      for (const ground of Object.values(grounds)) if (ground?.dirty) drawGround(ground);
    };

    restart.current = () => {
      removeGround("hero");
      removeGround("footer");
      sync();
    };

    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = 0;

    function sizeFlakes() {
      if (!ctx) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.fillStyle = colours.white;
      ctx.strokeStyle = colours.edge;
      ctx.lineWidth = 0.65;
      flakes = Array.from({ length: width < 768 ? 25 : 70 }, () => createFlake(width, height));
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (last && now - last < 33) return;
      const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      const open = [];
      for (const ground of Object.values(grounds)) {
        if (!ground) continue;
        grow(ground, seconds);
        const line = openLine(ground, height);
        if (line) open.push(line);
      }

      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        const before = flake.y;
        flake.x += flake.drift * seconds;
        flake.y += flake.speed * seconds;

        let landed = false;
        for (const { ground, line, left } of open) {
          const col = Math.round((flake.x - left) / COLUMN);
          if (col < 0 || col >= ground.cols) continue;
          const surface = line - ground.heights[col];
          if (before < surface && flake.y >= surface) {
            if (Math.random() < LAND_CHANCE) {
              settle(ground, col);
              landed = true;
            }
            break;
          }
        }
        if (landed) {
          Object.assign(flake, createFlake(width, height, true));
          continue;
        }

        if (flake.y > height + flake.radius) flake.y = -flake.radius;
        if (flake.x < -flake.radius) flake.x = width + flake.radius;
        else if (flake.x > width + flake.radius) flake.x = -flake.radius;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.globalAlpha = flake.opacity;
        ctx.fill();
        ctx.globalAlpha = flake.opacity * 0.45;
        ctx.stroke();
      }

      for (const ground of Object.values(grounds)) if (ground?.dirty) drawGround(ground);
    }

    function updateVisibility() {
      cancelAnimationFrame(frame);
      last = 0;
      if (ctx && !document.hidden) frame = requestAnimationFrame(tick);
    }

    // A phone's address bar changes the window's height while scrolling: only
    // a change of width re-sizes the drifts (and so keeps what has settled).
    let viewWidth = window.innerWidth;
    function resize() {
      sizeFlakes();
      if (window.innerWidth === viewWidth) return;
      viewWidth = window.innerWidth;
      for (const ground of Object.values(grounds)) {
        if (!ground) continue;
        sizeGround(ground, colours, still);
        drawGround(ground);
      }
    }

    sizeFlakes();
    sync();
    updateVisibility();
    const syncTimer = window.setInterval(sync, SYNC_MS);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(syncTimer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", updateVisibility);
      removeGround("hero");
      removeGround("footer");
      restart.current = null;
    };
  }, [still]);

  // Every page starts with bare ground.
  const firstPage = useRef(true);
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    restart.current?.();
  }, [pathname]);

  if (still) return null;
  return <canvas ref={ref} aria-hidden="true" data-seasonal-snow="" className="pointer-events-none fixed inset-0 z-20 size-full" />;
}
