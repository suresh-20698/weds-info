import { BrowserRouter, Route, Routes } from "react-router";
import { RequestQuote } from "./components/request-quote";
import { WeddingPage } from "./components/wedding-page";
import { weddings } from "./data/weddings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {weddings.map((wedding) => (
          <Route
            key={wedding.slug}
            path={`/${wedding.slug}`}
            element={<WeddingPage key={wedding.slug} wedding={wedding} />}
          />
        ))}
        <Route path="*" element={<RequestQuote />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
