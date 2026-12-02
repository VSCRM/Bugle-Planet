import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {Navigation} from "./Navigation";
import {TestWrapper} from "../../tests/testHelpers";
import type {User} from "../../schemas";

const renderNav = (user: User | null) =>
	render(
		<TestWrapper authValue={{user}}>
			<Navigation />
		</TestWrapper>,
	);

describe("Navigation — links by role", () => {
	it("shows only the common links to a signed-out visitor and a reader", () => {
		renderNav({username: "a@b.com", role: "USER"});
		expect(
			screen.queryByRole("link", {name: "Написати новину"}),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("link", {name: "Адмін"})).not.toBeInTheDocument();
	});

	it("shows 'Write news' to a journalist", () => {
		renderNav({username: "a@b.com", role: "JOURNALIST"});
		expect(screen.getByRole("link", {name: "Написати новину"})).toHaveAttribute(
			"href",
			"/journalist/new",
		);
		expect(screen.queryByRole("link", {name: "Адмін"})).not.toBeInTheDocument();
	});

	it("shows 'Admin' to an administrator, who does not write news", () => {
		renderNav({username: "a@b.com", role: "ADMIN"});
		expect(screen.getByRole("link", {name: "Адмін"})).toHaveAttribute(
			"href",
			"/admin",
		);
		expect(
			screen.queryByRole("link", {name: "Написати новину"}),
		).not.toBeInTheDocument();
	});

	it("shows nothing extra when nobody is signed in", () => {
		renderNav(null);
		expect(screen.queryByRole("link", {name: "Адмін"})).not.toBeInTheDocument();
		expect(
			screen.queryByRole("link", {name: "Написати новину"}),
		).not.toBeInTheDocument();
	});
});
