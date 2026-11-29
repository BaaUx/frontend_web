import { useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Body = {
  el: HTMLElement;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  mass: number;
};

const RADIUS = 320;
const CAP = 96;

export function PulseMockup({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  const scene = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const previous = useRef<{ x: number; y: number; t: number } | null>(null);
  const activePointer = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const visibleRef = useRef(true);
  const readyRef = useRef(false);
  const selectedRef = useRef(0);
  const resetRef = useRef<() => void>(() => {});
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      previous.current = null;
      const root = scene.current;
      if (root && activePointer.current !== null) {
        try {
          root.releasePointerCapture(activePointer.current);
        } catch {
          // El puntero ya se liberó.
        }
        activePointer.current = null;
      }
    }
  }, [paused]);

  useEffect(() => {
    const root = scene.current;
    if (!root || reduceMotion) return;

    const bodies: Body[] = [];
    const isActive = () =>
      readyRef.current &&
      !pausedRef.current &&
      visibleRef.current &&
      !document.hidden &&
      !document.querySelector('[aria-modal="true"]:not([hidden])');

    const measure = () => {
      bodies.length = 0;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      root.querySelectorAll<HTMLElement>("[data-pulse]").forEach((el, index) => {
        el.style.translate = "";
        const rect = el.getBoundingClientRect();
        if (!rect.width) return;
        el.dataset.selected = String(index === selectedRef.current);
        bodies.push({
          el,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          mass: Math.sqrt(((rect.width / rem) * (rect.height / rem)) / (4.54125 * 1.51375)),
        });
      });
    };

    const sleep = () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      previous.current = null;
    };

    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;
      for (const body of bodies) {
        body.vx += (-120 * body.ox - 14 * body.vx) * dt;
        body.vy += (-120 * body.oy - 14 * body.vy) * dt;
        body.ox += body.vx * dt;
        body.oy += body.vy * dt;
        const offset = Math.hypot(body.ox, body.oy);
        if (offset > CAP) {
          const factor = (CAP / offset) * (1 - Number.EPSILON);
          body.ox *= factor;
          body.oy *= factor;
          body.vx *= factor;
          body.vy *= factor;
        }
        if (Math.hypot(body.ox, body.oy) > 0.1 || Math.hypot(body.vx, body.vy) > 0.1) {
          moving = true;
        } else {
          body.ox = 0;
          body.oy = 0;
          body.vx = 0;
          body.vy = 0;
        }
        body.el.style.translate = `${body.ox}px ${body.oy}px`;
      }
      raf.current = moving && isActive() ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (!isActive() || raf.current) return;
      last = performance.now();
      raf.current = requestAnimationFrame(tick);
    };

    const reset = () => {
      sleep();
      measure();
      for (const body of bodies) body.el.style.translate = "";
    };
    resetRef.current = reset;

    const onPointerMove = (event: PointerEvent) => {
      if (!isActive()) return;
      if (event.pointerType !== "mouse" && activePointer.current !== event.pointerId) return;
      const prev = previous.current;
      const dt = (event.timeStamp - (prev?.t ?? event.timeStamp)) / 1000;
      if (!prev || !(dt > 0) || dt > 0.2) {
        previous.current = { x: event.clientX, y: event.clientY, t: event.timeStamp };
        return;
      }
      const vx = (event.clientX - prev.x) / dt;
      const vy = (event.clientY - prev.y) / dt;
      previous.current = { x: event.clientX, y: event.clientY, t: event.timeStamp };
      const speed = Math.hypot(vx, vy);
      if (!speed) return;
      const px = vx / speed;
      const py = vy / speed;

      for (const body of bodies) {
        const rect = body.el.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - event.clientX;
        const dy = rect.top + rect.height / 2 - event.clientY;
        const distance = Math.hypot(dx, dy);
        if (distance <= 0 || distance >= RADIUS) continue;
        const magnitude =
          speed *
          (1 - distance / RADIUS) ** 2 *
          2.4 *
          Math.pow(body.mass, 0.6) *
          Math.min(dt, 1 / 30);
        let ux = 0.75 * px + 0.25 * (dx / distance);
        let uy = 0.75 * py + 0.25 * (dy / distance);
        const length = Math.hypot(ux, uy) || 1;
        ux /= length;
        uy /= length;
        body.vx += ux * magnitude;
        body.vy += uy * magnitude;
      }
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      previous.current = { x: event.clientX, y: event.clientY, t: event.timeStamp };
      root.dataset.keyboard = "false";
      if (event.pointerType !== "mouse") {
        activePointer.current = event.pointerId;
        try {
          root.setPointerCapture(event.pointerId);
        } catch {
          // Captura no disponible en este dispositivo.
        }
      }
    };

    const onPointerEnd = (event: PointerEvent) => {
      if (activePointer.current === event.pointerId) {
        try {
          root.releasePointerCapture(event.pointerId);
        } catch {
          // Ya liberado.
        }
        activePointer.current = null;
      }
      previous.current = null;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isActive()) return;
      if (event.key === " ") {
        event.preventDefault();
        root.dataset.keyboard = "true";
        selectedRef.current = bodies.length ? (selectedRef.current + 1) % bodies.length : 0;
        for (const body of bodies) body.el.dataset.selected = String(body === bodies[selectedRef.current]);
        return;
      }
      const direction: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      const vector = direction[event.key];
      if (!vector) return;
      event.preventDefault();
      root.dataset.keyboard = "true";
      const body = bodies[selectedRef.current];
      if (body) {
        body.vx += vector[0] * 450;
        body.vy += vector[1] * 450;
        wake();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (!entry.isIntersecting) sleep();
      else wake();
    });
    observer.observe(root);
    const resize = new ResizeObserver(reset);
    resize.observe(root);
    const onVisibility = () => {
      if (document.hidden) sleep();
      else wake();
    };

    document.addEventListener("visibilitychange", onVisibility);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointerup", onPointerEnd);
    root.addEventListener("pointercancel", onPointerEnd);
    root.addEventListener("pointerleave", () => (previous.current = null));
    root.addEventListener("keydown", onKeyDown);

    let alive = true;
    const images = [...root.querySelectorAll("img")];
    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      ...images.map((image) => (image.decode ? image.decode().catch(() => {}) : Promise.resolve())),
    ]).then(() => {
      if (!alive) return;
      readyRef.current = true;
      reset();
    });

    return () => {
      alive = false;
      readyRef.current = false;
      sleep();
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerup", onPointerEnd);
      root.removeEventListener("pointercancel", onPointerEnd);
      root.removeEventListener("keydown", onKeyDown);
      if (activePointer.current !== null) {
        try {
          root.releasePointerCapture(activePointer.current);
        } catch {
          // Ya liberado.
        }
        activePointer.current = null;
      }
      for (const body of bodies) body.el.style.translate = "";
    };
  }, [reduceMotion]);

  if (reduceMotion) return <div className={`relative ${className}`}>{children}</div>;

  const controlClass =
    "rounded-lg border border-stone-200/80 bg-white/80 p-1.5 text-stone-500 shadow-sm backdrop-blur transition hover:text-brand-700 dark:border-stone-700 dark:bg-stone-900/80 dark:text-stone-400 dark:hover:text-brand-400";

  return (
    <div
      ref={scene}
      role="group"
      aria-label="Mockup de baaUx: mueve el cursor sobre la tarjeta o usa las flechas"
      tabIndex={0}
      data-keyboard="false"
      className={`pulse-scene relative touch-none ${className}`}
    >
      {children}
      <div className="absolute bottom-0 right-1 z-30 flex gap-1">
        <button
          type="button"
          aria-label={paused ? "Reanudar animación" : "Pausar animación"}
          onClick={() => setPaused((value) => !value)}
          className={controlClass}
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          aria-label="Reiniciar animación"
          onClick={() => resetRef.current()}
          className={controlClass}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
