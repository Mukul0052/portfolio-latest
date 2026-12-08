import { useEffect, useRef, type MutableRefObject } from 'react';

interface Particle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

interface ColorBucket {
  color: string;
  particles: Particle[];
}

interface DotPortraitCanvasProps {
  progressRef: MutableRefObject<number>;
}

const PHOTO_CANDIDATES = ['/portrait.png', '/portrait.jpg', '/portrait.jpeg', '/portrait.webp'];

/**
 * Generates a high-contrast editorial head-and-shoulders silhouette on an offscreen
 * canvas as a clean placeholder until a real portrait image is added to public/.
 */
function drawPlaceholderPortrait(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;

  // Soft studio rim shadow for shoulders/torso
  const torsoGrad = ctx.createRadialGradient(cx * 0.92, h * 0.78, w * 0.05, cx, h * 0.88, w * 0.48);
  torsoGrad.addColorStop(0, '#3a3a3a');
  torsoGrad.addColorStop(0.55, '#121212');
  torsoGrad.addColorStop(1, '#050505');

  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.10, h * 1.02);
  ctx.quadraticCurveTo(w * 0.13, h * 0.68, w * 0.37, h * 0.62);
  ctx.lineTo(w * 0.63, h * 0.62);
  ctx.quadraticCurveTo(w * 0.87, h * 0.68, w * 0.90, h * 1.02);
  ctx.closePath();
  ctx.fill();

  // Collar / neckline highlight for tonal depth
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.moveTo(w * 0.39, h * 0.63);
  ctx.quadraticCurveTo(cx, h * 0.72, w * 0.61, h * 0.63);
  ctx.lineTo(w * 0.57, h * 0.68);
  ctx.quadraticCurveTo(cx, h * 0.76, w * 0.43, h * 0.68);
  ctx.closePath();
  ctx.fill();

  // Neck
  const neckGrad = ctx.createLinearGradient(w * 0.4, 0, w * 0.62, 0);
  neckGrad.addColorStop(0, '#1c1c1c');
  neckGrad.addColorStop(0.55, '#5a5a5a');
  neckGrad.addColorStop(1, '#262626');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.roundRect(w * 0.415, h * 0.48, w * 0.17, h * 0.18, 12);
  ctx.fill();

  // Sculpted head with directional studio lighting (lighter left/front, deeper shadow right)
  const headGrad = ctx.createRadialGradient(w * 0.43, h * 0.31, w * 0.03, cx, h * 0.34, w * 0.25);
  headGrad.addColorStop(0, '#9a9a9a');
  headGrad.addColorStop(0.45, '#4c4c4c');
  headGrad.addColorStop(0.85, '#191919');
  headGrad.addColorStop(1, '#080808');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.33, w * 0.185, h * 0.205, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair crown contour
  ctx.fillStyle = '#080808';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.205, w * 0.195, h * 0.105, -0.05, Math.PI * 0.95, Math.PI * 2.08);
  ctx.quadraticCurveTo(w * 0.69, h * 0.28, w * 0.66, h * 0.33);
  ctx.quadraticCurveTo(w * 0.62, h * 0.20, cx, h * 0.21);
  ctx.quadraticCurveTo(w * 0.36, h * 0.22, w * 0.33, h * 0.33);
  ctx.quadraticCurveTo(w * 0.30, h * 0.26, w * 0.31, h * 0.21);
  ctx.closePath();
  ctx.fill();

  // Subtle brow & cheekbone shadow lines so halftone dots read like a real face silhouette
  ctx.fillStyle = 'rgba(10, 10, 10, 0.55)';
  ctx.beginPath();
  ctx.ellipse(w * 0.43, h * 0.31, w * 0.04, h * 0.015, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.57, h * 0.31, w * 0.04, h * 0.015, 0, 0, Math.PI * 2);
  ctx.fill();
}

function tryLoadPortraitImage(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= PHOTO_CANDIDATES.length) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        idx += 1;
        tryNext();
      };
      img.src = PHOTO_CANDIDATES[idx];
    };
    tryNext();
  });
}

function buildColorBucketsFromCanvas(
  sampleCtx: CanvasRenderingContext2D,
  sw: number,
  sh: number,
  displayW: number,
  displayH: number,
): ColorBucket[] {
  const data = sampleCtx.getImageData(0, 0, sw, sh).data;
  const bucketMap = new Map<string, Particle[]>();

  const getLum = (px: number, py: number) => {
    const cx = Math.max(0, Math.min(sw - 1, px));
    const cy = Math.max(0, Math.min(sh - 1, py));
    const idx = (cy * sw + cx) * 4;
    return (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
  };

  // Crisp staggered halftone grid batched into quantized color buckets for 60fps
  const step = displayW >= 280 ? 2 : 3;
  const radiusScale = Math.max(0.68, displayW / 380);
  const cx = displayW * 0.5;
  const cy = displayH * 0.5;

  let row = 0;
  for (let y = 2; y < sh - 2; y += step) {
    const rowOffset = (row % 2) * (step * 0.5);
    row += 1;

    for (let xf = 2 + rowOffset; xf < sw - 2; xf += step) {
      const x = Math.round(xf);
      const i = (y * sw + x) * 4;
      const alpha = data[i + 3] / 255;
      if (alpha < 0.2) continue;

      const rRaw = data[i];
      const gRaw = data[i + 1];
      const bRaw = data[i + 2];

      const lum = getLum(x, y);
      // Skip pure white studio background while keeping bright skin mid-tones
      if (lum > 0.94) continue;
      const darkness = (1 - lum) * alpha;

      // Local edge contrast sharpens eyes, eyebrows, nose, lips, and collar folds
      const avgNeighbor =
        (getLum(x - 2, y) + getLum(x + 2, y) + getLum(x, y - 2) + getLum(x, y + 2)) * 0.25;
      const detail = Math.max(0, avgNeighbor - lum) * 2.4;
      const tone = Math.min(1, Math.pow(darkness, 0.76) * 0.92 + detail);
      if (tone < 0.12) continue;

      // Soft bottom feathering so the torso fades naturally into the paper
      const bottomFade = y > sh * 0.88 ? Math.max(0, (sh - y) / (sh * 0.12)) : 1;
      if (bottomFade < 0.15) continue;

      // Gentle saturation & midtone depth boost keeps colored skin/eyes vivid on #FAFAFA paper
      const gray = 0.299 * rRaw + 0.587 * gRaw + 0.114 * bRaw;
      const satBoost = 1.24;
      const skinPull = lum > 0.52 ? 0.85 : 1.0;
      const shade = Math.max(0.68, skinPull - detail * 0.28);
      const q = (v: number) => Math.min(255, Math.max(0, Math.round((v / 20)) * 20));
      const rQ = q((gray + (rRaw - gray) * satBoost) * shade);
      const gQ = q((gray + (gRaw - gray) * satBoost) * shade);
      const bQ = q((gray + (bRaw - gray) * satBoost) * shade);
      const colorKey = `rgb(${rQ},${gQ},${bQ})`;

      // Subtle organic jitter prevents sterile digital scanlines
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const rand1 = hash - Math.floor(hash);
      const hash2 = Math.sin(x * 39.346 + y * 11.135) * 24634.6345;
      const rand2 = hash2 - Math.floor(hash2);

      const jx = (rand1 - 0.5) * 0.9;
      const jy = (rand2 - 0.5) * 0.9;

      const tx = (xf / sw) * displayW + jx;
      const ty = (y / sh) * displayH + jy;

      const angle = Math.atan2(ty - cy, tx - cx) + jx * 0.45;
      const entryDist = 110 + rand1 * 220;
      const exitDist = 160 + rand2 * 310;

      const sx = tx + Math.cos(angle + 1.1) * entryDist;
      const sy = ty + Math.sin(angle + 1.1) * entryDist * 0.85 - 40;

      const ex = tx + Math.cos(angle) * exitDist;
      const ey = ty + Math.sin(angle) * exitDist * 0.9 - 70;

      const dotR = (0.60 + tone * 0.84) * radiusScale * (0.55 + 0.45 * bottomFade);

      let list = bucketMap.get(colorKey);
      if (!list) {
        list = [];
        bucketMap.set(colorKey, list);
      }
      list.push({
        tx,
        ty,
        sx,
        sy,
        ex,
        ey,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        r: dotR,
        phase: rand1 * Math.PI * 2,
      });
    }
  }

  return Array.from(bucketMap, ([color, particles]) => ({ color, particles }));
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;

export function DotPortraitCanvas({ progressRef }: DotPortraitCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let colorBuckets: ColorBucket[] = [];
    let width = 0;
    let height = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let loadedImg: HTMLImageElement | null = null;
    let cancelled = false;

    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d');

    const rebuildParticles = () => {
      if (!container || !sampleCtx) return;
      const rect = container.getBoundingClientRect();
      width = Math.max(180, Math.round(rect.width));
      height = Math.max(180, Math.round(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sw = 200;
      const sh = Math.round((height / width) * sw);
      sampleCanvas.width = sw;
      sampleCanvas.height = sh;

      if (loadedImg) {
        sampleCtx.fillStyle = '#ffffff';
        sampleCtx.fillRect(0, 0, sw, sh);
        // Contain-fit portrait so hair crown and shoulders stay completely uncropped
        const scale = Math.min(sw / loadedImg.width, sh / loadedImg.height) * 0.96;
        const dw = loadedImg.width * scale;
        const dh = loadedImg.height * scale;
        const dx = (sw - dw) * 0.5;
        const dy = (sh - dh) * 0.5;
        sampleCtx.drawImage(loadedImg, dx, dy, dw, dh);
      } else {
        drawPlaceholderPortrait(sampleCtx, sw, sh);
      }

      colorBuckets = buildColorBucketsFromCanvas(sampleCtx, sw, sh, width, height);
    };

    tryLoadPortraitImage().then((img) => {
      if (cancelled) return;
      loadedImg = img;
      rebuildParticles();
    });

    rebuildParticles();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive =
        pointerX >= 0 && pointerX <= rect.width && pointerY >= 0 && pointerY <= rect.height;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onResize = () => rebuildParticles();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let isVisible = true;

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible && !prefersReducedMotion) return;

      const time = now * 0.001;
      const p = prefersReducedMotion ? 0.5 : progressRef.current;

      ctx.clearRect(0, 0, width, height);

      // Map scroll progress:
      // 0.00 -> 0.32: scatter-in -> assembled
      // 0.32 -> 0.72: locked portrait + interactive hover
      // 0.72 -> 1.00: scatter-out -> fade
      let baseAlpha = 1;
      let assembleT = 1;
      let exitT = 0;

      if (p < 0.32) {
        const k = Math.max(0, p / 0.32);
        assembleT = easeOutCubic(k);
        baseAlpha = 0.2 + 0.8 * assembleT;
      } else if (p > 0.72) {
        const k = Math.min(1, (p - 0.72) / 0.28);
        exitT = easeInCubic(k);
        baseAlpha = 1 - exitT;
      }

      if (baseAlpha > 0.01) {
        ctx.globalAlpha = baseAlpha;

        for (let b = 0; b < colorBuckets.length; b++) {
          const bucket = colorBuckets[b];
          const list = bucket.particles;
          ctx.fillStyle = bucket.color;
          ctx.beginPath();

          for (let i = 0; i < list.length; i++) {
            const pt = list[i];

            let goalX = pt.tx;
            let goalY = pt.ty;

            if (p < 0.32) {
              goalX = pt.sx + (pt.tx - pt.sx) * assembleT;
              goalY = pt.sy + (pt.ty - pt.sy) * assembleT;
            } else if (p > 0.72) {
              goalX = pt.tx + (pt.ex - pt.tx) * exitT;
              goalY = pt.ty + (pt.ey - pt.ty) * exitT;
            } else if (!prefersReducedMotion) {
              // Subtle organic breathing when assembled
              goalX += Math.sin(time * 1.1 + pt.phase) * 0.45;
              goalY += Math.cos(time * 0.9 + pt.phase) * 0.45;
            }

            // Magnetic cursor repulsion when hovering portrait
            if (pointerActive && p >= 0.15 && p <= 0.88) {
              const dx = pt.x - pointerX;
              const dy = pt.y - pointerY;
              const distSq = dx * dx + dy * dy;
              const radius = 64;
              if (distSq < radius * radius && distSq > 0.01) {
                const dist = Math.sqrt(distSq);
                const force = ((radius - dist) / radius) * 3.8;
                pt.vx += (dx / dist) * force;
                pt.vy += (dy / dist) * force;
              }
            }

            // Spring back to scroll-interpolated target
            pt.vx += (goalX - pt.x) * 0.18;
            pt.vy += (goalY - pt.y) * 0.18;
            pt.vx *= 0.72;
            pt.vy *= 0.72;
            pt.x += pt.vx;
            pt.y += pt.vy;

            ctx.moveTo(pt.x + pt.r, pt.y);
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          }

          ctx.fill();
        }

        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !prefersReducedMotion && !rafId) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    if (prefersReducedMotion) {
      tick(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [progressRef]);

  return (
    <div ref={containerRef} className="relative h-[200px] sm:h-[380px] lg:h-[460px] w-full max-w-[380px] overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full cursor-crosshair" aria-label="Interactive dot portrait" />
    </div>
  );
}
