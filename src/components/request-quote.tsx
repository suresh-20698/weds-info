import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { WeddingTheme } from "../data/weddings";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Backdrop } from "./backdrop";
import { ArrowUpRightIcon, CalendarIcon, HeartIcon, MapPinIcon } from "./icons";

const PREVIEW_THEME_COLORS: Record<WeddingTheme, string> = {
  starlit: "#09152b",
  lagoon: "#061521",
};

const DEFAULT_HOME_THEME_COLOR = "#faf6ee";

interface ChampagneMote {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayPhase: number;
  swayAmp: number;
  twinklePhase: number;
  twinkleSpeed: number;
  isStar: boolean;
}

interface FloatingPetal {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rot: number;
  rotSpeed: number;
  swayPhase: number;
  alpha: number;
  tint: "cream" | "gold";
}

function ChampagneSparklesCanvas() {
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
    const motes: ChampagneMote[] = [];
    const petals: FloatingPetal[] = [];

    function initMotes() {
      motes.length = 0;
      petals.length = 0;
      const count = width < 640 ? 24 : 36;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1 + Math.random() * 1.6,
          speedY: 0.14 + Math.random() * 0.24,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 6 + Math.random() * 10,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 1.2 + Math.random() * 1.4,
          isStar: i % 5 === 0,
        });
      }

      const petalCount = width < 640 ? 6 : 9;
      for (let i = 0; i < petalCount; i++) {
        petals.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 4.5 + Math.random() * 3.5,
          speedX: 0.12 + Math.random() * 0.18,
          speedY: 0.2 + Math.random() * 0.22,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.008 + Math.random() * 0.012),
          swayPhase: Math.random() * Math.PI * 2,
          alpha: 0.28 + Math.random() * 0.24,
          tint: i % 2 === 0 ? "cream" : "gold",
        });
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
      if (widthChanged || motes.length === 0) {
        initMotes();
      }
    }

    function render(time: number) {
      if (paused || !ctx) {
        rafId = 0;
        return;
      }
      const dt = lastTime > 0 ? Math.min((time - lastTime) / 16.6667, 3) : 1;
      lastTime = time;
      const t = time * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!reducedMotion) {
          m.y -= m.speedY * dt;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
        }

        const mx = m.x + Math.sin((reducedMotion ? 0 : t) * 0.55 + m.swayPhase) * m.swayAmp;
        const pulse =
          0.25 +
          0.75 * (0.5 + 0.5 * Math.sin((reducedMotion ? 0 : t) * m.twinkleSpeed + m.twinklePhase));

        if (m.isStar) {
          const arm = m.radius * 2.4;
          ctx.save();
          ctx.translate(mx, m.y);
          ctx.strokeStyle = `rgba(184, 134, 11, ${0.42 * pulse})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.moveTo(0, -arm);
          ctx.lineTo(0, arm);
          ctx.stroke();
          ctx.restore();
        } else {
          const halo = ctx.createRadialGradient(mx, m.y, 0, mx, m.y, m.radius * 3.2);
          halo.addColorStop(0, `rgba(212, 166, 86, ${0.48 * pulse})`);
          halo.addColorStop(1, "rgba(212, 166, 86, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(mx, m.y, m.radius * 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(mx, m.y, m.radius * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(184, 134, 11, ${0.55 * pulse})`;
          ctx.fill();
        }
      }

      // Soft drifting cream & gold flower petals
      for (const p of petals) {
        if (!reducedMotion) {
          p.x += (p.speedX + Math.sin(t * 0.7 + p.swayPhase) * 0.15) * dt;
          p.y += p.speedY * dt;
          p.rot += p.rotSpeed * dt;
          if (p.y > height + 16 || p.x > width + 16) {
            p.y = -12;
            p.x = Math.random() * width * 0.85;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.8, -p.size * 0.2, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.8, -p.size * 0.2, 0, -p.size);
        ctx.fillStyle = p.tint === "gold" ? "#e5c27a" : "#fff9ec";
        ctx.fill();
        ctx.restore();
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
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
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
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

const QUOTE_EMAIL = "imsuresh20698@gmail.com";

const QUOTE_SUBJECT = "Wedding Invitation Quote Request";

const QUOTE_BODY = [
  "Hi Squaredge,",
  "",
  "We would like to request a quote for a custom digital wedding invitation.",
  "",
  "Couple Names:",
  "Event Date(s) & Location:",
  "Concept / Theme You Have in Mind (colors, style, animations, or references):",
  "",
  "Looking forward to hearing from you!",
].join("\n");

const QUOTE_MAILTO = `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent(QUOTE_SUBJECT)}&body=${encodeURIComponent(QUOTE_BODY)}`;

const HIGHLIGHTS = [
  {
    icon: HeartIcon,
    title: "Bespoke Animated Scenes",
    description: "Custom night skies, lakes, and color palettes crafted around your story.",
  },
  {
    icon: CalendarIcon,
    title: "Countdown & Schedule",
    description: "Live countdown, multi-event timeline, and one-tap calendar saves.",
  },
  {
    icon: MapPinIcon,
    title: "Private Link & Maps",
    description: "One mobile-first invite link with instant Google Maps directions.",
  },
] as const;

function StarlitPreviewArtwork() {
  return (
    <svg
      viewBox="0 0 360 150"
      className="h-36 w-full sm:h-40"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="starlit-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09152b" />
          <stop offset="62%" stopColor="#173466" />
          <stop offset="62%" stopColor="#0c2046" />
          <stop offset="100%" stopColor="#071228" />
        </linearGradient>
        <radialGradient id="starlit-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe296" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#d4a656" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="150" fill="url(#starlit-sky)" />

      {/* Stars */}
      {[
        [34, 22, 1.1],
        [78, 36, 0.9],
        [124, 18, 1.2],
        [168, 42, 0.8],
        [214, 24, 1.3],
        [262, 34, 0.9],
        [310, 20, 1.1],
        [338, 46, 0.9],
        [52, 56, 0.8],
        [190, 62, 0.9],
        [290, 56, 1.0],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#f5e2ba" opacity="0.8" />
      ))}

      {/* Layered mountains */}
      <path
        d="M0 94 L0 74 L52 54 L102 74 L160 48 L218 72 L274 52 L324 72 L360 62 L360 94 Z"
        fill="#0c1e42"
        opacity="0.9"
      />
      <path d="M0 94 L0 82 Q60 68 110 82 T220 76 T360 80 L360 94 Z" fill="#071126" />

      {/* Horizon line */}
      <line x1="0" y1="94" x2="360" y2="94" stroke="#d4a656" strokeOpacity="0.32" strokeWidth="1" />

      {/* Mandap pavilion on right shore */}
      <circle cx="282" cy="78" r="28" fill="url(#starlit-glow)" />
      <rect x="256" y="90" width="52" height="4" fill="#061024" />
      <rect x="266" y="72" width="2.5" height="18" fill="#061024" />
      <rect x="276" y="72" width="2.5" height="18" fill="#061024" />
      <rect x="286" y="72" width="2.5" height="18" fill="#061024" />
      <rect x="296" y="72" width="2.5" height="18" fill="#061024" />
      <path d="M258 73 Q282 65 306 73 L300 68 L264 68 Z" fill="#061024" />
      <path d="M270 68 Q282 54 294 68 Z" fill="#061024" />
      <circle cx="282" cy="79" r="2" fill="#fff4d6" />

      {/* Arched bridge & couple on left */}
      <circle cx="118" cy="96" r="26" fill="url(#starlit-glow)" />
      {[18, 52, 86].map((px) => (
        <g key={px}>
          <rect x={px} y="76" width="2.5" height="36" fill="#050d20" />
          <circle cx={px + 3} cy="77" r="1.8" fill="#fff4d6" />
          <ellipse cx={px + 3} cy="122" rx="4" ry="1" fill="#f5d286" opacity="0.24" />
        </g>
      ))}
      <path d="M0 104 Q66 98 134 104" stroke="#050d20" strokeWidth="4" fill="none" />
      <path d="M0 93 Q46 88 88 93" stroke="#050d20" strokeWidth="1.6" fill="none" />
      <path
        d="M18 79 Q35 86 52 79 Q69 86 86 79"
        stroke="#d4a656"
        strokeOpacity="0.55"
        strokeWidth="0.8"
        fill="none"
      />
      {/* Sitting couple */}
      <circle cx="116" cy="91" r="2.6" fill="#040a1a" />
      <path d="M113 104 L114 94 Q116 92 119 94 L119 104 Z" fill="#040a1a" />
      <circle cx="123" cy="92.5" r="2.3" fill="#040a1a" />
      <path d="M120 104 L121 95 Q123 93.5 126 95 L126 104 Z" fill="#040a1a" />

      {/* Water reflections */}
      <ellipse cx="282" cy="112" rx="8" ry="1.4" fill="#f5d286" opacity="0.28" />
      <ellipse cx="280" cy="122" rx="6" ry="1.1" fill="#f5d286" opacity="0.2" />
      <ellipse
        cx="195"
        cy="118"
        rx="18"
        ry="5"
        fill="none"
        stroke="#aaccf6"
        strokeOpacity="0.22"
        strokeWidth="0.8"
      />
      <ellipse
        cx="90"
        cy="130"
        rx="22"
        ry="6"
        fill="none"
        stroke="#aaccf6"
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function LagoonPreviewArtwork() {
  return (
    <svg
      viewBox="0 0 360 150"
      className="h-36 w-full sm:h-40"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lagoon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#061521" />
          <stop offset="62%" stopColor="#143a5a" />
          <stop offset="62%" stopColor="#0e344e" />
          <stop offset="100%" stopColor="#071e30" />
        </linearGradient>
        <linearGradient id="lh-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffeebc" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#f2dcb2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f2dcb2" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#cfa054" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="150" fill="url(#lagoon-sky)" />

      {/* Stars */}
      {[
        [48, 20, 1.0],
        [96, 32, 0.9],
        [142, 18, 1.1],
        [194, 38, 0.8],
        [232, 24, 1.0],
        [324, 22, 0.9],
        [168, 56, 0.8],
        [254, 52, 0.9],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#f2dcb2" opacity="0.75" />
      ))}

      {/* Moon & glow */}
      <circle cx="290" cy="40" r="34" fill="url(#moon-glow)" />
      <circle cx="290" cy="40" r="12" fill="#f2dcb2" />
      <circle cx="295" cy="43" r="10" fill="#0c263b" opacity="0.35" />

      {/* Horizon */}
      <line x1="0" y1="94" x2="360" y2="94" stroke="#cfa054" strokeOpacity="0.36" strokeWidth="1" />

      {/* Left lighthouse & sweeping beam */}
      <polygon points="34,54 195,46 195,74" fill="url(#lh-beam)" />
      <path d="M0 98 L0 90 L46 93 L54 98 Z" fill="#04111d" />
      <polygon points="28,94 31,58 37,58 40,94" fill="#051524" />
      <rect x="29" y="56" width="10" height="2" fill="#051524" />
      <polygon points="30,54 34,48 38,54" fill="#051524" />
      <circle cx="34" cy="55" r="2.5" fill="#fff6d6" />

      {/* Distant sailboats on right */}
      {[
        [232, 100, 0.65],
        [308, 106, 0.8],
      ].map(([bx, by, s]) => (
        <g key={`${bx}-${by}`} transform={`translate(${bx}, ${by}) scale(${s})`}>
          <path d="M-12 0 Q0 2 14 -2 L10 4 L-10 4 Z" fill="#061826" />
          <path d="M0 -2 L0 -18 L-10 -2 Z" fill="#f2dcb2" opacity="0.72" />
          <path d="M1 -2 L1 -15 L11 -2 Z" fill="#cfa054" opacity="0.62" />
        </g>
      ))}

      {/* Couple in wooden boat on left */}
      <g transform="translate(116, 122)">
        <circle cx="-5" cy="-12" r="2.4" fill="#04101a" />
        <path d="M-8 0 L-7 -9 Q-5 -11 -2 -8.5 L-2 0 Z" fill="#04101a" />
        <circle cx="3" cy="-10.5" r="2.2" fill="#04101a" />
        <path d="M0 0 L1 -8 Q3 -9.5 5.5 -7.5 L6 0 Z" fill="#04101a" />
        <path
          d="M-20 -1 Q-14 7 -7 7 L11 7 Q18 7 23 -2 L15 0 L-13 0 Z"
          fill="#061826"
          stroke="#cfa054"
          strokeOpacity="0.6"
          strokeWidth="0.9"
        />
        <line x1="18" y1="-2" x2="18" y2="-11" stroke="#061826" strokeWidth="1.2" />
        <circle cx="20" cy="-10" r="1.8" fill="#fff6d6" />
      </g>

      {/* Moonlight shimmer on sea */}
      {[102, 110, 120, 132].map((ry, idx) => (
        <line
          key={ry}
          x1={290 - (12 + idx * 7)}
          y1={ry}
          x2={290 + (12 + idx * 7)}
          y2={ry}
          stroke="#f2dcb2"
          strokeOpacity={0.45 - idx * 0.08}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

const THEME_STYLES: ReadonlyArray<{
  theme: WeddingTheme;
  name: string;
  subtitle: string;
  artwork: typeof StarlitPreviewArtwork;
}> = [
  {
    theme: "starlit",
    name: "Starlit Lakeside",
    subtitle: "Midnight sky, arched bridge & mandap reflections",
    artwork: StarlitPreviewArtwork,
  },
  {
    theme: "lagoon",
    name: "Moonlit Lagoon",
    subtitle: "Coastal sea, sweeping lighthouse & lantern boat",
    artwork: LagoonPreviewArtwork,
  },
];

export function RequestQuote() {
  useDocumentTitle("WedCraft by Squaredge — Digital Wedding Invitations");
  const [previewTheme, setPreviewTheme] = useState<WeddingTheme | null>(null);

  useLayoutEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (previewTheme) {
      document.documentElement.dataset.theme = previewTheme;
      if (meta) {
        meta.setAttribute("content", PREVIEW_THEME_COLORS[previewTheme]);
      }
    } else {
      delete document.documentElement.dataset.theme;
      if (meta) {
        meta.setAttribute("content", DEFAULT_HOME_THEME_COLOR);
      }
    }

    return () => {
      delete document.documentElement.dataset.theme;
      if (meta) {
        meta.setAttribute("content", DEFAULT_HOME_THEME_COLOR);
      }
    };
  }, [previewTheme]);

  const isDarkPreview = previewTheme !== null;

  return (
    <div
      data-theme={previewTheme ?? undefined}
      className={`relative flex w-full flex-1 flex-col overflow-x-hidden transition-colors duration-300 ${
        isDarkPreview ? "bg-theme-bg text-theme-fg" : "bg-[#faf6ee] text-[#2c251d]"
      }`}
      style={
        isDarkPreview
          ? undefined
          : {
              backgroundImage: [
                "radial-gradient(circle at 10% 8%, rgba(212, 166, 86, 0.22) 0%, transparent 44%)",
                "radial-gradient(circle at 90% 16%, rgba(184, 134, 11, 0.14) 0%, transparent 40%)",
                "radial-gradient(circle at 18% 82%, rgba(31, 42, 36, 0.07) 0%, transparent 44%)",
                "radial-gradient(circle at 84% 88%, rgba(212, 166, 86, 0.18) 0%, transparent 46%)",
              ].join(", "),
            }
      }
    >
      {previewTheme ? (
        <Backdrop theme={previewTheme} />
      ) : (
        /* Golden-hour vignette, subtle mandala crest, botanical corners, stationery frame, sparkles & petals */
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Gold stationery double-border frame */}
          <div className="absolute inset-3 rounded-2xl border border-[#b8860b]/20 sm:inset-5" />
          <div className="absolute inset-4 rounded-xl border border-[#b8860b]/10 sm:inset-6" />

          {/* Subtle botanical corner sprigs */}
          <svg
            viewBox="0 0 180 180"
            className="absolute top-0 left-0 h-36 w-36 text-[#8c6608]/20 sm:h-48 sm:w-48"
          >
            <path d="M0 140 Q40 85 115 20" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <ellipse
              cx="32"
              cy="96"
              rx="14"
              ry="5"
              transform="rotate(-35 32 96)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <ellipse
              cx="64"
              cy="64"
              rx="13"
              ry="4.5"
              transform="rotate(-48 64 64)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <ellipse
              cx="92"
              cy="36"
              rx="11"
              ry="4"
              transform="rotate(-55 92 36)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <circle cx="46" cy="108" r="2.5" fill="#d4a656" fillOpacity="0.5" />
            <circle cx="78" cy="76" r="2.5" fill="#d4a656" fillOpacity="0.5" />
          </svg>
          <svg
            viewBox="0 0 180 180"
            className="absolute right-0 bottom-0 h-36 w-36 rotate-180 text-[#8c6608]/20 sm:h-48 sm:w-48"
          >
            <path d="M0 140 Q40 85 115 20" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <ellipse
              cx="32"
              cy="96"
              rx="14"
              ry="5"
              transform="rotate(-35 32 96)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <ellipse
              cx="64"
              cy="64"
              rx="13"
              ry="4.5"
              transform="rotate(-48 64 64)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <ellipse
              cx="92"
              cy="36"
              rx="11"
              ry="4"
              transform="rotate(-55 92 36)"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <circle cx="46" cy="108" r="2.5" fill="#d4a656" fillOpacity="0.5" />
            <circle cx="78" cy="76" r="2.5" fill="#d4a656" fillOpacity="0.5" />
          </svg>

          <ChampagneSparklesCanvas />
        </div>
      )}

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-9 px-6 py-12 text-center sm:gap-10 sm:px-10 sm:py-16">
        <header className="flex flex-col items-center space-y-3">
          <h1
            style={
              isDarkPreview
                ? undefined
                : ({
                    "--theme-primary": "#1f2a24",
                    "--theme-secondary": "#b8860b",
                  } as CSSProperties)
            }
            className="font-display text-5xl leading-tight font-bold sm:text-6xl motion-safe:animate-[stagger-fade-up_0.8s_cubic-bezier(0.22,1,0.36,1)_0.15s_both]"
          >
            <span className="foil-ink inline-block px-2">WedCraft</span>
          </h1>

          <div
            aria-hidden="true"
            className={`flex items-center justify-center gap-3 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.28s_both] ${
              isDarkPreview ? "text-theme-secondary/75" : "text-[#b8860b]/70"
            }`}
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-current sm:w-16" />
            <HeartIcon outline className="h-3.5 w-3.5" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-current sm:w-16" />
          </div>

          <p
            className={`text-[11px] font-semibold tracking-[0.22em] uppercase motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.38s_both] ${
              isDarkPreview ? "text-theme-secondary" : "text-[#8c6608]"
            }`}
          >
            Custom Digital Wedding Invitations
          </p>

          <p
            className={`mx-auto max-w-xl pt-1 text-sm leading-relaxed sm:text-base motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.48s_both] ${
              isDarkPreview ? "text-theme-muted" : "text-[#5c5346]"
            }`}
          >
            Custom web invitations crafted for your celebration — with animated evening scenes, live
            countdowns, calendar saves, and venue maps.
          </p>
        </header>

        <section
          aria-label="Theme styles"
          className="w-full space-y-3 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.58s_both]"
        >
          <div className="flex items-center justify-center gap-3">
            <p
              className={`text-[11px] font-semibold tracking-[0.2em] uppercase ${
                isDarkPreview ? "text-theme-secondary" : "text-[#8c6608]"
              }`}
            >
              Signature Styles · Tap to Preview
            </p>
            {isDarkPreview && (
              <button
                type="button"
                onClick={() => setPreviewTheme(null)}
                className="cursor-pointer rounded-full border border-theme-secondary/40 bg-theme-surface/50 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-theme-primary uppercase transition-colors hover:bg-theme-surface/80"
              >
                Day Stationery
              </button>
            )}
          </div>
          <div className="grid gap-4 text-left sm:grid-cols-2">
            {THEME_STYLES.map(({ theme, name, subtitle, artwork: Artwork }) => {
              const active = previewTheme === theme;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setPreviewTheme(active ? null : theme)}
                  aria-pressed={active}
                  className={`cursor-pointer overflow-hidden rounded-2xl border text-left shadow-sm backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b8860b] ${
                    isDarkPreview
                      ? active
                        ? "border-theme-secondary bg-theme-surface/45 ring-2 ring-theme-secondary/40"
                        : "border-theme-secondary/25 bg-theme-surface/25 hover:border-theme-secondary/50"
                      : "border-[#b8860b]/25 bg-white/75 hover:border-[#b8860b]/50"
                  }`}
                >
                  <Artwork />
                  <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="space-y-1">
                      <p
                        className={`font-sans text-base font-semibold tracking-tight ${
                          isDarkPreview ? "text-theme-primary" : "text-[#1f2a24]"
                        }`}
                      >
                        {name}
                      </p>
                      <p
                        className={`text-xs leading-relaxed ${
                          isDarkPreview ? "text-theme-muted" : "text-[#5c5346]"
                        }`}
                      >
                        {subtitle}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                        active
                          ? "bg-theme-secondary text-theme-bg"
                          : isDarkPreview
                            ? "border border-theme-secondary/35 text-theme-secondary"
                            : "border border-[#b8860b]/30 text-[#8c6608]"
                      }`}
                    >
                      {active ? "Active" : "Preview"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="What we provide"
          className="mx-auto flex w-full max-w-lg flex-col gap-4 text-left motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.68s_both]"
        >
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3.5">
              <span
                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                  isDarkPreview
                    ? "border-theme-secondary/30 bg-theme-surface/40 text-theme-secondary"
                    : "border-[#b8860b]/25 bg-[#b8860b]/10 text-[#8c6608]"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="space-y-0.5">
                <h2
                  className={`font-sans text-sm font-semibold ${
                    isDarkPreview ? "text-theme-primary" : "text-[#1f2a24]"
                  }`}
                >
                  {title}
                </h2>
                <p
                  className={`text-xs leading-relaxed ${
                    isDarkPreview ? "text-theme-muted" : "text-[#5c5346]"
                  }`}
                >
                  {description}
                </p>
              </div>
            </div>
          ))}
        </section>

        <div className="flex flex-col items-center gap-3 pt-1 motion-safe:animate-[stagger-fade-up_0.75s_cubic-bezier(0.22,1,0.36,1)_0.78s_both]">
          <a
            href={QUOTE_MAILTO}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus-visible:ring-2 ${
              isDarkPreview
                ? "border border-theme-secondary/45 bg-theme-surface/65 text-theme-primary backdrop-blur-[4px] hover:bg-theme-surface/85 focus-visible:ring-theme-primary/50"
                : "bg-[#1f2a24] text-[#faf6ee] hover:bg-[#2f3e35] focus-visible:ring-[#1f2a24]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf6ee]"
            }`}
          >
            Request an Invitation Quote
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
          <p
            className={`max-w-sm text-xs leading-relaxed ${
              isDarkPreview ? "text-theme-muted" : "text-[#6e6456]"
            }`}
          >
            Opens your email with a prefilled template so you can share your dates, venue, and theme
            ideas.
          </p>
        </div>
      </main>
    </div>
  );
}
