import React from "react";
import ReactDOM from "react-dom/client";
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: "production",
  debug: true,
});

function App() {
  const triggerError = () => {
    throw new Error("Frontend Sentry Test Error 12345");
  };

  return (
    <div>
      <h1>Sentry Test App</h1>
      <button onClick={triggerError}>Trigger Frontend Error</button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);