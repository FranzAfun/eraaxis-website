import { useEffect, useRef } from "react";

function createFlake(width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 1 + Math.random() * 1.4,
    speed: 10 + Math.random() * 14,
    drift: (Math.random() - 0.5) * 9,
    opacity: 0.35 + Math.random() * 0.35,
  };
}

export default function SnowCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const white = styles.getPropertyValue("--color-text-inverse").trim();
    const edge = styles.getPropertyValue("--color-text-muted").trim();
    let width, height, flakes;
    let frame = 0;
    let last = 0;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.fillStyle = white;
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.65;
      flakes = Array.from({ length: width < 768 ? 15 : 40 }, () => createFlake(width, height));
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (last && now - last < 33) return;
      const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.x += flake.drift * seconds;
        flake.y += flake.speed * seconds;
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
    }

    function updateVisibility() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }

    resize();
    updateVisibility();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" data-seasonal-snow="" className="pointer-events-none fixed inset-0 z-20 size-full" />;
}
