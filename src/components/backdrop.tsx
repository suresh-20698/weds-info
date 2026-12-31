import { useEffect, useRef } from "react";
import type { WeddingTheme } from "../data/weddings";

interface BackdropProps {
  theme: WeddingTheme;
}

const backdropGlows: Record<
  WeddingTheme,
  { topRight: string; bottomLeft: string; center: string }
> = {
  starlit: {
    topRight: "rgba(38, 72, 138, 0.24)",
    bottomLeft: "rgba(212, 166, 86, 0.14)",
    center: "rgba(18, 40, 82, 0.38)",
  },
  lagoon: {
    topRight: "rgba(207, 160, 84, 0.14)",
    bottomLeft: "rgba(10, 32, 52, 0.36)",
    center: "rgba(10, 32, 52, 0.45)",
  },
};

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  phase: number;
  twinkleSpeed: number;
  kind: "star" | "flare" | "distant";
  tint: "pearl" | "gold" | "ice";
}

interface Firefly {
  baseX: number;
  baseY: number;
  radius: number;
  ampX: number;
  ampY: number;
  speedX: number;
  speedY: number;
  phase: number;
  pulseSpeed: number;
}

interface CoastalBird {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

interface CoastalCloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  alpha: number;
}

interface JumpingFish {
  startX: number;
  endX: number;
  baseY: number;
  peakHeight: number;
  life: number;
  maxLife: number;
  size: number;
}

const BOAT_SPECS = [
  { speed: 7, offset: 0.12, yOffset: 8, scale: 0.58, dir: 1 as const },
  { speed: 8.5, offset: 0.48, yOffset: 16, scale: 0.68, dir: -1 as const },
  { speed: 9.5, offset: 0.84, yOffset: 24, scale: 0.78, dir: 1 as const },
  { speed: 12.5, offset: 0.32, yOffset: 46, scale: 1.2, dir: -1 as const },
  { speed: 14.5, offset: 0.68, yOffset: 72, scale: 1.4, dir: 1 as const },
];

function createGrainPatternUrl(): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  const size = 96;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext("2d");
  if (!tctx) {
    return null;
  }
  const img = tctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 28;
  }
  tctx.putImageData(img, 0, 0);
  return tile.toDataURL();
}

const GRAIN_PATTERN_URL = createGrainPatternUrl();

function ThemeCanvas({ theme }: { theme: WeddingTheme }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = 0;
    let paused = document.hidden;
    let staticBgCanvas: HTMLCanvasElement | null = null;
    let cloudPuffCanvas: HTMLCanvasElement | null = null;

    const stars: StarParticle[] = [];
    const fireflies: Firefly[] = [];
    const coastalBirds: CoastalBird[] = [];
    const coastalClouds: CoastalCloud[] = [];
    const jumpingFishes: JumpingFish[] = [];
    let nextFishJumpAt = 800;

    function initParticles() {
      stars.length = 0;
      fireflies.length = 0;
      coastalBirds.length = 0;
      coastalClouds.length = 0;

      if (theme === "starlit") {
        // Dense stratified starfield covering the sky above the promenade & water horizon
        const cols = width < 640 ? 9 : 14;
        const rows = width < 640 ? 8 : 7;
        const cellW = width / cols;
        const cellH = (height * 0.59) / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const roll = Math.random();
            const kind: StarParticle["kind"] =
              roll < 0.58 ? "star" : roll < 0.85 ? "distant" : "flare";
            const tintRoll = Math.random();
            const tint: StarParticle["tint"] =
              tintRoll < 0.5 ? "pearl" : tintRoll < 0.82 ? "gold" : "ice";
            stars.push({
              x: (c + 0.15 + Math.random() * 0.7) * cellW,
              y: (r + 0.15 + Math.random() * 0.7) * cellH,
              radius: kind === "flare" ? 1.4 : kind === "star" ? 1.05 : 0.8,
              phase: Math.random() * Math.PI * 2,
              twinkleSpeed: 0.0012 + Math.random() * 0.0009,
              kind,
              tint,
            });
          }
        }

        // Gentle warm-gold fireflies near the shoreline & pavilion
        const fireflyCount = width < 640 ? 8 : 12;
        for (let i = 0; i < fireflyCount; i++) {
          fireflies.push({
            baseX: width * (0.08 + Math.random() * 0.84),
            baseY: height * (0.52 + Math.random() * 0.14),
            radius: 1.2 + Math.random() * 1.2,
            ampX: 10 + Math.random() * 16,
            ampY: 6 + Math.random() * 10,
            speedX: 0.25 + Math.random() * 0.3,
            speedY: 0.32 + Math.random() * 0.35,
            phase: Math.random() * Math.PI * 2,
            pulseSpeed: 0.9 + Math.random() * 1.1,
          });
        }

        // Soft drifting night clouds in the upper sky
        const nightCloudCount = width < 640 ? 5 : 8;
        for (let i = 0; i < nightCloudCount; i++) {
          coastalClouds.push({
            x: Math.random() * width,
            y: height * (0.06 + Math.random() * 0.34),
            width: 90 + Math.random() * 110,
            height: 22 + Math.random() * 14,
            speed: 0.03 + Math.random() * 0.045,
            alpha: 0.24 + Math.random() * 0.18,
          });
        }
      } else {
        const birdCount = width < 640 ? 3 : 4;
        for (let i = 0; i < birdCount; i++) {
          coastalBirds.push({
            x: width * (0.15 + i * 0.22),
            y: height * (0.14 + (i % 3) * 0.07),
            size: 9 + (i % 2) * 3,
            speed: 0.32 + i * 0.07,
            phase: i * 1.4,
          });
        }
        const cloudCount = width < 640 ? 7 : 11;
        for (let i = 0; i < cloudCount; i++) {
          coastalClouds.push({
            x: Math.random() * width,
            y: height * (0.06 + Math.random() * 0.38),
            width: 80 + Math.random() * 105,
            height: 22 + Math.random() * 16,
            speed: 0.04 + Math.random() * 0.06,
            alpha: 0.32 + Math.random() * 0.24,
          });
        }
      }
    }

    function buildStaticCaches() {
      staticBgCanvas = document.createElement("canvas");
      staticBgCanvas.width = Math.floor(width * dpr);
      staticBgCanvas.height = Math.floor(height * dpr);
      const sctx = staticBgCanvas.getContext("2d");
      if (!sctx) {
        return;
      }
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (theme === "starlit") {
        // Pre-render starlit sky, lakeside road with street lights, mandap pavilion & calm water
        const horizonY = height * 0.62;
        const roadTopY = horizonY - 14;

        const skyGrad = sctx.createLinearGradient(0, 0, 0, roadTopY);
        skyGrad.addColorStop(0, "rgba(9, 21, 43, 0)");
        skyGrad.addColorStop(0.65, "rgba(18, 42, 84, 0.26)");
        skyGrad.addColorStop(1, "rgba(30, 62, 114, 0.38)");
        sctx.fillStyle = skyGrad;
        sctx.fillRect(0, 0, width, roadTopY);

        // Distant hills behind the lakeside road
        sctx.beginPath();
        sctx.moveTo(0, roadTopY);
        sctx.lineTo(0, roadTopY - 10);
        sctx.bezierCurveTo(
          width * 0.2,
          roadTopY - 24,
          width * 0.38,
          roadTopY - 8,
          width * 0.54,
          roadTopY - 15,
        );
        sctx.bezierCurveTo(
          width * 0.72,
          roadTopY - 22,
          width * 0.88,
          roadTopY - 12,
          width,
          roadTopY - 16,
        );
        sctx.lineTo(width, roadTopY);
        sctx.closePath();
        sctx.fillStyle = "rgba(7, 17, 38, 0.9)";
        sctx.fill();

        // Lakeside road / promenade along the shore
        const roadGrad = sctx.createLinearGradient(0, roadTopY, 0, horizonY);
        roadGrad.addColorStop(0, "#0b1a36");
        roadGrad.addColorStop(1, "#071226");
        sctx.fillStyle = roadGrad;
        sctx.fillRect(0, roadTopY, width, horizonY - roadTopY);

        // Subtle dashed road center line
        sctx.save();
        sctx.beginPath();
        sctx.moveTo(0, (roadTopY + horizonY) * 0.5);
        sctx.lineTo(width, (roadTopY + horizonY) * 0.5);
        sctx.strokeStyle = "rgba(245, 226, 186, 0.16)";
        sctx.lineWidth = 1;
        sctx.setLineDash([10, 12]);
        sctx.stroke();
        sctx.restore();

        // Mandap / Pavilion silhouette on the right shore
        const pavX = width < 640 ? width * 0.76 : width * 0.78;
        const pavW = Math.min(92, Math.max(64, width * 0.14));
        const pavH = pavW * 0.62;
        const baseY = horizonY;

        // Warm golden ambient glow behind the mandap
        const pavGlow = sctx.createRadialGradient(
          pavX,
          baseY - pavH * 0.45,
          4,
          pavX,
          baseY - pavH * 0.45,
          pavW * 1.4,
        );
        pavGlow.addColorStop(0, "rgba(255, 214, 136, 0.28)");
        pavGlow.addColorStop(0.5, "rgba(212, 166, 86, 0.1)");
        pavGlow.addColorStop(1, "rgba(9, 21, 43, 0)");
        sctx.fillStyle = pavGlow;
        sctx.beginPath();
        sctx.arc(pavX, baseY - pavH * 0.45, pavW * 1.4, 0, Math.PI * 2);
        sctx.fill();

        sctx.fillStyle = "#061024";
        // Stepped ghat platform
        sctx.fillRect(pavX - pavW * 0.68, baseY - 4, pavW * 1.36, 4);
        sctx.fillRect(pavX - pavW * 0.56, baseY - 8, pavW * 1.12, 4);

        // 4 slender pillars
        const pillarPositions = [-0.42, -0.16, 0.16, 0.42];
        const roofY = baseY - pavH * 0.62;
        for (const offset of pillarPositions) {
          sctx.fillRect(pavX + offset * pavW - 1.5, roofY, 3, baseY - 8 - roofY);
        }

        // Tiered mandap eaves & dome finial
        sctx.beginPath();
        sctx.moveTo(pavX - pavW * 0.58, roofY + 2);
        sctx.quadraticCurveTo(pavX, roofY - 12, pavX + pavW * 0.58, roofY + 2);
        sctx.lineTo(pavX + pavW * 0.46, roofY - 6);
        sctx.lineTo(pavX - pavW * 0.46, roofY - 6);
        sctx.closePath();
        sctx.fill();

        // Dome & kalash finial
        sctx.beginPath();
        sctx.moveTo(pavX - pavW * 0.28, roofY - 6);
        sctx.quadraticCurveTo(pavX, roofY - pavH * 0.48, pavX + pavW * 0.28, roofY - 6);
        sctx.closePath();
        sctx.fill();

        sctx.beginPath();
        sctx.moveTo(pavX, roofY - pavH * 0.42);
        sctx.lineTo(pavX - 2, roofY - pavH * 0.28);
        sctx.lineTo(pavX + 2, roofY - pavH * 0.28);
        sctx.closePath();
        sctx.fill();

        // Vintage street lights along the lakeside road (skipping right on top of the mandap)
        const lampCount = width < 640 ? 4 : 6;
        const lampH = 26;
        for (let i = 0; i < lampCount; i++) {
          const lx = width * ((i + 0.6) / lampCount);
          if (Math.abs(lx - pavX) < pavW * 0.72) {
            continue;
          }
          const postTopY = roadTopY - lampH;

          // Lamp post & curved arm
          sctx.strokeStyle = "#061024";
          sctx.lineWidth = 1.6;
          sctx.beginPath();
          sctx.moveTo(lx, roadTopY + 1);
          sctx.lineTo(lx, postTopY + 4);
          sctx.quadraticCurveTo(lx, postTopY, lx + 4, postTopY);
          sctx.stroke();

          // Warm light cone onto the road
          const coneGrad = sctx.createRadialGradient(lx + 4, postTopY + 2, 1, lx + 4, roadTopY, 24);
          coneGrad.addColorStop(0, "rgba(255, 218, 138, 0.42)");
          coneGrad.addColorStop(0.55, "rgba(212, 166, 86, 0.15)");
          coneGrad.addColorStop(1, "rgba(212, 166, 86, 0)");
          sctx.fillStyle = coneGrad;
          sctx.beginPath();
          sctx.arc(lx + 4, postTopY + 8, 24, 0, Math.PI * 2);
          sctx.fill();

          // Glowing bulb
          sctx.beginPath();
          sctx.arc(lx + 4, postTopY + 1.5, 2, 0, Math.PI * 2);
          sctx.fillStyle = "rgba(255, 246, 214, 0.96)";
          sctx.fill();
        }

        // Still water below the road
        const lakeGrad = sctx.createLinearGradient(0, horizonY, 0, height);
        lakeGrad.addColorStop(0, "rgba(14, 36, 74, 0.92)");
        lakeGrad.addColorStop(0.55, "rgba(9, 24, 52, 0.96)");
        lakeGrad.addColorStop(1, "#071228");
        sctx.fillStyle = lakeGrad;
        sctx.fillRect(0, horizonY, width, height - horizonY);

        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(width, horizonY);
        sctx.strokeStyle = "rgba(212, 166, 86, 0.32)";
        sctx.lineWidth = 1;
        sctx.stroke();

        // Pre-render midnight-indigo cloud puff sprite
        cloudPuffCanvas = document.createElement("canvas");
        cloudPuffCanvas.width = 128;
        cloudPuffCanvas.height = 128;
        const pctx = cloudPuffCanvas.getContext("2d");
        if (pctx) {
          const grad = pctx.createRadialGradient(64, 64, 2, 64, 64, 62);
          grad.addColorStop(0, "rgba(56, 98, 168, 0.36)");
          grad.addColorStop(0.55, "rgba(28, 56, 108, 0.16)");
          grad.addColorStop(1, "rgba(28, 56, 108, 0)");
          pctx.fillStyle = grad;
          pctx.fillRect(0, 0, 128, 128);
        }
      } else {
        // Pre-render static night sky, moon, craters, sea gradient, moonlight wash & horizon line
        const horizonY = height * 0.62;
        const moonX = width * 0.8;
        const moonR = Math.min(26, Math.max(18, width * 0.03));
        const moonY = horizonY - moonR * 2.1;

        const skyNightWash = sctx.createLinearGradient(0, 0, 0, horizonY);
        skyNightWash.addColorStop(0, "rgba(8, 28, 43, 0)");
        skyNightWash.addColorStop(0.6, "rgba(14, 38, 66, 0.2)");
        skyNightWash.addColorStop(1, "rgba(24, 62, 98, 0.22)");
        sctx.fillStyle = skyNightWash;
        sctx.fillRect(0, 0, width, horizonY);

        const moonGlow = sctx.createRadialGradient(
          moonX,
          moonY,
          moonR * 0.5,
          moonX,
          moonY,
          moonR * 4.2,
        );
        moonGlow.addColorStop(0, "rgba(242, 220, 178, 0.34)");
        moonGlow.addColorStop(0.45, "rgba(207, 160, 84, 0.14)");
        moonGlow.addColorStop(1, "rgba(207, 160, 84, 0)");
        sctx.fillStyle = moonGlow;
        sctx.beginPath();
        sctx.arc(moonX, moonY, moonR * 4.2, 0, Math.PI * 2);
        sctx.fill();

        sctx.save();
        sctx.beginPath();
        sctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        sctx.clip();

        const moonSurface = sctx.createRadialGradient(
          moonX - moonR * 0.3,
          moonY - moonR * 0.3,
          moonR * 0.15,
          moonX,
          moonY,
          moonR,
        );
        moonSurface.addColorStop(0, "rgba(242, 220, 178, 0.98)");
        moonSurface.addColorStop(0.65, "rgba(242, 220, 178, 0.86)");
        moonSurface.addColorStop(1, "rgba(207, 160, 84, 0.72)");
        sctx.fillStyle = moonSurface;
        sctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

        const craters = [
          { dx: -0.28, dy: -0.18, r: 0.18 },
          { dx: 0.18, dy: 0.24, r: 0.22 },
          { dx: -0.12, dy: 0.36, r: 0.12 },
          { dx: 0.32, dy: -0.26, r: 0.11 },
        ];
        for (const c of craters) {
          sctx.beginPath();
          sctx.arc(moonX + c.dx * moonR, moonY + c.dy * moonR, c.r * moonR, 0, Math.PI * 2);
          sctx.fillStyle = "rgba(8, 28, 43, 0.22)";
          sctx.fill();
        }
        sctx.beginPath();
        sctx.arc(moonX + moonR * 0.55, moonY + moonR * 0.35, moonR * 0.95, 0, Math.PI * 2);
        sctx.fillStyle = "rgba(8, 28, 43, 0.42)";
        sctx.fill();
        sctx.restore();

        const seaGrad = sctx.createLinearGradient(0, horizonY, 0, height);
        seaGrad.addColorStop(0, "rgba(14, 48, 72, 0.62)");
        seaGrad.addColorStop(0.55, "rgba(18, 62, 92, 0.52)");
        seaGrad.addColorStop(1, "rgba(10, 34, 54, 0.6)");
        sctx.fillStyle = seaGrad;
        sctx.fillRect(0, horizonY, width, height - horizonY);

        const seaMoonWash = sctx.createRadialGradient(
          moonX,
          horizonY,
          4,
          moonX,
          horizonY + (height - horizonY) * 0.4,
          width * 0.28,
        );
        seaMoonWash.addColorStop(0, "rgba(242, 220, 178, 0.2)");
        seaMoonWash.addColorStop(1, "rgba(242, 220, 178, 0)");
        sctx.fillStyle = seaMoonWash;
        sctx.fillRect(0, horizonY, width, height - horizonY);

        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(width, horizonY);
        sctx.strokeStyle = "rgba(207, 160, 84, 0.36)";
        sctx.lineWidth = 1.1;
        sctx.stroke();

        // Pre-render single reusable cloud puff sprite
        cloudPuffCanvas = document.createElement("canvas");
        cloudPuffCanvas.width = 128;
        cloudPuffCanvas.height = 128;
        const pctx = cloudPuffCanvas.getContext("2d");
        if (pctx) {
          const grad = pctx.createRadialGradient(64, 64, 2, 64, 64, 62);
          grad.addColorStop(0, "rgba(242, 220, 178, 0.52)");
          grad.addColorStop(0.55, "rgba(207, 160, 84, 0.28)");
          grad.addColorStop(1, "rgba(207, 160, 84, 0)");
          pctx.fillStyle = grad;
          pctx.fillRect(0, 0, 128, 128);
        }
      }
    }

    function resize(force = false) {
      if (!canvas) {
        return;
      }
      const nextWidth = canvas.clientWidth || window.innerWidth;
      const nextHeight = canvas.clientHeight || window.innerHeight;
      if (nextWidth <= 0 || nextHeight <= 0) {
        return;
      }
      if (!force && width > 0 && nextWidth === width && Math.abs(nextHeight - height) < 120) {
        return;
      }
      const widthChanged = Math.abs(nextWidth - width) > 2;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged || (stars.length === 0 && coastalClouds.length === 0)) {
        initParticles();
      }
      buildStaticCaches();
    }

    function drawStarlitFrame(time: number, dt: number) {
      if (!ctx) {
        return;
      }
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.001;
      const horizonY = height * 0.62;

      // 1. Blit pre-rendered starlit sky, road, street lights, mandap pavilion & water
      if (staticBgCanvas) {
        ctx.drawImage(staticBgCanvas, 0, 0, width, height);
      }

      // 2. Calm twinkling starfield in the upper sky (matching lagoon's gentle cadence)
      for (const s of stars) {
        const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * s.twinkleSpeed + s.phase));
        const rgb = s.tint === "gold" ? "207, 160, 84" : "242, 220, 178";

        if (s.kind === "flare") {
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.strokeStyle = `rgba(${rgb}, ${0.65 * twinkle})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(-3.5, 0);
          ctx.lineTo(3.5, 0);
          ctx.moveTo(0, -3.5);
          ctx.lineTo(0, 3.5);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(s.kind === "distant" ? 0.55 : 0.8) * twinkle})`;
          ctx.fill();
        }
      }

      // Soft drifting night clouds
      for (const cloud of coastalClouds) {
        if (!reducedMotion) {
          cloud.x += cloud.speed * dt;
          if (cloud.x - cloud.width > width) {
            cloud.x = -cloud.width;
          }
        }
        if (cloudPuffCanvas) {
          ctx.save();
          ctx.globalAlpha = cloud.alpha;
          const puffs = [
            {
              dx: -cloud.width * 0.26,
              dy: cloud.height * 0.12,
              rx: cloud.width * 0.32,
              ry: cloud.height * 0.6,
            },
            { dx: 0, dy: -cloud.height * 0.1, rx: cloud.width * 0.42, ry: cloud.height * 0.78 },
            {
              dx: cloud.width * 0.28,
              dy: cloud.height * 0.14,
              rx: cloud.width * 0.3,
              ry: cloud.height * 0.56,
            },
          ];
          for (const puff of puffs) {
            ctx.drawImage(
              cloudPuffCanvas,
              cloud.x + puff.dx - puff.rx,
              cloud.y + puff.dy - puff.ry,
              puff.rx * 2,
              puff.ry * 2,
            );
          }
          ctx.restore();
        }
      }

      // 3. Warm-gold mandap lamp, street-light reflections & shoreline diyas
      const pavX = width < 640 ? width * 0.76 : width * 0.78;
      const pavW = Math.min(92, Math.max(64, width * 0.14));
      const pavH = pavW * 0.62;
      const lampFlicker = 0.88 + 0.12 * Math.sin(t * 3.8);

      // Street light water reflections
      const lampCount = width < 640 ? 4 : 6;
      for (let i = 0; i < lampCount; i++) {
        const lx = width * ((i + 0.6) / lampCount) + 4;
        if (Math.abs(lx - 4 - pavX) < pavW * 0.72) {
          continue;
        }
        const f = 0.85 + 0.15 * Math.sin(t * 2.8 + i * 1.4);
        for (let r = 0; r < 4; r++) {
          const ry = horizonY + 8 + r * 8;
          const shift = Math.sin(t * 1.8 + i * 1.5 + r) * (2 + r);
          ctx.beginPath();
          ctx.ellipse(lx + shift, ry, 7 - r * 1.1, 1.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 210, 134, ${(0.24 - r * 0.045) * f})`;
          ctx.fill();
        }
      }

      // Hanging lamp inside the mandap
      const lampX = pavX;
      const lampY = horizonY - pavH * 0.38;
      const lampGlow = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, 18);
      lampGlow.addColorStop(0, `rgba(255, 236, 184, ${0.85 * lampFlicker})`);
      lampGlow.addColorStop(0.45, `rgba(212, 166, 86, ${0.32 * lampFlicker})`);
      lampGlow.addColorStop(1, "rgba(212, 166, 86, 0)");
      ctx.fillStyle = lampGlow;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lampX, lampY, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 248, 224, 0.96)";
      ctx.fill();

      // Shoreline diya lamps + water reflections below the mandap
      const diyaXs = [pavX - pavW * 0.52, pavX + pavW * 0.52, width * 0.44];
      for (let i = 0; i < diyaXs.length; i++) {
        const dx = diyaXs[i];
        const dy = horizonY - 5;
        const f = 0.82 + 0.18 * Math.sin(t * 4.4 + i * 1.9);

        const dg = ctx.createRadialGradient(dx, dy, 0.5, dx, dy, 10);
        dg.addColorStop(0, `rgba(255, 232, 168, ${0.85 * f})`);
        dg.addColorStop(1, "rgba(212, 166, 86, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, 10, 0, Math.PI * 2);
        ctx.fill();

        // Shimmering reflection streaks in the water below each lamp
        for (let r = 0; r < 5; r++) {
          const ry = horizonY + 8 + r * 9;
          const shift = Math.sin(t * 2 + i * 1.7 + r * 1.1) * (2.5 + r * 1.2);
          const rw = (8 - r * 1.1) * (i < 2 ? 1.1 : 0.85);
          ctx.beginPath();
          ctx.ellipse(dx + shift, ry, rw, 1.3, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 210, 134, ${(0.34 - r * 0.055) * f})`;
          ctx.fill();
        }
      }

      // Gentle ambient ripples & concentric lake rings
      for (let w = 0; w < 5; w++) {
        const wy = horizonY + 20 + w * ((height - horizonY - 28) / 5);
        const wx = ((w * 0.24 + (reducedMotion ? 0 : t * 0.014)) % 1) * width;
        ctx.beginPath();
        ctx.moveTo(wx - 22, wy);
        ctx.lineTo(wx + 22, wy);
        ctx.strokeStyle = "rgba(180, 208, 244, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let rp = 0; rp < 3; rp++) {
        const cycle = ((reducedMotion ? 0.3 : t * 0.16) + rp * 0.33) % 1;
        const rpx = width * (0.24 + rp * 0.27);
        const rpy = horizonY + 34 + rp * 22;
        const rpr = 6 + cycle * 24;
        ctx.beginPath();
        ctx.ellipse(rpx, rpy, rpr, rpr * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(170, 204, 246, ${(1 - cycle) * 0.18})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // Lantern-lit boats gliding slowly across the dark lake
      const lakeBoats = [
        { speed: 5.5, offset: 0.18, yOffset: 24, scale: 0.72, dir: 1 as const },
        { speed: 7.2, offset: 0.65, yOffset: 54, scale: 0.96, dir: -1 as const },
      ];
      for (const spec of lakeBoats) {
        const bx =
          spec.dir > 0
            ? (((reducedMotion ? 0 : t * spec.speed) + width * spec.offset) % (width + 80)) - 40
            : width +
              40 -
              (((reducedMotion ? 0 : t * spec.speed) + width * spec.offset) % (width + 80));
        const by = horizonY + spec.yOffset + Math.sin(t * 1.4 + spec.offset * 10) * 1.4;
        const s = spec.scale;

        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(spec.dir, 1);

        // Dark hull
        ctx.beginPath();
        ctx.moveTo(-14 * s, 0);
        ctx.quadraticCurveTo(0, 6 * s, 16 * s, 0);
        ctx.lineTo(11 * s, 4 * s);
        ctx.lineTo(-10 * s, 4 * s);
        ctx.closePath();
        ctx.fillStyle = "#040b18";
        ctx.fill();

        // Bow lantern & warm glow
        const lg = ctx.createRadialGradient(12 * s, -2 * s, 0.5, 12 * s, -2 * s, 10 * s);
        lg.addColorStop(0, "rgba(255, 224, 152, 0.85)");
        lg.addColorStop(1, "rgba(212, 166, 86, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(12 * s, -2 * s, 10 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(12 * s, -2 * s, 1.5 * s, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 246, 214, 0.96)";
        ctx.fill();
        ctx.restore();
      }

      // 4. Gentle fireflies near the shoreline
      for (const f of fireflies) {
        const fx = f.baseX + Math.sin((reducedMotion ? 0 : t) * f.speedX + f.phase) * f.ampX;
        const fy = f.baseY + Math.cos((reducedMotion ? 0 : t) * f.speedY + f.phase * 1.3) * f.ampY;
        const glowPulse =
          0.18 + 0.82 * (0.5 + 0.5 * Math.sin((reducedMotion ? 0 : t) * f.pulseSpeed + f.phase));

        const halo = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.radius * 4);
        halo.addColorStop(0, `rgba(255, 228, 152, ${0.5 * glowPulse})`);
        halo.addColorStop(1, "rgba(212, 166, 86, 0)");
        ctx.beginPath();
        ctx.arc(fx, fy, f.radius * 4, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(fx, fy, f.radius * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 246, 212, ${0.92 * glowPulse})`;
        ctx.fill();
      }
    }

    function drawLagoonFrame(time: number, dt: number) {
      if (!ctx) {
        return;
      }
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.001;
      const horizonY = height * 0.62;

      // 1. Blit pre-rendered night sky, moon, sea gradient & horizon line
      if (staticBgCanvas) {
        ctx.drawImage(staticBgCanvas, 0, 0, width, height);
      }

      // Twinkling night stars & star sparkles (2 colors: pearl & antique gold)
      const nightStarCount = width < 640 ? 34 : 52;
      for (let i = 0; i < nightStarCount; i++) {
        const sx = ((i * 197 + 43) % 100) * 0.01 * width;
        const sy = ((i * 131 + 19) % 100) * 0.01 * (horizonY - 18);
        const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * 1.9 + i * 1.7));
        const rgb = i % 3 === 0 ? "207, 160, 84" : "242, 220, 178";
        if (i % 9 === 0) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.strokeStyle = `rgba(${rgb}, ${0.7 * twinkle})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(-4, 0);
          ctx.lineTo(4, 0);
          ctx.moveTo(0, -4);
          ctx.lineTo(0, 4);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, i % 4 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${0.82 * twinkle})`;
          ctx.fill();
        }
      }

      for (const cloud of coastalClouds) {
        if (!reducedMotion) {
          cloud.x += cloud.speed * dt;
          if (cloud.x - cloud.width > width) {
            cloud.x = -cloud.width;
          }
        }
        if (cloudPuffCanvas) {
          ctx.save();
          ctx.globalAlpha = cloud.alpha;
          const puffs = [
            {
              dx: -cloud.width * 0.26,
              dy: cloud.height * 0.12,
              rx: cloud.width * 0.32,
              ry: cloud.height * 0.55,
            },
            { dx: 0, dy: -cloud.height * 0.08, rx: cloud.width * 0.4, ry: cloud.height * 0.72 },
            {
              dx: cloud.width * 0.28,
              dy: cloud.height * 0.14,
              rx: cloud.width * 0.3,
              ry: cloud.height * 0.52,
            },
          ];
          for (const puff of puffs) {
            ctx.drawImage(
              cloudPuffCanvas,
              cloud.x + puff.dx - puff.rx,
              cloud.y + puff.dy - puff.ry,
              puff.rx * 2,
              puff.ry * 2,
            );
          }
          ctx.restore();
        }
      }

      for (const bird of coastalBirds) {
        if (!reducedMotion) {
          bird.x += bird.speed * dt;
          bird.y += Math.sin(t * 1.1 + bird.phase) * 0.14 * dt;
          if (bird.x > width + 30) {
            bird.x = -30;
          }
        }
        const flap = Math.sin(t * 3.8 + bird.phase) * (bird.size * 0.38);
        ctx.beginPath();
        ctx.moveTo(bird.x - bird.size, bird.y - flap);
        ctx.quadraticCurveTo(bird.x - bird.size * 0.45, bird.y - bird.size * 0.45, bird.x, bird.y);
        ctx.quadraticCurveTo(
          bird.x + bird.size * 0.45,
          bird.y - bird.size * 0.45,
          bird.x + bird.size,
          bird.y - flap,
        );
        ctx.strokeStyle = "rgba(242, 220, 178, 0.62)";
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 2. Night Sea waves & perspective moonlight shimmer (static sea/horizon pre-rendered)
      const moonX = width * 0.8;

      // Five layered rolling sea waves across the night ocean
      for (let w = 0; w < 5; w++) {
        const progress = w / 4;
        const waveY = horizonY + 18 + progress * (height - horizonY - 36);
        const speed = 1.25 - w * 0.16;
        ctx.beginPath();
        for (let x = 0; x <= width + 24; x += 24) {
          const y =
            waveY +
            Math.sin(x * (0.015 - w * 0.0015) + t * speed + w * 1.9) * (3 + w * 1.4) +
            Math.cos(x * 0.008 - t * 0.65 + w) * (1.5 + w * 0.5);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle =
          w < 2
            ? `rgba(207, 160, 84, ${0.36 - w * 0.05})`
            : `rgba(242, 220, 178, ${0.24 + w * 0.05})`;
        ctx.lineWidth = 1.1 + w * 0.2;
        ctx.stroke();
      }

      // Perspective moonlight shimmer glints across the sea
      const glintCount = 10;
      for (let i = 0; i < glintCount; i++) {
        const progress = i / (glintCount - 1);
        const ry = horizonY + 10 + progress * (height - horizonY - 32);
        const halfW = (12 + progress * 38) * (0.75 + 0.25 * Math.sin(t * 2.2 + i * 1.3));
        const rx = moonX + Math.sin(t * 1.4 + i * 1.9) * (6 + progress * 12);
        ctx.beginPath();
        ctx.moveTo(rx - halfW, ry);
        ctx.lineTo(rx + halfW, ry);
        ctx.strokeStyle = `rgba(242, 220, 178, ${0.55 - progress * 0.32})`;
        ctx.lineWidth = 1.3 + progress * 0.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 3. Sailing boats (small distant near horizon + larger closer in the sea)
      for (let b = 0; b < BOAT_SPECS.length; b++) {
        const boat = BOAT_SPECS[b];
        const span = width + 100;
        const rawX = ((reducedMotion ? 0 : t * boat.speed) + width * boat.offset) % span;
        const bx = boat.dir === 1 ? rawX - 50 : width + 50 - rawX;
        const by = horizonY + boat.yOffset + Math.sin(t * 1.7 + b * 1.6) * (1.5 + boat.scale * 0.8);
        const tilt = Math.sin(t * 1.4 + b * 1.6) * 0.05;

        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(boat.dir * boat.scale, boat.scale);
        ctx.rotate(tilt);

        // Hull
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.lineTo(10, 5);
        ctx.lineTo(-10, 5);
        ctx.closePath();
        ctx.fillStyle = "rgba(14, 42, 63, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(207, 160, 84, 0.65)";
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Main sail
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(0, -18);
        ctx.lineTo(11, -2);
        ctx.closePath();
        ctx.fillStyle = "rgba(242, 220, 178, 0.78)";
        ctx.fill();

        // Tiny lantern on mast (primary pearl)
        ctx.beginPath();
        ctx.arc(-2, -9, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242, 220, 178, 0.95)";
        ctx.fill();

        ctx.restore();
      }

      // 4. Multiple jumping fishes arcing out of the ocean with water splash rings
      if (!reducedMotion) {
        if (jumpingFishes.length < 3 && time >= nextFishJumpAt) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          const startX = width * (0.12 + Math.random() * 0.76);
          jumpingFishes.push({
            startX,
            endX: startX + dir * (44 + Math.random() * 38),
            baseY: horizonY + (height - horizonY) * (0.3 + Math.random() * 0.45),
            peakHeight: 24 + Math.random() * 20,
            life: 0,
            maxLife: 68 + Math.round(Math.random() * 14),
            size: 6.5 + Math.random() * 3,
          });
          nextFishJumpAt = time + 1_300 + Math.random() * 1_600;
        }

        for (let i = jumpingFishes.length - 1; i >= 0; i--) {
          const fish = jumpingFishes[i];
          fish.life += dt;
          const p = fish.life / fish.maxLife;
          const fx = fish.startX + (fish.endX - fish.startX) * p;
          const fy = fish.baseY - Math.sin(p * Math.PI) * fish.peakHeight;
          const dx = fish.endX - fish.startX;
          const dy = -Math.cos(p * Math.PI) * Math.PI * fish.peakHeight;
          const angle = Math.atan2(dy, dx);

          // Entry/exit water ripple
          if (p < 0.25 || p > 0.75) {
            const rippleR = (p < 0.25 ? p * 4 : (p - 0.75) * 4) * 14;
            const rippleX = p < 0.25 ? fish.startX : fish.endX;
            ctx.beginPath();
            ctx.ellipse(rippleX, fish.baseY, rippleR, rippleR * 0.32, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(242, 220, 178, ${0.45 * (1 - rippleR / 14)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Fish body & tail (2 colors: pearl body, ocean-teal tail)
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(angle);
          const s = fish.size;
          ctx.beginPath();
          ctx.moveTo(s, 0);
          ctx.quadraticCurveTo(0, -s * 0.45, -s * 0.85, 0);
          ctx.quadraticCurveTo(0, s * 0.45, s, 0);
          ctx.fillStyle = "rgba(242, 220, 178, 0.88)";
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(-s * 0.75, 0);
          ctx.lineTo(-s * 1.35, -s * 0.38);
          ctx.lineTo(-s * 1.35, s * 0.38);
          ctx.closePath();
          ctx.fillStyle = "rgba(207, 160, 84, 0.88)";
          ctx.fill();
          ctx.restore();

          if (fish.life >= fish.maxLife) {
            jumpingFishes.splice(i, 1);
          }
        }
      }
    }

    function render(time: number) {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = lastTime > 0 ? Math.min((time - lastTime) / 16.6667, 3) : 1;
      lastTime = time;
      if (theme === "starlit") {
        drawStarlitFrame(time, dt);
      } else {
        drawLagoonFrame(time, dt);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    function restartLoop() {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (paused) {
        return;
      }
      lastTime = 0;
      if (reducedMotion) {
        render(0);
      } else {
        rafId = window.requestAnimationFrame(render);
      }
    }

    function onVisibilityChange() {
      paused = document.hidden;
      if (!paused) {
        if (!canvas || canvas.width === 0 || canvas.height === 0 || !staticBgCanvas) {
          resize(true);
        }
        restartLoop();
      } else if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function onPageShow() {
      paused = document.hidden;
      resize(true);
      restartLoop();
    }

    function onResize() {
      resize(false);
    }

    function onOrientationChange() {
      resize(true);
      restartLoop();
    }

    resize(true);
    restartLoop();

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onOrientationChange);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientationChange);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

export function Backdrop({ theme }: BackdropProps) {
  const glows = backdropGlows[theme];

  return (
    <div
      aria-hidden="true"
      className="fixed-backdrop pointer-events-none overflow-hidden opacity-85 motion-safe:animate-[backdrop-reveal_0.95s_cubic-bezier(0.22,1,0.36,1)_both]"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            theme === "starlit"
              ? "linear-gradient(180deg, transparent 0%, transparent 45%, rgba(28, 62, 120, 0.12) 100%)"
              : "linear-gradient(180deg, transparent 0%, transparent 45%, rgba(110, 181, 214, 0.08) 100%)",
            "radial-gradient(circle at 18% 18%, color-mix(in srgb, var(--theme-surface) 75%, transparent) 0%, transparent 52%)",
            "radial-gradient(circle at 84% 20%, color-mix(in srgb, var(--theme-secondary) 11%, transparent) 0%, transparent 48%)",
            "radial-gradient(circle at 78% 84%, color-mix(in srgb, var(--theme-primary) 9%, transparent) 0%, transparent 52%)",
          ].join(", "),
        }}
      />
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-28 -right-20 h-[34rem] w-[34rem] rounded-full blur-3xl will-change-transform motion-safe:animate-[float-slow_10s_ease-in-out_infinite]"
          style={{
            background: `radial-gradient(circle, ${glows.topRight} 0%, transparent 68%)`,
          }}
        />
        <div
          className="absolute -bottom-32 -left-20 h-[36rem] w-[36rem] rounded-full blur-3xl will-change-transform motion-safe:animate-[float-reverse_13s_ease-in-out_infinite]"
          style={{
            animationDelay: "-4s",
            background: `radial-gradient(circle, ${glows.bottomLeft} 0%, transparent 68%)`,
          }}
        />
        <div
          className="absolute top-1/3 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full blur-3xl motion-safe:animate-[shimmer-pulse_7s_ease-in-out_infinite]"
          style={{
            background: `radial-gradient(ellipse, ${glows.center} 0%, transparent 72%)`,
          }}
        />

        <ThemeCanvas theme={theme} />

        {/* Stationary horizon glow */}
        <div
          className="absolute inset-x-0 -bottom-24 h-72 rounded-full opacity-35 blur-3xl"
          style={{
            background:
              theme === "starlit"
                ? "radial-gradient(ellipse at 50% 80%, rgba(212, 166, 86, 0.16) 0%, rgba(30, 64, 128, 0.14) 45%, transparent 72%)"
                : "radial-gradient(ellipse at 50% 80%, rgba(207, 160, 84, 0.18) 0%, transparent 70%)",
          }}
        />
      </div>
      {/* Subtle stationery paper grain overlay */}
      {GRAIN_PATTERN_URL && (
        <div
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-[0.35]"
          style={{ backgroundImage: `url(${GRAIN_PATTERN_URL})`, backgroundRepeat: "repeat" }}
        />
      )}
    </div>
  );
}
