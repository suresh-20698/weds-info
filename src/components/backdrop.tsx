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
  { speed: 5.5, offset: 0.1, yOffset: 7, scale: 0.44, dir: 1 as const },
  { speed: 6.8, offset: 0.38, yOffset: 13, scale: 0.52, dir: -1 as const },
  { speed: 7.8, offset: 0.66, yOffset: 19, scale: 0.58, dir: 1 as const },
  { speed: 9.2, offset: 0.88, yOffset: 27, scale: 0.66, dir: -1 as const },
  { speed: 11.5, offset: 0.24, yOffset: 68, scale: 0.92, dir: 1 as const },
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
        const cellH = (height * 0.68) / rows;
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

        // Intentional warm-gold fireflies high in the mountain & mandap air space (well above water & bridge)
        const fireflyCount = width < 640 ? 7 : 10;
        const horizonY = height * 0.72;
        const pavX = width < 640 ? width * 0.76 : width * 0.78;
        for (let i = 0; i < fireflyCount; i++) {
          const nearMandap = i % 2 === 0;
          const anchorX = nearMandap
            ? pavX + (Math.random() - 0.5) * 90
            : width * (0.06 + Math.random() * 0.34);
          const anchorY = horizonY - 28 - Math.random() * 40;
          fireflies.push({
            baseX: anchorX,
            baseY: anchorY,
            radius: 1.1 + Math.random() * 0.9,
            ampX: 5 + Math.random() * 8,
            ampY: 3 + Math.random() * 5,
            speedX: 0.18 + Math.random() * 0.2,
            speedY: 0.22 + Math.random() * 0.22,
            phase: Math.random() * Math.PI * 2,
            pulseSpeed: 0.55 + Math.random() * 0.45,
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

        // Very minimal, soft ambient clouds in the upper lagoon sky
        const cloudCount = width < 640 ? 3 : 4;
        for (let i = 0; i < cloudCount; i++) {
          coastalClouds.push({
            x: Math.random() * width,
            y: height * (0.08 + i * 0.09),
            width: 85 + Math.random() * 85,
            height: 20 + Math.random() * 12,
            speed: 0.03 + Math.random() * 0.035,
            alpha: 0.1 + Math.random() * 0.06,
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
        // Pre-render starlit sky, layered mountains behind lake, bridge with couple, mandap & calm water
        const horizonY = height * 0.72;

        const skyGrad = sctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, "rgba(9, 21, 43, 0)");
        skyGrad.addColorStop(0.65, "rgba(18, 42, 84, 0.26)");
        skyGrad.addColorStop(1, "rgba(30, 62, 114, 0.38)");
        sctx.fillStyle = skyGrad;
        sctx.fillRect(0, 0, width, horizonY);

        // Distant mountain range behind the lake
        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(0, horizonY - 26);
        sctx.lineTo(width * 0.14, horizonY - 52);
        sctx.lineTo(width * 0.28, horizonY - 28);
        sctx.lineTo(width * 0.44, horizonY - 58);
        sctx.lineTo(width * 0.6, horizonY - 30);
        sctx.lineTo(width * 0.76, horizonY - 54);
        sctx.lineTo(width * 0.9, horizonY - 28);
        sctx.lineTo(width, horizonY - 40);
        sctx.lineTo(width, horizonY);
        sctx.closePath();
        sctx.fillStyle = "rgba(12, 30, 66, 0.88)";
        sctx.fill();

        // Closer mountain ridge & shoreline
        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(0, horizonY - 14);
        sctx.bezierCurveTo(
          width * 0.16,
          horizonY - 32,
          width * 0.3,
          horizonY - 12,
          width * 0.48,
          horizonY - 26,
        );
        sctx.bezierCurveTo(
          width * 0.66,
          horizonY - 36,
          width * 0.84,
          horizonY - 15,
          width,
          horizonY - 22,
        );
        sctx.lineTo(width, horizonY);
        sctx.closePath();
        sctx.fillStyle = "rgba(7, 17, 38, 0.95)";
        sctx.fill();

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

        // Still water below the mountains
        const lakeGrad = sctx.createLinearGradient(0, horizonY, 0, height);
        lakeGrad.addColorStop(0, "rgba(14, 36, 74, 0.92)");
        lakeGrad.addColorStop(0.55, "rgba(9, 24, 52, 0.96)");
        lakeGrad.addColorStop(1, "#071228");
        sctx.fillStyle = lakeGrad;
        sctx.fillRect(0, horizonY, width, height - horizonY);

        // Inverted mountain range reflection in the upper lake
        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(0, horizonY + 18);
        sctx.lineTo(width * 0.14, horizonY + 36);
        sctx.lineTo(width * 0.28, horizonY + 18);
        sctx.lineTo(width * 0.44, horizonY + 40);
        sctx.lineTo(width * 0.6, horizonY + 20);
        sctx.lineTo(width * 0.76, horizonY + 36);
        sctx.lineTo(width * 0.9, horizonY + 18);
        sctx.lineTo(width, horizonY + 26);
        sctx.lineTo(width, horizonY);
        sctx.closePath();
        sctx.fillStyle = "rgba(5, 13, 30, 0.36)";
        sctx.fill();

        // Soft inverted mandap pavilion reflection in the water
        sctx.fillStyle = "rgba(4, 10, 24, 0.34)";
        for (const offset of pillarPositions) {
          sctx.fillRect(pavX + offset * pavW - 1.5, horizonY + 2, 3, pavH * 0.45);
        }
        sctx.beginPath();
        sctx.moveTo(pavX - pavW * 0.44, horizonY + pavH * 0.45);
        sctx.quadraticCurveTo(
          pavX,
          horizonY + pavH * 0.8,
          pavX + pavW * 0.44,
          horizonY + pavH * 0.45,
        );
        sctx.closePath();
        sctx.fill();

        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        sctx.lineTo(width, horizonY);
        sctx.strokeStyle = "rgba(212, 166, 86, 0.32)";
        sctx.lineWidth = 1;
        sctx.stroke();

        // Romantic arched pier / bridge extending from the left edge with an open tip for the couple
        const bridgeStartX = 0;
        const bridgeEndX = width < 640 ? width * 0.42 : width * 0.36;
        const postsSpanEnd = bridgeEndX - 38;
        const deckY = horizonY + 22;
        const archLift = 6;
        const getDeckY = (x: number) => deckY - Math.sin((x / bridgeEndX) * Math.PI) * archLift;
        const postCount = 4;

        // Warm romantic glow behind the sitting couple at the open tip of the bridge
        const tipDeckY = getDeckY(bridgeEndX - 10);
        const bridgeGlow = sctx.createRadialGradient(
          bridgeEndX - 24,
          tipDeckY - 14,
          3,
          bridgeEndX - 14,
          tipDeckY - 8,
          76,
        );
        bridgeGlow.addColorStop(0, "rgba(255, 224, 148, 0.34)");
        bridgeGlow.addColorStop(0.55, "rgba(212, 166, 86, 0.12)");
        bridgeGlow.addColorStop(1, "rgba(9, 21, 43, 0)");
        sctx.fillStyle = bridgeGlow;
        sctx.beginPath();
        sctx.arc(bridgeEndX - 14, tipDeckY - 8, 76, 0, Math.PI * 2);
        sctx.fill();

        sctx.fillStyle = "#050d20";
        sctx.strokeStyle = "#050d20";

        // Tall lamp posts (stopping at postsSpanEnd so the couple's tip stays completely open)
        for (let p = 0; p < postCount; p++) {
          const px = 14 + ((postsSpanEnd - 14) * p) / (postCount - 1);
          const localDeckY = getDeckY(px);
          const localPostTopY = localDeckY - 36;
          sctx.fillRect(px - 1.8, localPostTopY, 3.6, localDeckY + 22 - localPostTopY);
          // Curved lantern arm facing toward the couple/water
          sctx.fillRect(px - 1.2, localPostTopY, 6.5, 2);
          // Waterline ripple around piling
          sctx.beginPath();
          sctx.ellipse(px, deckY + 21, 8, 1.8, 0, 0, Math.PI * 2);
          sctx.strokeStyle = "rgba(170, 204, 246, 0.22)";
          sctx.lineWidth = 0.9;
          sctx.stroke();
          sctx.strokeStyle = "#050d20";
        }

        // Subtle vertical balusters along the arched handrail
        sctx.lineWidth = 1;
        for (let bx = 26; bx < postsSpanEnd; bx += 14) {
          const by = getDeckY(bx);
          sctx.beginPath();
          sctx.moveTo(bx, by);
          sctx.lineTo(bx, by - 14);
          sctx.stroke();
        }

        // Gently arched bridge deck & handrail
        sctx.lineWidth = 5;
        sctx.beginPath();
        sctx.moveTo(bridgeStartX, deckY);
        sctx.quadraticCurveTo(bridgeEndX * 0.5, deckY - archLift * 1.4, bridgeEndX + 2, deckY);
        sctx.stroke();

        sctx.lineWidth = 2;
        sctx.beginPath();
        sctx.moveTo(bridgeStartX, deckY - 14);
        sctx.quadraticCurveTo(
          postsSpanEnd * 0.5,
          deckY - 14 - archLift * 1.35,
          postsSpanEnd,
          getDeckY(postsSpanEnd) - 14,
        );
        sctx.stroke();

        // Warm fairy-light string sagging between the tall posts
        sctx.lineWidth = 0.85;
        sctx.strokeStyle = "rgba(212, 166, 86, 0.48)";
        for (let p = 0; p < postCount - 1; p++) {
          const x1 = 14 + ((postsSpanEnd - 14) * p) / (postCount - 1);
          const x2 = 14 + ((postsSpanEnd - 14) * (p + 1)) / (postCount - 1);
          const y1 = getDeckY(x1) - 32;
          const y2 = getDeckY(x2) - 32;
          const midX = (x1 + x2) * 0.5;
          const midY = (y1 + y2) * 0.5 + 10;
          sctx.beginPath();
          sctx.moveTo(x1, y1);
          sctx.quadraticCurveTo(midX, midY, x2, y2);
          sctx.stroke();

          // Tiny glowing fairy-light dots along the string
          for (const tPos of [0.25, 0.5, 0.75]) {
            const inv = 1 - tPos;
            const fx = inv * inv * x1 + 2 * inv * tPos * midX + tPos * tPos * x2;
            const fy = inv * inv * y1 + 2 * inv * tPos * midY + tPos * tPos * y2;
            sctx.beginPath();
            sctx.arc(fx, fy, 1.1, 0, Math.PI * 2);
            sctx.fillStyle = "rgba(255, 236, 178, 0.85)";
            sctx.fill();
          }
        }

        // Couple silhouette sitting together at the open tip of the bridge
        const cx = bridgeEndX - 10;
        const seatY = getDeckY(cx) + 1;
        sctx.fillStyle = "#040a1a";

        // Groom (left, leaning slightly toward bride)
        sctx.beginPath();
        sctx.arc(cx - 6.5, seatY - 21, 3.4, 0, Math.PI * 2);
        sctx.fill();
        sctx.beginPath();
        sctx.moveTo(cx - 10.5, seatY);
        sctx.lineTo(cx - 9.5, seatY - 16);
        sctx.quadraticCurveTo(cx - 6.5, seatY - 18.5, cx - 2.5, seatY - 15.5);
        sctx.lineTo(cx - 2, seatY);
        sctx.closePath();
        sctx.fill();
        // Dangling legs
        sctx.fillRect(cx - 3.5, seatY + 3, 2.4, 9.5);
        sctx.fillRect(cx - 6.8, seatY + 3, 2.3, 8.8);

        // Bride (right, leaning gently toward groom)
        sctx.beginPath();
        sctx.arc(cx + 2.5, seatY - 19, 3.1, 0, Math.PI * 2);
        sctx.arc(cx + 5.2, seatY - 19.3, 1.8, 0, Math.PI * 2);
        sctx.fill();
        sctx.beginPath();
        sctx.moveTo(cx - 1.5, seatY);
        sctx.lineTo(cx - 0.5, seatY - 14.5);
        sctx.quadraticCurveTo(cx + 2.5, seatY - 16.5, cx + 5.5, seatY - 14);
        sctx.lineTo(cx + 6.5, seatY);
        sctx.closePath();
        sctx.fill();
        // Dangling legs
        sctx.fillRect(cx + 1.8, seatY + 3, 2.3, 9);
        sctx.fillRect(cx + 4.5, seatY + 3, 2.1, 8.4);

        // Warm-gold rim reflection on the couple from the nearby lamp post
        sctx.strokeStyle = "rgba(255, 224, 152, 0.55)";
        sctx.lineWidth = 1.15;
        sctx.beginPath();
        sctx.arc(cx - 6.5, seatY - 21, 3.4, Math.PI * 0.75, Math.PI * 1.45);
        sctx.stroke();
        sctx.beginPath();
        sctx.arc(cx + 2.5, seatY - 19, 3.1, -Math.PI * 0.85, -Math.PI * 0.15);
        sctx.stroke();
        sctx.beginPath();
        sctx.moveTo(cx - 9.5, seatY - 16);
        sctx.quadraticCurveTo(cx - 6.5, seatY - 18.5, cx - 2.5, seatY - 15.5);
        sctx.stroke();
        sctx.beginPath();
        sctx.moveTo(cx - 0.5, seatY - 14.5);
        sctx.quadraticCurveTo(cx + 2.5, seatY - 16.5, cx + 5.5, seatY - 14);
        sctx.stroke();

        // Subtle inverted reflection of the bridge edge & couple in the water below
        sctx.fillStyle = "rgba(4, 10, 24, 0.28)";
        sctx.fillRect(cx - 12, deckY + 26, 20, 12);
      } else {
        // Pre-render static night sky, moon, craters, sea gradient, moonlight wash & horizon line
        const horizonY = height * 0.66;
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

        // Scenic coastal headland & lighthouse on the left shore
        const lhX = width < 640 ? width * 0.11 : width * 0.09;
        const lhBaseY = horizonY + 2;
        const lhH = Math.min(54, Math.max(38, height * 0.065));

        // Coastal cliff jutting from the left edge
        sctx.beginPath();
        sctx.moveTo(0, lhBaseY + 10);
        sctx.lineTo(0, lhBaseY - 6);
        sctx.quadraticCurveTo(lhX - 4, lhBaseY - 3, lhX + 14, lhBaseY - 1);
        sctx.lineTo(lhX + 28, lhBaseY + 6);
        sctx.closePath();
        sctx.fillStyle = "#04111d";
        sctx.fill();

        // Tapered lighthouse tower
        sctx.beginPath();
        sctx.moveTo(lhX - 6, lhBaseY);
        sctx.lineTo(lhX - 3.8, lhBaseY - lhH);
        sctx.lineTo(lhX + 3.8, lhBaseY - lhH);
        sctx.lineTo(lhX + 6, lhBaseY);
        sctx.closePath();
        sctx.fillStyle = "#051524";
        sctx.fill();

        // Gallery deck & lantern room
        sctx.fillRect(lhX - 5.5, lhBaseY - lhH - 2, 11, 2);
        sctx.fillStyle = "rgba(242, 220, 178, 0.25)";
        sctx.fillRect(lhX - 3, lhBaseY - lhH - 7, 6, 5);
        sctx.fillStyle = "#051524";
        sctx.beginPath();
        sctx.moveTo(lhX - 4.5, lhBaseY - lhH - 7);
        sctx.lineTo(lhX, lhBaseY - lhH - 12);
        sctx.lineTo(lhX + 4.5, lhBaseY - lhH - 7);
        sctx.closePath();
        sctx.fill();

        // Pre-render soft reusable cloud puff sprite
        cloudPuffCanvas = document.createElement("canvas");
        cloudPuffCanvas.width = 128;
        cloudPuffCanvas.height = 128;
        const pctx = cloudPuffCanvas.getContext("2d");
        if (pctx) {
          const grad = pctx.createRadialGradient(64, 64, 2, 64, 64, 62);
          grad.addColorStop(0, "rgba(242, 220, 178, 0.3)");
          grad.addColorStop(0.55, "rgba(207, 160, 84, 0.14)");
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
      if (widthChanged || (stars.length === 0 && coastalBirds.length === 0)) {
        initParticles();
      }
      buildStaticCaches();
    }

    function drawStarlitFrame(time: number) {
      if (!ctx) {
        return;
      }
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.001;
      const horizonY = height * 0.72;

      // 1. Blit pre-rendered starlit sky, road, bridge with couple, mandap & water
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

      // Bridge tall post lights & water reflections
      const bridgeEndX = width < 640 ? width * 0.42 : width * 0.36;
      const postsSpanEnd = bridgeEndX - 38;
      const deckY = horizonY + 22;
      const bridgePosts = 4;
      for (let p = 0; p < bridgePosts; p++) {
        const postX = 14 + ((postsSpanEnd - 14) * p) / (bridgePosts - 1);
        const px = postX + 4.5;
        const bridgeLampY = deckY - Math.sin((postX / bridgeEndX) * Math.PI) * 6 - 34;
        const f = 0.84 + 0.16 * Math.sin(t * 3.4 + p * 1.5);

        const bg = ctx.createRadialGradient(px, bridgeLampY, 0.5, px, bridgeLampY, 14);
        bg.addColorStop(0, `rgba(255, 232, 168, ${0.92 * f})`);
        bg.addColorStop(1, "rgba(212, 166, 86, 0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(px, bridgeLampY, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, bridgeLampY, 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 248, 224, 0.96)";
        ctx.fill();

        // Reflection in water below bridge
        for (let r = 0; r < 3; r++) {
          const ry = horizonY + 46 + r * 9;
          ctx.beginPath();
          ctx.ellipse(px + Math.sin(t * 2 + p + r) * 1.5, ry, 5 - r, 1.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 210, 134, ${(0.26 - r * 0.06) * f})`;
          ctx.fill();
        }
      }

      // 3. Warm-gold mandap lamp & shoreline diyas
      const pavX = width < 640 ? width * 0.76 : width * 0.78;
      const pavW = Math.min(92, Math.max(64, width * 0.14));
      const pavH = pavW * 0.62;
      const lampFlicker = 0.88 + 0.12 * Math.sin(t * 3.8);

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

      // Concentric water ripples & soft starlight glints across the calm lake
      for (let rp = 0; rp < 5; rp++) {
        const cycle = ((reducedMotion ? 0.3 : t * 0.14) + rp * 0.2) % 1;
        const rpx = width * (0.16 + rp * 0.17);
        const rpy = horizonY + 26 + (rp % 3) * 24;
        const rpr = 6 + cycle * 28;
        ctx.beginPath();
        ctx.ellipse(rpx, rpy, rpr, rpr * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(170, 204, 246, ${(1 - cycle) * 0.22})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      for (let g = 0; g < 10; g++) {
        const gx = ((g * 0.11 + 0.06) % 0.9) * width + Math.sin(t * 0.8 + g) * 6;
        const gy = horizonY + 14 + ((g * 23) % Math.max(40, height - horizonY - 24));
        const ga = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.6 + g * 1.7));
        const gw = 10 + (g % 3) * 7;
        ctx.beginPath();
        ctx.ellipse(gx, gy, gw, 1, 0, 0, Math.PI * 2);
        ctx.fillStyle = g % 3 === 0 ? `rgba(245, 220, 160, ${ga})` : `rgba(195, 220, 255, ${ga})`;
        ctx.fill();
      }

      // Soft lake mist skimming gently near the mountain base & shoreline
      for (let m = 0; m < 4; m++) {
        const mw = width * (0.28 + (m % 2) * 0.14);
        const mx =
          (((reducedMotion ? 0 : t * (2.2 + m * 0.5)) + width * (m * 0.27)) % (width + mw)) -
          mw * 0.5;
        const my = horizonY - 2 + m * 4;
        const mistGrad = ctx.createLinearGradient(mx - mw * 0.5, my, mx + mw * 0.5, my);
        mistGrad.addColorStop(0, "rgba(148, 184, 236, 0)");
        mistGrad.addColorStop(0.5, `rgba(160, 196, 244, ${0.075 - m * 0.01})`);
        mistGrad.addColorStop(1, "rgba(148, 184, 236, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.ellipse(mx, my, mw * 0.5, 6 + m * 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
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
      const horizonY = height * 0.66;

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

      // 2. Sea ripples, ambient water glints & perspective moonlight shimmer (static sea/horizon pre-rendered)
      const moonX = width * 0.8;

      // Soft ambient water-surface glints across the sea
      for (let g = 0; g < 10; g++) {
        const progress = (g % 5) / 4;
        const gx = ((g * 0.11 + 0.06) % 0.92) * width + Math.sin(t * 0.9 + g * 1.3) * 8;
        const gy = horizonY + 14 + progress * (height - horizonY - 34);
        const ga = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.8 + g * 1.5));
        const gw = 12 + progress * 16;
        ctx.beginPath();
        ctx.ellipse(gx, gy, gw, 1.1, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 220, 178, ${ga})`;
        ctx.fill();
      }

      // Concentric water ripples across the sea
      for (let rp = 0; rp < 4; rp++) {
        const cycle = ((reducedMotion ? 0.3 : t * 0.15) + rp * 0.25) % 1;
        const rpx = width * (0.18 + rp * 0.21);
        const rpy = horizonY + 28 + (rp % 2) * 28;
        const rpr = 8 + cycle * 30;
        ctx.beginPath();
        ctx.ellipse(rpx, rpy, rpr, rpr * 0.26, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 220, 178, ${(1 - cycle) * 0.2})`;
        ctx.lineWidth = 0.9;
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

      // 3. Couple sitting together in a calm wooden boat on the left sea
      const cBoatX = width < 640 ? width * 0.34 : width * 0.3;
      const cBoatY = horizonY + 46 + Math.sin((reducedMotion ? 0 : t) * 1.1) * 1.6;
      const cTilt = Math.sin((reducedMotion ? 0 : t) * 0.9) * 0.025;
      const cFlicker = 0.86 + 0.14 * Math.sin(t * 3.6);

      ctx.save();
      ctx.translate(cBoatX, cBoatY);
      ctx.rotate(cTilt);

      // Warm lantern glow around the bow & couple
      const cGlow = ctx.createRadialGradient(20, -10, 2, 8, -8, 44);
      cGlow.addColorStop(0, `rgba(255, 226, 156, ${0.32 * cFlicker})`);
      cGlow.addColorStop(0.55, `rgba(207, 160, 84, ${0.12 * cFlicker})`);
      cGlow.addColorStop(1, "rgba(207, 160, 84, 0)");
      ctx.fillStyle = cGlow;
      ctx.beginPath();
      ctx.arc(8, -8, 44, 0, Math.PI * 2);
      ctx.fill();

      // Couple sitting inside the boat (groom left, bride right)
      ctx.fillStyle = "#04101a";
      // Groom
      ctx.beginPath();
      ctx.arc(-6, -15, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-9, -11);
      ctx.quadraticCurveTo(-6, -13, -2.5, -10.5);
      ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.fill();

      // Bride
      ctx.beginPath();
      ctx.arc(3, -13.5, 2.7, 0, Math.PI * 2);
      ctx.arc(5.4, -13.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.lineTo(0, -10);
      ctx.quadraticCurveTo(3, -11.8, 5.8, -9.5);
      ctx.lineTo(6.8, 0);
      ctx.closePath();
      ctx.fill();

      // Subtle warm rim highlight on couple facing bow lantern & moon
      ctx.strokeStyle = "rgba(242, 220, 178, 0.48)";
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(-6, -15, 2.9, -Math.PI * 0.45, Math.PI * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, -13.5, 2.7, -Math.PI * 0.5, Math.PI * 0.2);
      ctx.stroke();

      // Wooden boat hull
      ctx.beginPath();
      ctx.moveTo(-24, -2);
      ctx.quadraticCurveTo(-18, 8, -10, 8);
      ctx.lineTo(14, 8);
      ctx.quadraticCurveTo(22, 8, 28, -3);
      ctx.lineTo(18, 0);
      ctx.lineTo(-16, 0);
      ctx.closePath();
      ctx.fillStyle = "#061826";
      ctx.fill();
      ctx.strokeStyle = "rgba(207, 160, 84, 0.65)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Bow lantern post & glowing bulb
      ctx.strokeStyle = "#061826";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(22, -2);
      ctx.lineTo(22, -13);
      ctx.lineTo(25, -13);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(25, -11.5, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 246, 214, ${0.96 * cFlicker})`;
      ctx.fill();
      ctx.restore();

      // Waterline reflection beneath the couple's boat
      ctx.beginPath();
      ctx.ellipse(cBoatX, cBoatY + 12, 24, 2.2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242, 220, 178, 0.18)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Scenic lighthouse horizontal 360° perspective sweep (right -> center -> left, always visible)
      const lhX = width < 640 ? width * 0.11 : width * 0.09;
      const lhH = Math.min(54, Math.max(38, height * 0.065));
      const lhLampY = horizonY + 2 - lhH - 4.5;
      const beamLen = Math.min(width * 0.42, 280);
      const rot = reducedMotion ? 0.45 : t * 0.45;
      const dirX = Math.cos(rot);
      const reachX = dirX * beamLen;
      const tipX = lhX + reachX;
      const tipY = lhLampY + 10;
      const tipHalfH = 6 + Math.abs(dirX) * 26;
      const forwardGlow = 1 - Math.abs(dirX);

      if (Math.abs(reachX) > 6) {
        const beamGrad = ctx.createLinearGradient(lhX, lhLampY, tipX, tipY);
        beamGrad.addColorStop(0, "rgba(255, 238, 188, 0.34)");
        beamGrad.addColorStop(0.45, "rgba(242, 220, 178, 0.12)");
        beamGrad.addColorStop(1, "rgba(242, 220, 178, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(lhX, lhLampY - 2);
        ctx.lineTo(tipX, tipY - tipHalfH);
        ctx.lineTo(tipX, tipY + tipHalfH);
        ctx.lineTo(lhX, lhLampY + 2);
        ctx.closePath();
        ctx.fill();
      }

      // Lighthouse beacon core (pulses brighter as the horizontal beam sweeps past center)
      const coreRadius = 11 + forwardGlow * 10;
      const lhGlow = ctx.createRadialGradient(lhX, lhLampY, 0.5, lhX, lhLampY, coreRadius);
      lhGlow.addColorStop(0, `rgba(255, 248, 220, ${0.85 + forwardGlow * 0.15})`);
      lhGlow.addColorStop(0.45, `rgba(207, 160, 84, ${0.32 + forwardGlow * 0.25})`);
      lhGlow.addColorStop(1, "rgba(207, 160, 84, 0)");
      ctx.fillStyle = lhGlow;
      ctx.beginPath();
      ctx.arc(lhX, lhLampY, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // 4. Distant sailboats roaming on the right side (keeping the left side solely for the couple's boat)
      const rightMinX = width * 0.48;
      const rightSpan = width + 40 - rightMinX;
      for (let b = 0; b < BOAT_SPECS.length; b++) {
        const boat = BOAT_SPECS[b];
        const rawX = ((reducedMotion ? 0 : t * boat.speed) + rightSpan * boat.offset) % rightSpan;
        const bx = boat.dir === 1 ? rightMinX + rawX : width + 40 - rawX;
        const edgeFade = Math.min(1, Math.max(0, (bx - rightMinX) / (width * 0.08)));
        const by = horizonY + boat.yOffset + Math.sin(t * 1.7 + b * 1.6) * (1.5 + boat.scale * 0.8);
        const tilt = Math.sin(t * 1.4 + b * 1.6) * 0.05;

        ctx.save();
        ctx.globalAlpha = edgeFade;
        ctx.translate(bx, by);
        ctx.scale(boat.dir * boat.scale, boat.scale);
        ctx.rotate(tilt);

        // Curved sailboat hull with raised bow
        ctx.beginPath();
        ctx.moveTo(-14, -0.5);
        ctx.quadraticCurveTo(0, 1.5, 16, -2);
        ctx.lineTo(11, 4.5);
        ctx.quadraticCurveTo(0, 5.5, -11, 4);
        ctx.closePath();
        ctx.fillStyle = "#061826";
        ctx.fill();

        // Subtle gold waterline trim
        ctx.beginPath();
        ctx.moveTo(-11, 4);
        ctx.quadraticCurveTo(0, 5.5, 11, 4.5);
        ctx.strokeStyle = "rgba(207, 160, 84, 0.5)";
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Slender mast
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -21);
        ctx.strokeStyle = "rgba(242, 220, 178, 0.55)";
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Curved billowing mainsail
        ctx.beginPath();
        ctx.moveTo(-0.5, -2);
        ctx.lineTo(-0.5, -20);
        ctx.quadraticCurveTo(-10, -11, -11, -2);
        ctx.closePath();
        ctx.fillStyle = "rgba(242, 220, 178, 0.72)";
        ctx.fill();

        // Forward jib sail
        ctx.beginPath();
        ctx.moveTo(1, -2.5);
        ctx.lineTo(1, -17);
        ctx.quadraticCurveTo(10, -9, 13, -2.5);
        ctx.closePath();
        ctx.fillStyle = "rgba(207, 160, 84, 0.62)";
        ctx.fill();

        // Warm masthead / cabin light
        ctx.beginPath();
        ctx.arc(0, -21, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 244, 210, 0.9)";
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
        drawStarlitFrame(time);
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
              ? "linear-gradient(180deg, var(--theme-bg) 0%, transparent 18%, transparent 55%, rgba(28, 62, 120, 0.12) 100%)"
              : "linear-gradient(180deg, var(--theme-bg) 0%, transparent 18%, transparent 55%, rgba(110, 181, 214, 0.08) 100%)",
            "radial-gradient(circle at 78% 84%, color-mix(in srgb, var(--theme-primary) 9%, transparent) 0%, transparent 52%)",
          ].join(", "),
        }}
      />
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute top-24 -right-20 h-[30rem] w-[30rem] rounded-full blur-3xl will-change-transform motion-safe:animate-[float-slow_10s_ease-in-out_infinite]"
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
      {/* Subtle stationery paper grain overlay (faded at top edge to match theme-color bar) */}
      {GRAIN_PATTERN_URL && (
        <div
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-[0.35]"
          style={{
            backgroundImage: `url(${GRAIN_PATTERN_URL})`,
            backgroundRepeat: "repeat",
            maskImage: "linear-gradient(180deg, transparent 0%, black 14%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 14%)",
          }}
        />
      )}
    </div>
  );
}
