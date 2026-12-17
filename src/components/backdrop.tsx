import type { WeddingTheme } from "../data/weddings";

interface BackdropProps {
  theme: WeddingTheme;
}

const causticDapples = [
  { cx: 220, cy: 140, rx: 95, ry: 28, rotate: -14, delay: "0s" },
  { cx: 560, cy: 210, rx: 120, ry: 32, rotate: 10, delay: "1.8s" },
  { cx: 980, cy: 130, rx: 110, ry: 26, rotate: -8, delay: "3.2s" },
  { cx: 1260, cy: 240, rx: 85, ry: 24, rotate: 16, delay: "0.9s" },
];

interface WaveLayerConfig {
  id: string;
  fillId: string;
  fillPath: string;
  crestPath: string;
  lacePath: string;
  crestWidth: number;
  crestOpacity: number;
  laceWidth: number;
  laceOpacity: number;
  laceDash: string;
  animationClass: string;
  delay: string;
}

const waveLayers: WaveLayerConfig[] = [
  {
    id: "shore-1",
    fillId: "incoming-swell-back",
    fillPath:
      "M-200 535 C 140 480, 480 570, 880 500 C 1180 465, 1440 520, 1680 485 L 1680 1120 L -200 1120 Z",
    crestPath: "M-200 535 C 140 480, 480 570, 880 500 C 1180 465, 1440 520, 1680 485",
    lacePath: "M-200 551 C 140 496, 480 586, 880 516 C 1180 481, 1440 536, 1680 501",
    crestWidth: 2.4,
    crestOpacity: 0.72,
    laceWidth: 1,
    laceOpacity: 0.38,
    laceDash: "18 14 6 20",
    animationClass: "motion-safe:animate-[shore-surge_22s_ease-in-out_infinite]",
    delay: "-1.5s",
  },
  {
    id: "shore-2",
    fillId: "incoming-swell-mid",
    fillPath:
      "M-200 595 C 180 645, 520 530, 920 595 C 1220 645, 1460 545, 1680 585 L 1680 1120 L -200 1120 Z",
    crestPath: "M-200 595 C 180 645, 520 530, 920 595 C 1220 645, 1460 545, 1680 585",
    lacePath: "M-200 610 C 180 660, 520 545, 920 610 C 1220 660, 1460 560, 1680 600",
    crestWidth: 2.1,
    crestOpacity: 0.62,
    laceWidth: 0.95,
    laceOpacity: 0.34,
    laceDash: "14 18 5 16",
    animationClass: "motion-safe:animate-[shore-surge-alt_26s_ease-in-out_infinite]",
    delay: "-6s",
  },
  {
    id: "shore-3",
    fillId: "incoming-swell-front",
    fillPath:
      "M-200 655 C 240 585, 600 695, 1020 600 C 1290 545, 1500 595, 1680 560 L 1680 1120 L -200 1120 Z",
    crestPath: "M-200 655 C 240 585, 600 695, 1020 600 C 1290 545, 1500 595, 1680 560",
    lacePath: "M-200 669 C 240 599, 600 709, 1020 614 C 1290 559, 1500 609, 1680 574",
    crestWidth: 2,
    crestOpacity: 0.56,
    laceWidth: 0.9,
    laceOpacity: 0.3,
    laceDash: "10 16 6 22",
    animationClass: "motion-safe:animate-[shore-surge_16s_ease-in-out_infinite]",
    delay: "-3.5s",
  },
  {
    id: "shore-4",
    fillId: "incoming-swell-mid",
    fillPath:
      "M-200 715 C 160 660, 560 755, 960 675 C 1260 620, 1480 700, 1680 645 L 1680 1120 L -200 1120 Z",
    crestPath: "M-200 715 C 160 660, 560 755, 960 675 C 1260 620, 1480 700, 1680 645",
    lacePath: "M-200 729 C 160 674, 560 769, 960 689 C 1260 634, 1480 714, 1680 659",
    crestWidth: 1.8,
    crestOpacity: 0.5,
    laceWidth: 0.85,
    laceOpacity: 0.28,
    laceDash: "12 14 4 18",
    animationClass: "motion-safe:animate-[shore-surge-alt_32s_ease-in-out_infinite]",
    delay: "-11s",
  },
];

const wavePalettes: Record<
  WeddingTheme,
  { skyTop: string; swellLight: string; swellMid: string; crest: string }
> = {
  ocean: {
    skyTop: "#f0fbfc",
    swellLight: "#f4fcfd",
    swellMid: "#0e7490",
    crest: "#f4fcfd",
  },
  peacock: {
    skyTop: "#faf0d7",
    swellLight: "#faf0d7",
    swellMid: "#b8860b",
    crest: "#faf0d7",
  },
};

function WaveBackdrop({ theme }: BackdropProps) {
  const palette = wavePalettes[theme];

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ocean-depth" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.skyTop} stopOpacity="0.65" />
          <stop offset="50%" stopColor="var(--theme-bg)" stopOpacity="0.1" />
          <stop offset="100%" stopColor="var(--theme-primary)" stopOpacity="0.12" />
        </linearGradient>

        <linearGradient id="incoming-swell-back" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor={palette.swellLight} stopOpacity="0.65" />
          <stop offset="45%" stopColor={palette.swellMid} stopOpacity="0.1" />
          <stop offset="100%" stopColor="var(--theme-primary)" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="incoming-swell-mid" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={palette.swellLight} stopOpacity="0.5" />
          <stop offset="30%" stopColor={palette.swellMid} stopOpacity="0.13" />
          <stop offset="100%" stopColor="var(--theme-primary)" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="incoming-swell-front" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.swellLight} stopOpacity="0.4" />
          <stop offset="25%" stopColor={palette.swellMid} stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--theme-primary)" stopOpacity="0.16" />
        </linearGradient>

        <radialGradient id="ocean-caustic-dapple" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.swellLight} stopOpacity="0.7" />
          <stop offset="100%" stopColor={palette.swellLight} stopOpacity="0" />
        </radialGradient>

        <filter id="ocean-caustic" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.024"
            numOctaves="3"
            seed="7"
            result="ripples"
          />
          <feDisplacementMap in="SourceGraphic" in2="ripples" scale="12" />
        </filter>
        <filter id="foam-glow" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="1440" height="900" fill="url(#ocean-depth)" />

      {/* Sunlit caustic dapples */}
      <g>
        {causticDapples.map((dapple, index) => (
          <ellipse
            key={index}
            cx={dapple.cx}
            cy={dapple.cy}
            rx={dapple.rx}
            ry={dapple.ry}
            transform={`rotate(${dapple.rotate} ${dapple.cx} ${dapple.cy})`}
            fill="url(#ocean-caustic-dapple)"
            className="motion-safe:animate-[shimmer-pulse_10s_ease-in-out_infinite]"
            style={{ animationDelay: dapple.delay }}
          />
        ))}
      </g>

      {/* Anchored bottom wave body */}
      <path
        d="M-200 660 C 220 620, 620 700, 1020 640 C 1320 600, 1520 660, 1680 630 L 1680 980 L -200 980 Z"
        fill="url(#incoming-swell-front)"
      />

      {/* Incoming waves surging from bottom & receding */}
      <g className="motion-safe:animate-[peacock-rise_2.6s_cubic-bezier(0.22,1,0.36,1)_both]">
        <g filter="url(#ocean-caustic)">
          {waveLayers.map((layer) => (
            <path
              key={layer.id}
              d={layer.fillPath}
              fill={`url(#${layer.fillId})`}
              className={layer.animationClass}
              style={{ animationDelay: layer.delay }}
            />
          ))}
        </g>

        {/* Luminous curling crest lips & trailing foam lace */}
        <g fill="none" filter="url(#foam-glow)" strokeLinecap="round">
          {waveLayers.map((layer) => (
            <g
              key={`crest-${layer.id}`}
              className={layer.animationClass}
              style={{ animationDelay: layer.delay }}
            >
              <path
                d={layer.crestPath}
                stroke={palette.crest}
                strokeWidth={layer.crestWidth}
                strokeOpacity={layer.crestOpacity}
              />
              <path
                d={layer.lacePath}
                stroke={palette.crest}
                strokeWidth={layer.laceWidth}
                strokeOpacity={layer.laceOpacity}
                strokeDasharray={layer.laceDash}
              />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

function PeacockBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -top-32 -right-24 h-[36rem] w-[36rem] rounded-full blur-3xl motion-safe:animate-[float-slow_18s_ease-in-out_infinite]"
        style={{
          background:
            "radial-gradient(circle, rgba(196, 145, 44, 0.22) 0%, rgba(196, 145, 44, 0) 70%)",
        }}
      />
      <div
        className="absolute -bottom-36 -left-24 h-[38rem] w-[38rem] rounded-full blur-3xl motion-safe:animate-[float-slow_22s_ease-in-out_infinite]"
        style={{
          animationDelay: "-6s",
          background: "radial-gradient(circle, rgba(11, 93, 71, 0.16) 0%, rgba(11, 93, 71, 0) 70%)",
        }}
      />
      <div
        className="absolute top-1/3 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full blur-3xl motion-safe:animate-[shimmer-pulse_12s_ease-in-out_infinite]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(253, 249, 241, 0.65) 0%, rgba(253, 249, 241, 0) 72%)",
        }}
      />
    </div>
  );
}

export function Backdrop({ theme }: BackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden opacity-90"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(circle at 18% 18%, color-mix(in srgb, var(--theme-surface) 75%, transparent) 0%, transparent 52%)",
            "radial-gradient(circle at 84% 20%, color-mix(in srgb, var(--theme-secondary) 11%, transparent) 0%, transparent 48%)",
            "radial-gradient(circle at 78% 84%, color-mix(in srgb, var(--theme-primary) 9%, transparent) 0%, transparent 52%)",
          ].join(", "),
        }}
      />
      {theme === "peacock" ? <PeacockBackdrop /> : <WaveBackdrop theme={theme} />}
      {/* Subtle tactile cardstock grain */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035] mix-blend-multiply"
        aria-hidden="true"
      >
        <filter id="paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-grain)" />
      </svg>
    </div>
  );
}
