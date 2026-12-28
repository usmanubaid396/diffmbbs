import { Footer, Header } from "./components/LandingFrame";
import { Home } from "./components/Home";

export function App() {
  return (
    <>
      <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4" href="#main">
        Skip to content
      </a>
      <Header />
      <Home />
      <Footer />
    </>
  );
}
