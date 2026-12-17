import { Link, Route, Routes } from "react-router";
import { CalendarIcon, HeartIcon, MapPinIcon } from "./components/icons";
import { SquaredgeBadge } from "./components/squaredge-badge";
import { WeddingPage } from "./components/wedding-page";
import { weddings } from "./data/weddings";

function Home() {
  return (
    <div
      className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#faf6ee] text-[#2c251d]"
      style={{
        backgroundImage: [
          "radial-gradient(circle at 15% 15%, rgba(184, 134, 11, 0.12) 0%, transparent 45%)",
          "radial-gradient(circle at 85% 20%, rgba(11, 57, 84, 0.1) 0%, transparent 45%)",
          "radial-gradient(circle at 50% 90%, rgba(11, 93, 71, 0.08) 0%, transparent 50%)",
        ].join(", "),
      }}
    >
      <main className="mx-auto flex w-full max-w-[min(92vw,56rem)] flex-1 flex-col items-center justify-center gap-[clamp(1.75rem,4vh,2.75rem)] px-[clamp(1rem,3vw,2rem)] py-[clamp(2rem,5vh,3.5rem)]">
        <title>Wedding Invitations — February 2027</title>
        <header className="space-y-3 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#b8860b]/25 bg-white/60 px-4 py-1 text-xs font-semibold tracking-widest text-[#8c6608] uppercase backdrop-blur-[2px]">
            <HeartIcon className="h-3 w-3" />
            Family Celebrations · February 2027
            <HeartIcon className="h-3 w-3" />
          </p>
          <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-tight font-normal text-[#1f2a24]">
            Wedding Invitations
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[#5c5346]">
            Select an invitation below to view the ceremony schedule, add events to your calendar,
            and get directions to the mandapam.
          </p>
        </header>

        <nav className="grid w-full gap-5 sm:grid-cols-2">
          {weddings.map((wedding) => (
            <Link
              key={wedding.slug}
              to={`/${wedding.slug}`}
              data-theme={wedding.theme}
              className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-theme-primary/20 bg-theme-bg/90 p-6 text-theme-fg shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-theme-primary/40 hover:shadow-md"
            >
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                  <CalendarIcon className="h-3.5 w-3.5" />
                  {wedding.dateSummary}
                </span>
                <h2 className="font-display text-[clamp(1.85rem,3.5vw,2.35rem)] leading-tight font-bold text-theme-primary">
                  {wedding.groom}{" "}
                  <span className="text-[clamp(1.5rem,2.8vw,1.875rem)] font-semibold text-theme-secondary">
                    &amp;
                  </span>{" "}
                  {wedding.bride}
                </h2>
                <p className="text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                  {wedding.occasion}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-theme-muted">
                  <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                  {wedding.venue.name}
                </p>
              </div>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-theme-btn px-4 py-2 text-xs font-semibold text-theme-surface shadow-xs transition-colors group-hover:bg-theme-btn-hover">
                  View Invitation →
                </span>
              </div>
            </Link>
          ))}
        </nav>

        <footer className="pt-2">
          <SquaredgeBadge />
        </footer>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {weddings.map((wedding) => (
        <Route
          key={wedding.slug}
          path={`/${wedding.slug}`}
          element={<WeddingPage wedding={wedding} />}
        />
      ))}
    </Routes>
  );
}

export default App;
