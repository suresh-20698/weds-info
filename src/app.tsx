import { Link, Route, Routes } from "react-router";
import { WeddingPage } from "./components/wedding-page";
import { weddings } from "./data/weddings";

function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-8 bg-theme-bg px-5 py-12 text-theme-fg">
      <title>Wedding Invitations — February 2027</title>
      <header className="space-y-2 text-center">
        <p className="text-xs font-semibold tracking-widest text-theme-secondary uppercase">
          Family Celebrations · February 2027
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-theme-primary sm:text-4xl">
          Wedding Invitations
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-theme-muted">
          Select an invitation below to view the ceremony schedule, add events to your calendar, and
          get directions to the mandapam.
        </p>
      </header>
      <nav className="grid w-full gap-4 sm:grid-cols-2">
        {weddings.map((wedding) => (
          <Link
            key={wedding.slug}
            to={`/${wedding.slug}`}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-theme-border bg-theme-surface p-5 transition-shadow hover:shadow-md"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wider text-theme-secondary uppercase">
                {wedding.dateSummary}
              </p>
              <h2 className="text-lg font-semibold text-theme-primary">{wedding.title}</h2>
              <p className="text-xs text-theme-muted">{wedding.venue.name}</p>
            </div>
            <span className="text-xs font-semibold text-theme-primary">View Invitation →</span>
          </Link>
        ))}
      </nav>
    </main>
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
