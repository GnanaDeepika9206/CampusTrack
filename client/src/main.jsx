
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";

import "./index.css";
import App from "./App.jsx";

// Check whether Google Client ID is loaded
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

console.log(
  "Google Client ID loaded:",
  Boolean(GOOGLE_CLIENT_ID)
);

if (!GOOGLE_CLIENT_ID) {
  console.error(
    "Google Client ID is missing. Check client/.env file."
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID || ""}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
);
