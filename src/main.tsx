import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { ApplicationProvider } from "./state/ApplicationContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ApplicationProvider>
      <App />
    </ApplicationProvider>
  </React.StrictMode>
);
