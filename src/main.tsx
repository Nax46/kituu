import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import RootErrorBoundary from "./components/RootErrorBoundary";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

createRoot(rootEl).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>,
);
