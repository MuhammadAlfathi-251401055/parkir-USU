import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";
import StorageNotice from "./components/StorageNotice";
import ErrorBoundary from "./components/ErrorBoundary";
import { migrateAccounts } from "./utils/accounts";
import { AuthProvider } from "./context/AuthContext";
import { ParkingProvider } from "./context/ParkingContext";

migrateAccounts();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <ParkingProvider>
        <AuthProvider>
          <App />
          <StorageNotice />
        </AuthProvider>
      </ParkingProvider>
    </ErrorBoundary>
  </StrictMode>,
);
