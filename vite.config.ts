/**
 * Vite + Vitest configuration.
 *
 * Bundle strategy — manual chunks for optimal caching:
 * ─────────────────────────────────────────────────────
 * vendor-react   react + react-dom + react-router  (very stable, cache for months)
 * vendor-utils   axios + zod                        (stable, cache for months)
 * vendor-ui      lucide-react (ALL icons)           (stable, cache for months)
 * vendor-crypto  bcrypt-ts                          (stable, cache for months)
 * index          app shell: Header, Auth, i18n      (changes per deploy)
 *
 * Page components are lazy-loaded from App.tsx → each becomes its own chunk
 * that is downloaded only when that route is visited.
 */
import {loadEnv, type Plugin} from "vite";
import {defineConfig} from "vitest/config";
import react from "@vitejs/plugin-react";
import {fileURLToPath, URL} from "node:url";

type Env = Record<string, string>;

/** Demo credentials of the mock backend. They must never reach a build that talks to the real backend. */
const MOCK_ONLY_VARIABLES = [
	"VITE_MOCK_ADMIN_EMAIL",
	"VITE_MOCK_ADMIN_PASSWORD",
	"VITE_MOCK_JOURNALIST_EMAIL",
	"VITE_MOCK_JOURNALIST_PASSWORD",
	"VITE_MOCK_JOURNALIST_NAME",
	"VITE_MOCK_JOURNALIST2_EMAIL",
	"VITE_MOCK_JOURNALIST2_PASSWORD",
	"VITE_MOCK_JOURNALIST2_NAME",
] as const;

/** "/Bugle-Planet", "Bugle-Planet/" or "" → "/Bugle-Planet/" or "/". */
function normalizeBase(value: string | undefined): string {
	const trimmed = (value ?? "").trim().replace(/^\/+|\/+$/g, "");
	return trimmed ? `/${trimmed}/` : "/";
}

/**
 * Fills `%CONNECT_SRC%` in index.html: the sources the page may send requests to, built from the
 * environment so that no address is typed into the HTML.
 *   • the backend, taken from VITE_API_URL (only its origin: scheme + host + port);
 *   • EmailJS, only when its key is configured (mock mode sends reset codes through it);
 *   • the Vite dev server's WebSocket, only while `npm run dev` is running.
 */
function connectSrcPlugin(env: Env): Plugin {
	return {
		name: "csp-connect-src",
		transformIndexHtml: {
			order: "pre",
			handler(html, ctx) {
				const sources = new Set<string>(["'self'"]);
				const api = env["VITE_API_URL"]?.trim();
				if (api && /^https?:\/\//i.test(api)) sources.add(new URL(api).origin);
				if (env["VITE_EMAILJS_PUBLIC_KEY"]?.trim()) {
					sources.add("https://api.emailjs.com");
				}
				if (ctx.server) sources.add("ws://localhost:*");
				return html.replace("%CONNECT_SRC%", [...sources].join(" "));
			},
		},
	};
}

/**
 * Emits `404.html` for GitHub Pages (single-page-app fallback). GitHub serves it for every unknown
 * path; it turns "/repo/some/route" into "/repo/?/some/route", and the inline script of index.html
 * restores the route. The number of path segments that belong to the site (the repository name) is
 * derived from VITE_BASE_PATH, so nothing is hard-coded and renaming the repository needs no edit.
 */
function spaFallbackPlugin(base: string): Plugin {
	const segments = base.split("/").filter(Boolean).length;
	const script = `
		var segmentCount = ${segments};
		var l = window.location;
		l.replace(
			l.protocol + "//" + l.hostname + (l.port ? ":" + l.port : "") +
			l.pathname.split("/").slice(0, 1 + segmentCount).join("/") + "/?/" +
			l.pathname.slice(1).split("/").slice(segmentCount).join("/").replace(/&/g, "~and~") +
			(l.search ? "&" + l.search.slice(1).replace(/&/g, "~and~") : "") +
			l.hash
		);`;
	return {
		name: "spa-404-fallback",
		apply: "build",
		generateBundle() {
			this.emitFile({
				type: "asset",
				fileName: "404.html",
				source: `<!doctype html>\n<html>\n\t<head>\n\t\t<meta charset="utf-8" />\n\t\t<title>Bugle Planet</title>\n\t\t<script>${script}\n\t\t</script>\n\t</head>\n\t<body></body>\n</html>\n`,
			});
		},
	};
}

export default defineConfig(({mode}) => {
	const envDir = fileURLToPath(new URL(".", import.meta.url));
	const env = loadEnv(mode, envDir, "VITE_") as Env;
	const proxyTarget = env["VITE_DEV_PROXY_TARGET"]?.trim();

	// Fail at build/dev time, not in the visitor's browser (tests stub the variables themselves)
	if (
		mode !== "test" &&
		env["VITE_USE_MOCK"] === "false" &&
		!env["VITE_API_URL"]?.trim()
	) {
		throw new Error(
			"VITE_USE_MOCK=false needs VITE_API_URL, e.g. https://your-service.onrender.com/api",
		);
	}

	// Vite copies EVERY VITE_* value found in .env into the bundle, whatever the code does with it.
	// With the real backend the demo credentials are therefore blanked out here, so a `.env` that is
	// also used for local mock development can never leak them into a production build.
	const realBackend = mode !== "test" && env["VITE_USE_MOCK"] === "false";
	const define = realBackend
		? Object.fromEntries(
				MOCK_ONLY_VARIABLES.map((name) => [`import.meta.env.${name}`, '""']),
			)
		: {};

	const base = normalizeBase(env["VITE_BASE_PATH"]);

	return {
		define,

		// The path the site is served from (GitHub Pages: "/<repository>/"). Set VITE_BASE_PATH; default "/".
		base,

		plugins: [react(), connectSrcPlugin(env), spaFallbackPlugin(base)],

		build: {
			chunkSizeWarningLimit: 600,
			rollupOptions: {
				output: {
					// Group modules into stable vendor chunks so the browser can cache
					// third-party code independently of application code changes.
					manualChunks: (id: string): string | undefined => {
						if (
							id.includes("node_modules/react") ||
							id.includes("node_modules/react-dom") ||
							id.includes("react-router")
						)
							return "vendor-react";
						if (
							id.includes("node_modules/axios") ||
							id.includes("node_modules/zod")
						)
							return "vendor-utils";
						// All lucide icons → one cacheable chunk
						if (
							id.includes("node_modules/lucide-react") ||
							id.includes("lucide-react")
						)
							return "vendor-ui";
						if (id.includes("node_modules/bcrypt-ts")) return "vendor-crypto";
						return undefined;
					},
				},
			},
		},

		server: {
			open: true,
			// Only for a relative VITE_API_URL such as "/api": set VITE_DEV_PROXY_TARGET to the backend address
			...(proxyTarget ? {proxy: {"/api": proxyTarget}} : {}),
		},

		preview: {port: 4173},

		test: {
			globals: true,
			environment: "jsdom",
			setupFiles: "./src/tests/setup.ts",
		},
	};
});
