import React, { startTransition } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import "@/styles/fonts.css";
import "@/index.css";
import "@/styles/workbench-editorial.css";
import "@/styles/workbench-pages.css";
import "@/styles/workbench-system.css";
import "@/styles/workbench-credentials.css";
import "@/styles/motion-polish.css";
import "@/styles/sheets.css";
import "@/styles/shape-contract.css";

const container = document.getElementById("root");
const app = (
  <React.StrictMode>
    {/* Navigations run as transitions: the current page stays put until the
        next page's code has loaded, instead of flashing a loading state. */}
    <BrowserRouter future={{ v7_startTransition: true }}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Prerendered pages carry their route; the 404 page ("*") fits any path.
const staticRoute = document.documentElement.dataset.route;
const requestedRoute = window.location.pathname.replace(/\/+$/, "") || "/";
if (staticRoute && staticRoute !== "*" && staticRoute !== requestedRoute)
  container.replaceChildren();
document.documentElement.classList.remove("route-bootstrap");
if (container.hasChildNodes()) {
  // The page is already readable, so hydration can run as a transition:
  // React works through it in small slices instead of one long task.
  startTransition(() => {
    ReactDOM.hydrateRoot(container, app);
  });
} else {
  ReactDOM.createRoot(container).render(app);
}
