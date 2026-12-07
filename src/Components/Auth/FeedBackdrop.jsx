import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./authMotion";

// Gradient pairs from the logo and accent colours, used for the post "photos".
const PALETTES = [
  ["#38bdf8", "#a855f7"],
  ["#f472b6", "#f59e0b"],
  ["#22d3ee", "#6366f1"],
  ["#a3e635", "#0ea5e9"],
];
const HEART_COLORS = ["#fb7185", "#f472b6", "#c084fc"];
const HEART_LIMIT = 45;
const HEART_SPACING_PX = 16;
const LIFT_RADIUS_PX = 240;

const roundedRect = (ctx, x, y, w, h, r) => {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
};

// Heart outline centred on (x, y). `size` is the approximate height in pixels.
const heartPath = (ctx, x, y, size) => {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.4);
  ctx.bezierCurveTo(x - s * 0.6, y, x - s * 0.5, y - s * 0.55, x, y - s * 0.2);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 0.55, x + s * 0.6, y, x, y + s * 0.4);
  ctx.closePath();
};

const makePosts = (width, height) => {
  const count = Math.max(8, Math.min(16, Math.round((width * height) / 90000)));
  return Array.from({ length: count }, (_, i) => {
    const depth = 0.55 + Math.random() * 0.55;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      depth,
      vx: (Math.random() - 0.5) * 0.12 * depth,
      // Posts scroll upward, like a feed.
      vy: -(0.14 + Math.random() * 0.22) * depth,
      sway: Math.random() * Math.PI * 2,
      palette: PALETTES[i % PALETTES.length],
      lift: 0,
    };
  });
};

// Animated post cards drift up behind the form. Cards near the pointer lift and brighten,
// and moving the pointer releases hearts like likes. Reduced-motion users get a still frame.
export const FeedBackdrop = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = prefersReducedMotion();
    const pointer = { x: 0, y: 0, active: false, strength: 0 };
    const trail = { x: null, y: null };
    let width = 0;
    let height = 0;
    let posts = [];
    let hearts = [];
    let frameId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      posts = makePosts(width, height);
      hearts = [];
    };

    const spawnHeart = (x, y) => {
      if (hearts.length >= HEART_LIMIT) hearts.shift();
      hearts.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -(1.1 + Math.random() * 1.2),
        size: 8 + Math.random() * 8,
        life: 1,
        wobble: Math.random() * Math.PI * 2,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      const inside = x >= 0 && x <= width && y >= 0 && y <= height;
      if (!inside) return;
      // Drop a heart every few pixels of movement, so fast strokes leave a trail.
      if (trail.x === null || Math.hypot(x - trail.x, y - trail.y) > HEART_SPACING_PX) {
        spawnHeart(x, y);
        trail.x = x;
        trail.y = y;
      }
    };

    const onPointerOut = (e) => {
      if (!e.relatedTarget) pointer.active = false;
    };

    const render = () => {
      const dark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);

      if (pointer.strength > 0.02) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 170);
        glow.addColorStop(0, dark ? `rgba(56, 189, 248, ${0.16 * pointer.strength})` : `rgba(14, 165, 233, ${0.12 * pointer.strength})`);
        glow.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      for (const post of posts) {
        if (!reduce) {
          post.sway += 0.01;
          post.x += post.vx + Math.sin(post.sway) * 0.08;
          post.y += post.vy;
        }
        const w = 92 * post.depth;
        const h = 118 * post.depth;
        if (post.y < -h) {
          post.y = height + h;
          post.x = Math.random() * width;
        }
        if (post.x < -w) post.x = width + w;
        else if (post.x > width + w) post.x = -w;

        const cx = post.x + w / 2;
        const cy = post.y + h / 2;
        const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
        const target = Math.max(0, 1 - dist / LIFT_RADIUS_PX) * pointer.strength;
        post.lift += (target - post.lift) * 0.1;
        const k = post.lift;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1 + 0.12 * k, 1 + 0.12 * k);
        ctx.translate(-w / 2, -h / 2);

        const alpha = (dark ? 0.14 : 0.3) * (0.6 + post.depth * 0.5) + 0.35 * k;
        roundedRect(ctx, 0, 0, w, h, 14 * post.depth);
        ctx.fillStyle = dark ? `rgba(15, 23, 42, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(148, 163, 184, ${0.25 + 0.3 * k})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const pad = 8 * post.depth;
        const imgH = h * 0.58;
        const grad = ctx.createLinearGradient(pad, pad, w - pad, imgH);
        grad.addColorStop(0, post.palette[0]);
        grad.addColorStop(1, post.palette[1]);
        roundedRect(ctx, pad, pad, w - 2 * pad, imgH - pad, 9 * post.depth);
        ctx.globalAlpha = Math.min(1, alpha + 0.25);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.globalAlpha = 1;

        const rowY = imgH + pad + 9 * post.depth;
        ctx.beginPath();
        ctx.arc(pad + 5 * post.depth, rowY, 5 * post.depth, 0, Math.PI * 2);
        ctx.fillStyle = post.palette[0];
        ctx.fill();
        const barColor = dark ? "rgba(148, 163, 184, 0.3)" : "rgba(148, 163, 184, 0.5)";
        roundedRect(ctx, pad + 14 * post.depth, rowY - 3 * post.depth, w * 0.42, 3.5 * post.depth, 2);
        ctx.fillStyle = barColor;
        ctx.fill();
        roundedRect(ctx, pad + 14 * post.depth, rowY + 3 * post.depth, w * 0.28, 3 * post.depth, 2);
        ctx.fill();

        const heartSize = 9 * post.depth;
        heartPath(ctx, w - pad - heartSize / 2, rowY, heartSize);
        if (k > 0.35) {
          ctx.fillStyle = "#f43f5e";
          ctx.fill();
        } else {
          ctx.strokeStyle = dark ? "rgba(251, 113, 133, 0.8)" : "rgba(244, 63, 94, 0.7)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = hearts.length - 1; i >= 0; i -= 1) {
        const heart = hearts[i];
        heart.wobble += 0.08;
        heart.x += heart.vx + Math.sin(heart.wobble) * 0.4;
        heart.y += heart.vy;
        heart.life -= 0.012;
        if (heart.life <= 0) {
          hearts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = heart.life * 0.9;
        ctx.fillStyle = heart.color;
        heartPath(ctx, heart.x, heart.y, heart.size);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;
      render();
      frameId = requestAnimationFrame(loop);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reduce) render();
    });
    observer.observe(canvas);

    if (reduce) {
      render();
    } else {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerout", onPointerOut);
      frameId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
