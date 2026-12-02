import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {Routes, Route} from "react-router";
import {RoleRoute} from "./RoleRoute";
import {TestWrapper} from "../tests/testHelpers";
import type {User} from "../schemas";

const renderRoute = (user: User | null) =>
	render(
		<TestWrapper authValue={{user}} initialRoute="/admin">
			<Routes>
				<Route
					path="/admin"
					element={
						<RoleRoute roles={["ADMIN"]}>
							<p>admin area</p>
						</RoleRoute>
					}
				/>
				<Route path="/login" element={<p>login page</p>} />
				<Route path="/" element={<p>home page</p>} />
			</Routes>
		</TestWrapper>,
	);

describe("RoleRoute", () => {
	it("lets a user with the right role in", () => {
		renderRoute({username: "a@b.com", role: "ADMIN"});
		expect(screen.getByText("admin area")).toBeInTheDocument();
	});

	it("sends a signed-out visitor to the login page", () => {
		renderRoute(null);
		expect(screen.getByText("login page")).toBeInTheDocument();
	});

	it.each(["USER", "JOURNALIST"] as const)(
		"sends a %s to the home page",
		(role) => {
			renderRoute({username: "a@b.com", role});
			expect(screen.getByText("home page")).toBeInTheDocument();
			expect(screen.queryByText("admin area")).not.toBeInTheDocument();
		},
	);

	it("sends a user whose role is unknown (an old session) to the home page", () => {
		renderRoute({username: "a@b.com"});
		expect(screen.getByText("home page")).toBeInTheDocument();
	});
});
