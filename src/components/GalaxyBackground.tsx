import { useEffect, useMemo, useRef, useState } from "react";

type Star = {
  x: number;
  y: number;
  size: number;
  depth: number; // 0 far … 1 near
  phase: number;
  speed: number;
  hue: number;
};

type Meteor = {
  born: number; // ms timestamp of launch
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // ms
};

function makeStars(count: number): Star[] {
  let seed = 20261008;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    size: 0.4 + rand() * 1.6,
    depth: rand(),
    phase: rand() * Math.PI * 2,
    speed: 0.3 + rand() * 1.1,
    hue: rand(),
  }));
}

/**
 * Gen-Z neon galaxy backdrop: deep-space gradient, colourful nebula glows,
 * depth-layered drifting stars, occasional shooting stars and a glowing
 * planet. Purely decorative — canvas pauses when the tab is hidden, draws
 * fewer stars on small screens and freezes for reduced-motion users.
 */
export function GalaxyBackground() {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const isMobile = window.innerWidth < 768;
    const stars = makeStars(reduced ? 90 : isMobile ? 90 : 200);
    const meteors: Meteor[] = [];
    let frame = 0;
    let running = true;
    let nextMeteorAt = performance.now() + 4000 + Math.random() * 5000;

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (time: number) => {
      if (!running) return;
      const w = window.innerWidth;
      const h = window.innerHeight;

      if (ctx) {
        ctx.clearRect(0, 0, w, h);

        // Depth-layered drifting stars; nearer stars drift faster and glow more.
        for (const star of stars) {
          const t = reduced ? star.phase : star.phase + (time / 1000) * star.speed;
          const twinkle = 0.5 + 0.5 * Math.sin(t);
          const alpha = 0.2 + 0.6 * twinkle * (0.4 + 0.6 * star.depth);
          const driftX = reduced ? 0 : ((time / 1000) * (2 + star.depth * 8)) % (w + 40);
          const x = (((star.x * w - driftX) % (w + 40)) + w + 40) % (w + 40) - 20;
          const y = star.y * h;
          ctx.globalAlpha = alpha;
          ctx.fillStyle =
            star.hue > 0.85 ? "#ffd9f2" : star.hue > 0.7 ? "#d6c6ff" : "#eaf6ff";
          ctx.beginPath();
          ctx.arc(x, y, star.size * (0.6 + star.depth * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Occasional shooting stars (skipped entirely on reduced motion).
        if (!reduced) {
          if (time >= nextMeteorAt) {
            meteors.push({
              born: time,
              x: w * (0.15 + Math.random() * 0.7),
              y: h * (0.05 + Math.random() * 0.3),
              vx: -(5 + Math.random() * 4),
              vy: 2.5 + Math.random() * 2,
              life: 900 + Math.random() * 500,
            });
            nextMeteorAt = time + 6000 + Math.random() * 9000;
          }
          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i]!;
            const age = time - m.born;
            if (age > m.life) {
              meteors.splice(i, 1);
              continue;
            }
            const p = age / m.life;
            const headX = m.x + m.vx * age * 0.06 * 16;
            const headY = m.y + m.vy * age * 0.06 * 16;
            const tailX = headX - m.vx * 14;
            const tailY = headY - m.vy * 14;
            const fade = 1 - p;
            const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 240, 255, ${0.9 * fade})`);
            grad.addColorStop(1, "rgba(160, 120, 255, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(headX, headY);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        }
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!running && !reduced) {
        running = true;
        frame = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    frame = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mounted]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Deep-space base gradient: black → navy → purple. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,oklch(0.24_0.09_290)_0%,oklch(0.16_0.06_275)_40%,oklch(0.1_0.03_270)_100%)]" />

      {/* Neon nebula clouds — purple, blue, pink. */}
      <div className="absolute -left-[15%] top-[8%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.22_300/0.28)_0%,transparent_65%)] blur-3xl motion-safe:animate-[nebula-drift_46s_ease-in-out_infinite_alternate]" />
      <div className="absolute right-[-12%] top-[30%] h-[48vmax] w-[48vmax] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.2_250/0.24)_0%,transparent_65%)] blur-3xl motion-safe:animate-[nebula-drift_58s_ease-in-out_infinite_alternate-reverse]" />
      <div className="absolute bottom-[-18%] left-[22%] h-[50vmax] w-[50vmax] rounded-full bg-[radial-gradient(circle,oklch(0.62_0.2_330/0.2)_0%,transparent_65%)] blur-3xl motion-safe:animate-[nebula-drift_52s_ease-in-out_infinite_alternate]" />

      {/* Glowing planet floating near the hero. */}
      <div className="absolute right-[8%] top-[14%] hidden h-40 w-40 rounded-full motion-safe:animate-[planet-float_14s_ease-in-out_infinite] sm:block md:h-52 md:w-52">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_30%,oklch(0.78_0.16_300)_0%,oklch(0.5_0.2_285)_42%,oklch(0.28_0.12_275)_100%)] shadow-[0_0_80px_24px_oklch(0.6_0.22_295/0.35)]" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_70%_75%,transparent_40%,oklch(0.12_0.05_275/0.55)_100%)]" />
        <div className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,oklch(0.65_0.2_300/0.18)_0%,transparent_70%)] blur-xl" />
      </div>

      {mounted && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}

      {/* Readability veil — keeps text crisp over the brightest glows. */}
      <div className="absolute inset-0 bg-background/35" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background/70" />
    </div>
  );
}
