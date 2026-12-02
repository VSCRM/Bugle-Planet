import {describe, it, expect, vi, beforeEach, afterEach} from "vitest";
import {renderHook, act} from "@testing-library/react";
import {type ReactNode} from "react";
import {MemoryRouter} from "react-router";
import {LocaleProvider} from "../i18n/LocaleContext";

// The config object is shared and mutable, so each test can pick mock or real mode.
const cfg = vi.hoisted(() => ({
	USE_MOCK: true,
	GOOGLE_LOGIN_URL: "http://api.test/oauth2/authorization/google",
}));
vi.mock("../config", () => ({default: cfg}));

vi.mock("./useAuth", () => ({
	useAuth: () => ({login: vi.fn(), loading: false}),
}));

import {useLoginForm} from "./useLoginForm";

function wrapperFor(entry = "/login") {
	return function Wrapper({children}: {children: ReactNode}) {
		return (
			<LocaleProvider>
				<MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>
			</LocaleProvider>
		);
	};
}

describe("useLoginForm — Google sign-in", () => {
	const assign = vi.fn();

	beforeEach(() => {
		assign.mockClear();
		cfg.USE_MOCK = true;
		vi.stubGlobal("location", {...window.location, assign});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("starts without an error on a normal visit", () => {
		const {result} = renderHook(() => useLoginForm(), {wrapper: wrapperFor()});
		expect(result.current.authError).toBe("");
	});

	it("shows an error when the backend redirected back with ?error=google", () => {
		const {result} = renderHook(() => useLoginForm(), {
			wrapper: wrapperFor("/login?error=google"),
		});
		expect(result.current.authError).toMatch(/google/i);
	});

	it("in real mode sends the browser to the backend OAuth endpoint", () => {
		cfg.USE_MOCK = false;
		const {result} = renderHook(() => useLoginForm(), {wrapper: wrapperFor()});

		act(() => result.current.handleGoogleLogin());

		expect(assign).toHaveBeenCalledWith(
			"http://api.test/oauth2/authorization/google",
		);
		expect(result.current.authError).toBe("");
	});

	it("in mock mode explains that Google needs the real backend instead of navigating", () => {
		const {result} = renderHook(() => useLoginForm(), {wrapper: wrapperFor()});

		act(() => result.current.handleGoogleLogin());

		expect(assign).not.toHaveBeenCalled();
		expect(result.current.authError).toMatch(/VITE_USE_MOCK/);
	});
});
