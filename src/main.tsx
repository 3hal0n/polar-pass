import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThunderIDProvider } from "@thunderid/react";
import App from "./App";
import "./styles.css";

const baseUrl = import.meta.env.VITE_THUNDERID_BASE_URL as string | undefined;
const clientId = import.meta.env.VITE_THUNDERID_CLIENT_ID as string | undefined;

const root = createRoot(document.getElementById("root")!);

if (!baseUrl || !clientId || clientId.startsWith("<")) {
  root.render(
    <main className="shell">
      <div className="card">
        <h1>Almost there</h1>
        <p>
          Copy <code>.env.example</code> to <code>.env</code> and fill in your ThunderID
          base URL and Client ID. The README walks through it.
        </p>
      </div>
    </main>,
  );
} else {
  root.render(
    <StrictMode>
      <ThunderIDProvider baseUrl={baseUrl} clientId={clientId} scopes={["openid", "profile", "email"]}>
        <App />
      </ThunderIDProvider>
    </StrictMode>,
  );
}
