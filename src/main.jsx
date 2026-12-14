import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import { ParkingProvider } from "./context/ParkingContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ParkingProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ParkingProvider>
  </StrictMode>,
);
