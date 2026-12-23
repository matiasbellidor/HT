/**
 * A tiny canvas confetti burst, no dependency. It draws once, falls under gravity and removes
 * its own canvas. Skipped entirely when the user prefers reduced motion.
 */
type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  color: string;
  shape: "rect" | "dot";
  life: number;
};

const DEFAULT_COLORS = ["#F2A93B", "#F27D6B", "#5FD3A0", "#5DB7F0", "#F3ECE0", "#B79BF0"];

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type ConfettiOptions = {
  /** Origin as a fraction of the viewport (0-1). */
  originX?: number;
  originY?: number;
  count?: number;
  colors?: readonly string[];
};

export function fireConfetti({ originX = 0.5, originY = 0.35, count = 110, colors = DEFAULT_COLORS }: ConfettiOptions = {}): void {
  if (prefersReducedMotion()) return;

  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "100",
  });
  document.body.appendChild(canvas);

  const context = canvas.getContext("2d");
  if (!context) {
    canvas.remove();
    return;
  }
  context.scale(ratio, ratio);

  const pieces: Piece[] = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = 7 + Math.random() * 9;
    return {
      x: width * originX,
      y: height * originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)] ?? "#F2A93B",
      shape: Math.random() > 0.65 ? "dot" : "rect",
      life: 1,
    };
  });

  const started = performance.now();
  const duration = 2600;

  function frame(time: number) {
    const elapsed = time - started;
    if (!context) return;
    context.clearRect(0, 0, width, height);
    let alive = false;
    for (const piece of pieces) {
      piece.vy += 0.34;
      piece.vx *= 0.992;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rotation += piece.spin;
      piece.life = Math.max(0, 1 - Math.max(0, elapsed - 1500) / (duration - 1500));
      if (piece.life <= 0 || piece.y > height + 20) continue;
      alive = true;
      context.save();
      context.globalAlpha = piece.life;
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      if (piece.shape === "dot") {
        context.beginPath();
        context.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.6);
      }
      context.restore();
    }
    if (alive && elapsed < duration) requestAnimationFrame(frame);
    else canvas.remove();
  }

  requestAnimationFrame(frame);
}
