import { motion, useReducedMotion } from "framer-motion";

type Sphere = {
  position: string;
  size: string;
  gradient: string;
  blur: string;
  x: number[];
  y: number[];
  scale: number[];
  opacity: number[];
  duration: number;
  delay: number;
};

// Solo transform/opacity se animan; el desenfoque es estático.
const spheres: Sphere[] = [
  {
    position: "-left-24 -top-16 sm:-left-40 sm:-top-24",
    size: "h-52 w-52 sm:h-[420px] sm:w-[420px]",
    gradient: "radial-gradient(circle at 30% 28%, rgba(167,243,208,0.95), rgba(16,185,129,0.45) 45%, rgba(5,150,105,0) 75%)",
    blur: "blur-2xl sm:blur-3xl",
    x: [0, 46, 14, 0],
    y: [0, 28, -18, 0],
    scale: [1, 1.08, 0.95, 1],
    opacity: [0.55, 0.78, 0.62, 0.55],
    duration: 27,
    delay: 0,
  },
  {
    position: "-right-16 top-4 sm:right-0 sm:top-10",
    size: "h-48 w-48 sm:h-[360px] sm:w-[360px]",
    gradient: "radial-gradient(circle at 34% 30%, rgba(217,249,157,0.9), rgba(132,204,22,0.4) 48%, rgba(132,204,22,0) 76%)",
    blur: "blur-2xl sm:blur-3xl",
    x: [0, -38, -12, 0],
    y: [0, 34, -24, 0],
    scale: [1, 0.93, 1.07, 1],
    opacity: [0.5, 0.7, 0.56, 0.5],
    duration: 31,
    delay: 3,
  },
  {
    position: "bottom-[-10%] left-1/3 sm:bottom-0",
    size: "h-44 w-44 sm:h-[320px] sm:w-[320px]",
    gradient: "radial-gradient(circle at 32% 26%, rgba(253,230,138,0.85), rgba(245,158,11,0.32) 48%, rgba(245,158,11,0) 76%)",
    blur: "blur-2xl sm:blur-3xl",
    x: [0, -28, 24, 0],
    y: [0, -22, 16, 0],
    scale: [1, 1.06, 0.97, 1],
    opacity: [0.42, 0.62, 0.48, 0.42],
    duration: 34,
    delay: 6,
  },
  {
    position: "left-[38%] top-[8%] hidden sm:block",
    size: "h-[200px] w-[200px]",
    gradient: "radial-gradient(circle at 30% 25%, rgba(153,246,228,0.9), rgba(20,184,166,0.35) 46%, rgba(20,184,166,0) 74%)",
    blur: "blur-3xl",
    x: [0, 30, -20, 0],
    y: [0, 40, 12, 0],
    scale: [1, 1.1, 0.94, 1],
    opacity: [0.38, 0.6, 0.46, 0.38],
    duration: 38,
    delay: 9,
  },
  {
    position: "right-[22%] bottom-[6%] hidden sm:block",
    size: "h-[240px] w-[240px]",
    gradient: "radial-gradient(circle at 35% 30%, rgba(134,239,172,0.9), rgba(5,150,105,0.38) 48%, rgba(5,150,105,0) 76%)",
    blur: "blur-3xl",
    x: [0, -44, 18, 0],
    y: [0, -30, 20, 0],
    scale: [1, 0.96, 1.09, 1],
    opacity: [0.42, 0.66, 0.5, 0.42],
    duration: 42,
    delay: 12,
  },
  {
    position: "left-[8%] bottom-[18%] hidden sm:block",
    size: "h-[160px] w-[160px]",
    gradient: "radial-gradient(circle at 30% 28%, rgba(190,242,100,0.85), rgba(101,163,13,0.3) 46%, rgba(101,163,13,0) 74%)",
    blur: "blur-3xl",
    x: [0, 36, -10, 0],
    y: [0, -26, 22, 0],
    scale: [1, 1.07, 0.95, 1],
    opacity: [0.35, 0.55, 0.42, 0.35],
    duration: 46,
    delay: 15,
  },
];

export function AnimatedSpheres() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden dark:opacity-40" aria-hidden>
      {spheres.map((sphere, index) => (
        <motion.div
          key={index}
          className={`absolute rounded-full will-change-transform ${sphere.position} ${sphere.size} ${sphere.blur}`}
          style={{ background: sphere.gradient }}
          animate={
            reduceMotion
              ? { x: 0, y: 0, scale: 1, opacity: sphere.opacity[0] }
              : { x: sphere.x, y: sphere.y, scale: sphere.scale, opacity: sphere.opacity }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  duration: sphere.duration,
                  delay: sphere.delay,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatType: "mirror",
                }
          }
        >
          <div className="absolute left-[24%] top-[18%] h-1/3 w-1/3 rounded-full bg-white/40 blur-2xl" />
        </motion.div>
      ))}
    </div>
  );
}
