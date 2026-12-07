import { useRef } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Shifts background orbs against the pointer. Writes --px and --py (-0.5 to 0.5).
export const useParallax = () => {
  const ref = useRef(null);
  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--px", ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
    el.style.setProperty("--py", ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
  };
  return { ref, onPointerMove };
};

// Tilts a card toward the pointer and moves its spotlight. Writes --rx, --ry, --mx, --my.
export const useTilt = (maxDeg = 4) => {
  const ref = useRef(null);
  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--ry", `${(px - 0.5) * 2 * maxDeg}deg`);
    el.style.setProperty("--rx", `${(0.5 - py) * 2 * maxDeg}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };
  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return { ref, onPointerMove, onPointerLeave };
};

// Pulls a button a few pixels toward the pointer. Writes --bx and --by.
export const useMagnet = (strengthPx = 8) => {
  const ref = useRef(null);
  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || el.disabled || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
    const dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
    el.style.setProperty("--bx", `${(dx * strengthPx).toFixed(1)}px`);
    el.style.setProperty("--by", `${(dy * strengthPx).toFixed(1)}px`);
  };
  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--bx", "0px");
    el.style.setProperty("--by", "0px");
  };
  return { ref, onPointerMove, onPointerLeave };
};

// Centre of an element in viewport pixels. The dashboard transition grows out of this point.
export const centreOf = (el) => {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};
