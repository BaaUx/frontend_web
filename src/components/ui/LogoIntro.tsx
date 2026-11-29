import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

// Contornos del isotipo B (recorte de public/icons/ba-mark.svg).
const MARK_PATHS = [
  "M12018 11874 c-167 -30 -288 -92 -396 -201 -83 -85 -139 -189 -172 -318 -20 -76 -20 -109 -20 -1488 l0 -1410 51 84 c187 312 471 571 804 735 218 107 300 96 375 -50 l35 -69 6 -741 c5 -703 7 -747 27 -851 40 -206 104 -364 201 -498 171 -238 430 -395 770 -468 125 -27 463 -38 608 -19 366 45 674 207 864 453 82 105 133 201 179 337 68 199 71 228 80 735 6 424 9 466 28 538 50 182 136 285 370 441 162 108 310 256 385 384 138 235 203 494 195 777 l-3 110 -35 -59 c-54 -90 -94 -130 -169 -170 -84 -44 -222 -90 -316 -105 -38 -6 -155 -18 -258 -26 -217 -18 -294 -32 -415 -78 -214 -80 -387 -255 -457 -462 -48 -141 -47 -137 -54 -970 -8 -869 -5 -832 -72 -971 -39 -83 -95 -152 -166 -207 -111 -85 -202 -117 -359 -124 -209 -10 -354 43 -489 180 -84 86 -121 147 -158 266 -20 64 -21 94 -27 851 -7 833 -6 822 -56 975 -100 304 -374 500 -729 523 l-110 7 0 485 0 485 855 1 c470 1 920 -2 1000 -7 297 -16 509 -101 680 -269 55 -55 78 -88 120 -173 52 -107 90 -246 90 -334 0 -24 4 -43 10 -43 5 0 58 7 117 15 59 8 184 19 277 25 319 21 476 71 616 197 100 91 106 120 60 297 -87 331 -221 542 -484 763 -250 210 -571 348 -971 418 -241 41 -365 45 -1620 44 -974 -1 -1204 -3 -1267 -15z",
  "M12410 9031 c-124 -62 -166 -89 -275 -177 -192 -153 -369 -365 -483 -574 -93 -172 -167 -400 -204 -630 -21 -130 -22 -169 -25 -1097 l-4 -963 1593 0 c973 0 1656 4 1753 10 608 39 1082 203 1416 490 221 190 350 379 452 661 84 230 116 467 97 706 -39 490 -228 864 -578 1145 -119 95 -355 227 -385 215 -29 -11 -99 -116 -125 -189 l-26 -73 -7 -495 c-5 -370 -11 -514 -22 -570 -96 -489 -362 -814 -809 -986 -186 -72 -439 -113 -693 -114 -515 0 -879 119 -1171 383 -192 174 -319 435 -371 760 -13 85 -17 222 -20 825 -3 397 -8 722 -11 722 -4 -1 -50 -22 -102 -49z"
];

const HOLD_MS = 2500;
const UNMOUNT_MS = 3050;
const TEXT_DASH = 1500;

export function LogoIntro() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    if (!document.fonts) {
      setFontReady(true);
      return;
    }
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setFontReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!fontReady) return;
    const timer = window.setTimeout(() => setVisible(false), UNMOUNT_MS);
    return () => window.clearTimeout(timer);
  }, [fontReady]);

  if (reduceMotion || !visible) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950"
      role="status"
      aria-label="Cargando BaaUx"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: HOLD_MS / 1000, duration: 0.5, ease: "easeInOut" }}
    >
      {fontReady && (
        <svg viewBox="1078 332 1750 660" className="h-24 w-auto" aria-hidden>
          <g transform="translate(0,1536) scale(0.1,-0.1)">
            {MARK_PATHS.map((d, index) => (
              <motion.path
                key={index}
                d={d}
                pathLength={1}
                fill="#10b981"
                stroke="#6ee7b7"
                strokeWidth={160}
                strokeDasharray={1}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ strokeDashoffset: 1, fillOpacity: 0, strokeOpacity: 1 }}
                animate={{ strokeDashoffset: 0, fillOpacity: 1, strokeOpacity: 0 }}
                transition={{
                  strokeDashoffset: { duration: 1.15, ease: "easeInOut" },
                  fillOpacity: { delay: 1.0, duration: 0.4, ease: "easeInOut" },
                  strokeOpacity: { delay: 1.45, duration: 0.35, ease: "easeInOut" },
                }}
              />
            ))}
          </g>
          <motion.text
            x={1745}
            y={770}
            className="font-display"
            fontSize={302}
            fontWeight={800}
            letterSpacing={-9}
            fill="#faf6f9"
            stroke="#faf6f9"
            strokeWidth={11}
            strokeDasharray={TEXT_DASH}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDashoffset: TEXT_DASH, fillOpacity: 0, strokeOpacity: 1 }}
            animate={{ strokeDashoffset: 0, fillOpacity: 1, strokeOpacity: 0 }}
            transition={{
              strokeDashoffset: { delay: 0.65, duration: 1.1, ease: "easeInOut" },
              fillOpacity: { delay: 1.55, duration: 0.4, ease: "easeInOut" },
              strokeOpacity: { delay: 1.9, duration: 0.3, ease: "easeInOut" },
            }}
          >
            Baa<tspan fill="#34d399">Ux</tspan>
          </motion.text>
        </svg>
      )}
    </motion.div>
  );
}
