/**
 * Application entry point.
 *
 * Mounts the React tree. (There is no CSRF token any more: the API uses a Bearer
 * token in a header, not cookies, so there is nothing for a foreign site to ride on.)
 */
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import App from "./App";
import "./styles/global.css";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element #root not found in DOM.");

createRoot(rootEl).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
