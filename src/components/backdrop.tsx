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
    topRight: "rgba(86, 90, 102, 0.14)",
    bottomLeft: "rgba(56, 60, 70, 0.24)",
    center: "rgba(24, 27, 32, 0.48)",
  },
  lagoon: {
    topRight: "rgba(207, 160, 84, 0.18)",
    bottomLeft: "rgba(14, 42, 63, 0.38)",
    center: "rgba(14, 42, 63, 0.5)",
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

interface RocketFlight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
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

interface ConstellationLink {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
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
    const constellationLinks: ConstellationLink[] = [];
    const coastalBirds: CoastalBird[] = [];
    const coastalClouds: CoastalCloud[] = [];
    let shootingStar: ShootingStar | null = null;
    let nextShootingStarAt = 2_200;
    let rocketFlight: RocketFlight | null = null;
    let nextRocketAt = 1_500;
    const jumpingFishes: JumpingFish[] = [];
    let nextFishJumpAt = 800;

    function initParticles() {
      stars.length = 0;
      constellationLinks.length = 0;
      coastalBirds.length = 0;
      coastalClouds.length = 0;

      if (theme === "starlit") {
        // Stratified grid + jitter so stars spread evenly across the entire sky without clumping
        const cols = width < 640 ? 7 : 10;
        const rows = width < 640 ? 10 : 9;
        const cellW = width / cols;
        const cellH = height / rows;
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
              radius:
                kind === "flare"
                  ? 2 + Math.random() * 2
                  : kind === "star"
                    ? 1 + Math.random() * 1.3
                    : 0.6 + Math.random() * 0.75,
              phase: Math.random() * Math.PI * 2,
              twinkleSpeed: 0.0012 + Math.random() * 0.0028,
              kind,
              tint,
            });
          }
        }

        const flares = stars.filter((s) => s.kind === "flare");
        const maxLinkDist = Math.min(width, height) * 0.24;
        for (let i = 0; i < flares.length; i++) {
          for (let j = i + 1; j < flares.length; j++) {
            const dist = Math.hypot(flares[i].x - flares[j].x, flares[i].y - flares[j].y);
            if (dist < maxLinkDist) {
              constellationLinks.push({
                x1: flares[i].x,
                y1: flares[i].y,
                x2: flares[j].x,
                y2: flares[j].y,
                alpha: (1 - dist / maxLinkDist) * 0.16,
              });
            }
          }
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
        // Pre-render static space-gray nebula, Milky Way band, orbital rings & degree ticks
        const nebula = sctx.createRadialGradient(
          width * 0.5,
          height * 0.36,
          20,
          width * 0.5,
          height * 0.36,
          Math.max(width, height) * 0.65,
        );
        nebula.addColorStop(0, "rgba(58, 62, 72, 0.2)");
        nebula.addColorStop(0.5, "rgba(92, 96, 108, 0.06)");
        nebula.addColorStop(1, "rgba(16, 18, 21, 0)");
        sctx.fillStyle = nebula;
        sctx.fillRect(0, 0, width, height);

        sctx.save();
        sctx.translate(width * 0.5, height * 0.45);
        sctx.rotate(-0.42);
        const milkyWay = sctx.createLinearGradient(0, -height * 0.18, 0, height * 0.18);
        milkyWay.addColorStop(0, "rgba(72, 78, 92, 0)");
        milkyWay.addColorStop(0.5, "rgba(220, 224, 232, 0.07)");
        milkyWay.addColorStop(1, "rgba(72, 78, 92, 0)");
        sctx.fillStyle = milkyWay;
        sctx.fillRect(-width, -height * 0.18, width * 2, height * 0.36);
        sctx.restore();

        const orbitCenterX = width * 0.5;
        const orbitCenterY = height * 0.47;
        const baseRadius = Math.min(width, height) * 0.42;
        const staticOrbits = [
          { rx: baseRadius * 1.05, ry: baseRadius * 0.54, dashed: false },
          { rx: baseRadius * 1.32, ry: baseRadius * 0.68, dashed: false },
          { rx: baseRadius * 1.6, ry: baseRadius * 0.82, dashed: true },
          { rx: baseRadius * 1.88, ry: baseRadius * 0.96, dashed: false },
        ];

        sctx.save();
        sctx.translate(orbitCenterX, orbitCenterY);
        sctx.rotate(-0.22);

        sctx.beginPath();
        sctx.arc(0, 0, 1.8, 0, Math.PI * 2);
        sctx.fillStyle = "rgba(245, 223, 176, 0.55)";
        sctx.fill();

        for (let i = 0; i < staticOrbits.length; i++) {
          const orbit = staticOrbits[i];
          sctx.beginPath();
          sctx.ellipse(0, 0, orbit.rx, orbit.ry, 0, 0, Math.PI * 2);
          sctx.strokeStyle = `rgba(245, 223, 176, ${0.15 - i * 0.022})`;
          sctx.lineWidth = 0.9;
          sctx.setLineDash(orbit.dashed ? [4, 6] : []);
          sctx.stroke();
        }
        sctx.setLineDash([]);

        for (let tick = 0; tick < 24; tick++) {
          const a = (tick / 24) * Math.PI * 2;
          const inner = tick % 6 === 0 ? 0.96 : 0.985;
          sctx.beginPath();
          sctx.moveTo(
            Math.cos(a) * staticOrbits[2].rx * inner,
            Math.sin(a) * staticOrbits[2].ry * inner,
          );
          sctx.lineTo(
            Math.cos(a) * staticOrbits[2].rx * 1.015,
            Math.sin(a) * staticOrbits[2].ry * 1.015,
          );
          sctx.strokeStyle = "rgba(245, 223, 176, 0.18)";
          sctx.lineWidth = 0.8;
          sctx.stroke();
        }
        sctx.restore();
      } else {
        // Pre-render static night sky, moon, craters, sea gradient, moonlight wash & horizon line
        const horizonY = height * 0.62;
        const moonX = width * 0.8;
        const moonR = Math.min(26, Math.max(18, width * 0.03));
        const moonY = horizonY - moonR * 2.1;

        const skyNightWash = sctx.createLinearGradient(0, 0, 0, horizonY);
        skyNightWash.addColorStop(0, "rgba(6, 16, 30, 0.48)");
        skyNightWash.addColorStop(0.6, "rgba(14, 38, 66, 0.24)");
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

    function resize() {
      if (!canvas) {
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
      buildStaticCaches();
    }

    function drawStarlitFrame(time: number, dt: number) {
      if (!ctx) {
        return;
      }
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.001;

      // 1. Blit pre-rendered nebula, Milky Way & static orbital rings
      if (staticBgCanvas) {
        ctx.drawImage(staticBgCanvas, 0, 0, width, height);
      }

      // Distant spiral galaxy in the lower-left cosmos
      ctx.save();
      ctx.translate(width * 0.16, height * 0.74);
      ctx.rotate(-0.35 + (reducedMotion ? 0 : t * 0.02));
      const galaxyGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, 32);
      galaxyGlow.addColorStop(0, "rgba(245, 223, 176, 0.42)");
      galaxyGlow.addColorStop(0.35, "rgba(224, 170, 88, 0.16)");
      galaxyGlow.addColorStop(1, "rgba(224, 170, 88, 0)");
      ctx.fillStyle = galaxyGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();

      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        for (let step = 0; step <= 22; step++) {
          const a = step * 0.24 + arm * Math.PI;
          const r = step * 1.35;
          const gx = Math.cos(a) * r;
          const gy = Math.sin(a) * r * 0.52;
          if (step === 0) {
            ctx.moveTo(gx, gy);
          } else {
            ctx.lineTo(gx, gy);
          }
        }
        ctx.strokeStyle = "rgba(245, 223, 176, 0.22)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();

      // 2. Enlarged tilted orbital rings framing the hero cleanly without crossing couple names
      const orbitCenterX = width * 0.5;
      const orbitCenterY = height * 0.47;
      const baseRadius = Math.min(width, height) * 0.42;
      const orbits = [
        { rx: baseRadius * 1.05, ry: baseRadius * 0.54, speed: 0.08, phase: 0.5, nodeSize: 3.4 },
        { rx: baseRadius * 1.32, ry: baseRadius * 0.68, speed: -0.055, phase: 1.9, nodeSize: 6.2 },
        { rx: baseRadius * 1.6, ry: baseRadius * 0.82, speed: 0.038, phase: 3.8, nodeSize: 5.5 },
        { rx: baseRadius * 1.88, ry: baseRadius * 0.96, speed: -0.025, phase: 5.1, nodeSize: 4.4 },
      ];

      ctx.save();
      ctx.translate(orbitCenterX, orbitCenterY);
      ctx.rotate(-0.22);

      for (let i = 0; i < orbits.length; i++) {
        const orbit = orbits[i];

        const angle = (reducedMotion ? 0 : t * orbit.speed) + orbit.phase;
        const nx = Math.cos(angle) * orbit.rx;
        const ny = Math.sin(angle) * orbit.ry;

        const trailDir = orbit.speed >= 0 ? -1 : 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, orbit.rx, orbit.ry, 0, angle, angle + trailDir * 0.3, trailDir < 0);
        ctx.strokeStyle = "rgba(224, 170, 88, 0.32)";
        ctx.lineWidth = 1.3;
        ctx.stroke();

        if (i === 0) {
          // Orbit 1: Twin golden stars symbolizing the couple
          const twinAngle = angle + Math.PI;
          const points = [
            { px: nx, py: ny },
            { px: Math.cos(twinAngle) * orbit.rx, py: Math.sin(twinAngle) * orbit.ry },
          ];
          for (const pt of points) {
            const g = ctx.createRadialGradient(pt.px, pt.py, 0, pt.px, pt.py, orbit.nodeSize * 3.4);
            g.addColorStop(0, "rgba(245, 223, 176, 0.95)");
            g.addColorStop(0.45, "rgba(224, 170, 88, 0.38)");
            g.addColorStop(1, "rgba(224, 170, 88, 0)");
            ctx.beginPath();
            ctx.arc(pt.px, pt.py, orbit.nodeSize * 3.4, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pt.px, pt.py, orbit.nodeSize * 0.7, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 248, 232, 0.95)";
            ctx.fill();
          }

          // Small inner warm-gold planet
          const p1Angle = angle + Math.PI * 0.52;
          const p1x = Math.cos(p1Angle) * orbit.rx;
          const p1y = Math.sin(p1Angle) * orbit.ry;
          const p1Surf = ctx.createRadialGradient(p1x - 1, p1y - 1, 0.5, p1x, p1y, 3.6);
          p1Surf.addColorStop(0, "rgba(245, 223, 176, 0.95)");
          p1Surf.addColorStop(1, "rgba(176, 128, 56, 0.9)");
          ctx.beginPath();
          ctx.arc(p1x, p1y, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = p1Surf;
          ctx.fill();
        } else if (i === 1) {
          // Orbit 2: Cratered Moon orbiting smoothly
          const mr = orbit.nodeSize;
          const moonGlow = ctx.createRadialGradient(nx, ny, mr * 0.4, nx, ny, mr * 3.5);
          moonGlow.addColorStop(0, "rgba(245, 239, 228, 0.34)");
          moonGlow.addColorStop(1, "rgba(245, 239, 228, 0)");
          ctx.beginPath();
          ctx.arc(nx, ny, mr * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = moonGlow;
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.arc(nx, ny, mr, 0, Math.PI * 2);
          ctx.clip();
          const mSurf = ctx.createRadialGradient(nx - mr * 0.3, ny - mr * 0.3, 1, nx, ny, mr);
          mSurf.addColorStop(0, "rgba(255, 252, 244, 0.96)");
          mSurf.addColorStop(0.65, "rgba(232, 220, 198, 0.92)");
          mSurf.addColorStop(1, "rgba(176, 162, 138, 0.85)");
          ctx.fillStyle = mSurf;
          ctx.fillRect(nx - mr, ny - mr, mr * 2, mr * 2);
          ctx.beginPath();
          ctx.arc(nx - mr * 0.25, ny - mr * 0.15, mr * 0.2, 0, Math.PI * 2);
          ctx.arc(nx + mr * 0.2, ny + mr * 0.22, mr * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(138, 126, 108, 0.35)";
          ctx.fill();
          ctx.restore();

          // Copper-gold Mars-like planet opposite the Moon
          const marsAngle = angle + Math.PI;
          const mx = Math.cos(marsAngle) * orbit.rx;
          const my = Math.sin(marsAngle) * orbit.ry;
          const m2Surf = ctx.createRadialGradient(mx - 1.5, my - 1.5, 1, mx, my, 4.8);
          m2Surf.addColorStop(0, "rgba(242, 204, 152, 0.95)");
          m2Surf.addColorStop(1, "rgba(182, 112, 62, 0.9)");
          ctx.beginPath();
          ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = m2Surf;
          ctx.fill();
        } else if (i === 2) {
          // Orbit 3: Ringed Saturn planet + orbiting moonlet
          const pr = orbit.nodeSize;
          const pGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, pr * 3.2);
          pGlow.addColorStop(0, "rgba(245, 223, 176, 0.55)");
          pGlow.addColorStop(1, "rgba(224, 170, 88, 0)");
          ctx.beginPath();
          ctx.arc(nx, ny, pr * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = pGlow;
          ctx.fill();

          const pSurf = ctx.createRadialGradient(nx - pr * 0.3, ny - pr * 0.3, 1, nx, ny, pr);
          pSurf.addColorStop(0, "rgba(255, 242, 212, 0.95)");
          pSurf.addColorStop(1, "rgba(208, 152, 72, 0.92)");
          ctx.beginPath();
          ctx.arc(nx, ny, pr, 0, Math.PI * 2);
          ctx.fillStyle = pSurf;
          ctx.fill();

          ctx.save();
          ctx.translate(nx, ny);
          ctx.rotate(-0.35);
          ctx.beginPath();
          ctx.ellipse(0, 0, pr * 2.1, pr * 0.62, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(245, 223, 176, 0.75)";
          ctx.lineWidth = 1.05;
          ctx.stroke();

          const moonletAngle = (reducedMotion ? 0 : t * 0.6) + 0.8;
          ctx.beginPath();
          ctx.arc(
            Math.cos(moonletAngle) * pr * 2.6,
            Math.sin(moonletAngle) * pr * 1.1,
            1.2,
            0,
            Math.PI * 2,
          );
          ctx.fillStyle = "rgba(245, 239, 228, 0.88)";
          ctx.fill();
          ctx.restore();

          // Banded bronze-gold gas giant opposite Saturn
          const jAngle = angle + Math.PI;
          const jx = Math.cos(jAngle) * orbit.rx;
          const jy = Math.sin(jAngle) * orbit.ry;
          const jr = 6.8;
          ctx.save();
          ctx.beginPath();
          ctx.arc(jx, jy, jr, 0, Math.PI * 2);
          ctx.clip();
          const jSurf = ctx.createRadialGradient(jx - 2, jy - 2, 1, jx, jy, jr);
          jSurf.addColorStop(0, "rgba(248, 232, 198, 0.95)");
          jSurf.addColorStop(1, "rgba(176, 134, 72, 0.92)");
          ctx.fillStyle = jSurf;
          ctx.fillRect(jx - jr, jy - jr, jr * 2, jr * 2);
          ctx.strokeStyle = "rgba(132, 94, 46, 0.45)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(jx - jr, jy - 2);
          ctx.lineTo(jx + jr, jy - 2);
          ctx.moveTo(jx - jr, jy + 2.2);
          ctx.lineTo(jx + jr, jy + 2.2);
          ctx.stroke();
          ctx.restore();
        } else {
          // Orbit 4: Silver-pearl planet + secondary charcoal-silver ringed planet
          const pr = orbit.nodeSize;
          const pGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, pr * 3.2);
          pGlow.addColorStop(0, "rgba(224, 226, 232, 0.48)");
          pGlow.addColorStop(1, "rgba(224, 226, 232, 0)");
          ctx.beginPath();
          ctx.arc(nx, ny, pr * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = pGlow;
          ctx.fill();

          const pSurf = ctx.createRadialGradient(nx - pr * 0.3, ny - pr * 0.3, 1, nx, ny, pr);
          pSurf.addColorStop(0, "rgba(242, 242, 245, 0.95)");
          pSurf.addColorStop(1, "rgba(156, 160, 170, 0.88)");
          ctx.beginPath();
          ctx.arc(nx, ny, pr, 0, Math.PI * 2);
          ctx.fillStyle = pSurf;
          ctx.fill();

          const p4Angle = angle + Math.PI * 0.72;
          const p4x = Math.cos(p4Angle) * orbit.rx;
          const p4y = Math.sin(p4Angle) * orbit.ry;
          const p4r = 4.2;
          const p4Surf = ctx.createRadialGradient(p4x - 1.2, p4y - 1.2, 1, p4x, p4y, p4r);
          p4Surf.addColorStop(0, "rgba(232, 234, 240, 0.92)");
          p4Surf.addColorStop(1, "rgba(116, 120, 132, 0.88)");
          ctx.beginPath();
          ctx.arc(p4x, p4y, p4r, 0, Math.PI * 2);
          ctx.fillStyle = p4Surf;
          ctx.fill();
          ctx.save();
          ctx.translate(p4x, p4y);
          ctx.rotate(0.4);
          ctx.beginPath();
          ctx.ellipse(0, 0, p4r * 1.85, p4r * 0.45, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(224, 226, 232, 0.55)";
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.restore();
        }
      }

      // Subtle astrolabe degree tick marks are pre-rendered in staticBgCanvas
      // Faint stardust belt along the outermost orbit
      const dustCount = 34;
      for (let d = 0; d < dustCount; d++) {
        const a = (d / dustCount) * Math.PI * 2 + (reducedMotion ? 0 : t * 0.03);
        const dx = Math.cos(a) * orbits[3].rx + Math.sin(d * 3.1) * 6;
        const dy = Math.sin(a) * orbits[3].ry + Math.cos(d * 2.7) * 4;
        ctx.beginPath();
        ctx.arc(dx, dy, 0.85, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(245, 223, 176, 0.32)";
        ctx.fill();
      }

      ctx.restore();

      // Satellite & probe cruising across the upper sky above the orbits
      const satSpan = width + 80;
      const satX = (((reducedMotion ? 0 : t * 14) + width * 0.25) % satSpan) - 40;
      const satY = height * 0.11 + Math.sin(t * 0.7) * 6;
      ctx.save();
      ctx.translate(satX, satY);
      ctx.rotate(0.08);
      ctx.strokeStyle = "rgba(224, 226, 232, 0.72)";
      ctx.fillStyle = "rgba(224, 226, 232, 0.22)";
      ctx.lineWidth = 0.9;
      ctx.fillRect(-10, -2.2, 6, 4.4);
      ctx.strokeRect(-10, -2.2, 6, 4.4);
      ctx.fillRect(4, -2.2, 6, 4.4);
      ctx.strokeRect(4, -2.2, 6, 4.4);
      ctx.fillStyle = "rgba(240, 211, 153, 0.92)";
      ctx.fillRect(-2.5, -3, 5, 6);
      const beacon = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 5.5));
      ctx.beginPath();
      ctx.arc(0, -4.5, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 198, 120, ${beacon})`;
      ctx.fill();
      ctx.restore();

      const probeRaw = (((reducedMotion ? 0 : t * 10) + width * 0.75) % satSpan) - 40;
      const probeX = width - probeRaw;
      const probeY = height * 0.17 + Math.cos(t * 0.6) * 5;
      ctx.save();
      ctx.translate(probeX, probeY);
      ctx.rotate(-0.12);
      ctx.strokeStyle = "rgba(245, 223, 176, 0.65)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);
      ctx.stroke();
      ctx.fillStyle = "rgba(224, 170, 88, 0.85)";
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();

      // 3. Constellation lines between nearby bright flare stars
      ctx.lineWidth = 0.7;
      for (const link of constellationLinks) {
        ctx.beginPath();
        ctx.moveTo(link.x1, link.y1);
        ctx.lineTo(link.x2, link.y2);
        ctx.strokeStyle = `rgba(240, 211, 153, ${link.alpha})`;
        ctx.stroke();
      }

      // 4. Glittering starfield & shooting stars
      for (const s of stars) {
        const wave = 0.5 + 0.5 * Math.sin(time * s.twinkleSpeed * 1.35 + s.phase);
        const pulse = 0.18 + 0.82 * (wave * wave);
        const rgb =
          s.tint === "gold"
            ? "242, 223, 184"
            : s.tint === "ice"
              ? "224, 228, 236"
              : "248, 245, 238";

        if (s.kind === "flare") {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 0.72, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${0.9 * pulse})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * (0.85 + pulse * 0.25), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(s.kind === "distant" ? 0.55 : 0.9) * pulse})`;
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        if (!rocketFlight && time >= nextRocketAt) {
          rocketFlight = {
            x: width * 0.06,
            y: height * (0.8 + Math.random() * 0.12),
            vx: 1.4 + Math.random() * 0.45,
            vy: -(0.2 + Math.random() * 0.12),
            life: 0,
            maxLife: 340,
          };
          nextRocketAt = time + 9_000 + Math.random() * 5_000;
        }

        if (rocketFlight) {
          rocketFlight.x += rocketFlight.vx * dt;
          rocketFlight.y += rocketFlight.vy * dt;
          rocketFlight.life += dt;

          const fade = Math.sin((rocketFlight.life / rocketFlight.maxLife) * Math.PI);
          const angle = Math.atan2(rocketFlight.vy, rocketFlight.vx);
          const flicker = 0.7 + 0.3 * Math.sin(t * 28);

          ctx.save();
          ctx.translate(rocketFlight.x, rocketFlight.y);
          ctx.rotate(angle);
          ctx.globalAlpha = Math.max(0, fade * 0.85);

          // Exhaust plume
          const plume = ctx.createLinearGradient(-22 * flicker, 0, -5, 0);
          plume.addColorStop(0, "rgba(212, 155, 75, 0)");
          plume.addColorStop(1, "rgba(255, 214, 150, 0.95)");
          ctx.beginPath();
          ctx.moveTo(-5, -2.2);
          ctx.lineTo(-22 * flicker, 0);
          ctx.lineTo(-5, 2.2);
          ctx.closePath();
          ctx.fillStyle = plume;
          ctx.fill();

          // Sleek rocket body
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.quadraticCurveTo(2, -3.8, -5, -3.2);
          ctx.lineTo(-5, 3.2);
          ctx.quadraticCurveTo(2, 3.8, 9, 0);
          ctx.closePath();
          ctx.fillStyle = "rgba(245, 239, 228, 0.95)";
          ctx.fill();

          // Fins
          ctx.beginPath();
          ctx.moveTo(-3, -3);
          ctx.lineTo(-7, -5.5);
          ctx.lineTo(-5, -2.5);
          ctx.moveTo(-3, 3);
          ctx.lineTo(-7, 5.5);
          ctx.lineTo(-5, 2.5);
          ctx.fillStyle = "rgba(212, 155, 75, 0.9)";
          ctx.fill();

          ctx.restore();

          if (rocketFlight.life >= rocketFlight.maxLife || rocketFlight.x > width + 40) {
            rocketFlight = null;
          }
        }

        if (!shootingStar && time >= nextShootingStarAt) {
          shootingStar = {
            x: width * (0.15 + Math.random() * 0.55),
            y: height * (0.06 + Math.random() * 0.22),
            vx: 6.5 + Math.random() * 2.5,
            vy: 2.2 + Math.random() * 1.4,
            length: 85 + Math.random() * 45,
            life: 0,
            maxLife: 48,
          };
          nextShootingStarAt = time + 4_500 + Math.random() * 3_500;
        }

        if (shootingStar) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life += dt;

          const progress = shootingStar.life / shootingStar.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.85;
          const tailX = shootingStar.x - shootingStar.vx * (shootingStar.length / 8);
          const tailY = shootingStar.y - shootingStar.vy * (shootingStar.length / 8);

          const grad = ctx.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
          grad.addColorStop(0, "rgba(230, 199, 140, 0)");
          grad.addColorStop(1, `rgba(245, 239, 228, ${alpha})`);

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(shootingStar.x, shootingStar.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.stroke();

          if (shootingStar.life >= shootingStar.maxLife) {
            shootingStar = null;
          }
        }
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

    function onVisibilityChange() {
      paused = document.hidden;
      if (!paused && !reducedMotion) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(render);
      }
    }

    resize();
    if (reducedMotion) {
      render(0);
    } else {
      rafId = window.requestAnimationFrame(render);
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full ${theme === "lagoon" ? "blur-[1.5px]" : ""}`}
    />
  );
}

export function Backdrop({ theme }: BackdropProps) {
  const glows = backdropGlows[theme];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden opacity-85"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            theme === "starlit"
              ? "linear-gradient(180deg, rgba(18, 20, 24, 0.38) 0%, transparent 45%, rgba(76, 80, 90, 0.1) 100%)"
              : "linear-gradient(180deg, rgba(5, 14, 26, 0.38) 0%, transparent 45%, rgba(110, 181, 214, 0.08) 100%)",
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

        {/* Scroll-driven horizon glow */}
        <div
          className="absolute inset-x-0 -bottom-24 h-72 rounded-full blur-3xl will-change-transform"
          style={{
            opacity: "calc(0.15 + var(--scroll-progress, 0) * 0.55)",
            transform: "translate3d(0, calc((1 - var(--scroll-progress, 0)) * 28px), 0)",
            background:
              theme === "starlit"
                ? "radial-gradient(ellipse at 50% 80%, rgba(120, 124, 136, 0.18) 0%, transparent 70%)"
                : "radial-gradient(ellipse at 50% 80%, rgba(207, 160, 84, 0.22) 0%, transparent 70%)",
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
