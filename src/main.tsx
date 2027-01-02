import "./styles.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root")!;
const app=<App fourth={/^\/fourth-year\/?$/.test(location.pathname)} third={/^\/third-year\/?$/.test(location.pathname)} first={/^\/first-year\/?$/.test(location.pathname)} final={/^\/final-year\/?$/.test(location.pathname)} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
