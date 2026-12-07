// Demo mode is decided at build time. Keep it `false` in production; set
// VITE_DEMO_MODE=true only for local, staging or class demonstrations.
export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
