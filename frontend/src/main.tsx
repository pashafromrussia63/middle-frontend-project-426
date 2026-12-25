import React from "react";
import ReactDOM from "react-dom/client";

import * as Sentry from "@sentry/react";

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: "production",
    debug: true,
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <h1>Hello from Vite</h1>
        <button
            type="button"
            onClick={() => {
                throw new Error("Sentry frontend test error");
            }}
        >
            Test Sentry Error
        </button>
    </React.StrictMode>
);