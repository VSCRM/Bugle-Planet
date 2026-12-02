import {describe, it, expect, vi, beforeEach} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import {Routes, Route} from "react-router";
import {OAuthCallbackPage} from "./OAuthCallbackPage";
import {TestWrapper} from "../../tests/testHelpers";
import type {AuthResult} from "../../schemas";

const OK: AuthResult = {
	success: true,
	user: {username: "g@gmail.com", nickname: "G"},
};

function renderPage(loginWithToken: (token: string) => Promise<AuthResult>) {
	return render(
		<TestWrapper authValue={{loginWithToken}} initialRoute="/oauth-callback">
			<Routes>
				<Route path="/oauth-callback" element={<OAuthCallbackPage />} />
				<Route path="/profile" element={<p>profile page</p>} />
			</Routes>
		</TestWrapper>,
	);
}

describe("OAuthCallbackPage", () => {
	beforeEach(() => {
		window.history.replaceState(null, "", "/");
	});

	it("signs in with the token from the URL fragment and goes to the profile", async () => {
		window.history.replaceState(null, "", "/oauth-callback#token=abc.def.ghi");
		const loginWithToken = vi.fn().mockResolvedValue(OK);

		renderPage(loginWithToken);

		await waitFor(() =>
			expect(screen.getByText("profile page")).toBeInTheDocument(),
		);
		expect(loginWithToken).toHaveBeenCalledTimes(1);
		expect(loginWithToken).toHaveBeenCalledWith("abc.def.ghi");
	});

	it("removes the token from the address bar at once", async () => {
		window.history.replaceState(null, "", "/oauth-callback#token=secret-token");
		renderPage(vi.fn().mockResolvedValue(OK));

		await waitFor(() =>
			expect(screen.getByText("profile page")).toBeInTheDocument(),
		);
		expect(window.location.hash).toBe("");
		expect(window.location.href).not.toContain("secret-token");
	});

	it("shows an error and a way back when the URL has no token", async () => {
		window.history.replaceState(null, "", "/oauth-callback");
		const loginWithToken = vi.fn();

		renderPage(loginWithToken);

		expect(await screen.findByRole("alert")).toBeInTheDocument();
		expect(loginWithToken).not.toHaveBeenCalled();
		expect(screen.getByRole("link", {name: /назад до входу/i})).toHaveAttribute(
			"href",
			"/login",
		);
	});

	it("shows an error when the backend rejects the token", async () => {
		window.history.replaceState(null, "", "/oauth-callback#token=expired");
		renderPage(
			vi.fn().mockResolvedValue({success: false, message: "unauthorized"}),
		);

		expect(await screen.findByRole("alert")).toBeInTheDocument();
		expect(screen.queryByText("profile page")).not.toBeInTheDocument();
	});
});
