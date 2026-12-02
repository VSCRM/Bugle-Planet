import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {AuthorBadge} from "./AuthorBadge";
import {LocaleWrapper} from "../../tests/testHelpers";

const renderBadge = (props: React.ComponentProps<typeof AuthorBadge>) =>
	render(
		<LocaleWrapper>
			<AuthorBadge {...props} />
		</LocaleWrapper>,
	);

describe("AuthorBadge", () => {
	it("shows the name and the initials when there is no photo", () => {
		renderBadge({name: "Олена Петренко"});
		expect(screen.getByText("Олена Петренко")).toBeInTheDocument();
		expect(screen.getByText("ОП")).toBeInTheDocument();
	});

	it("shows the photo instead of the initials when there is one", () => {
		const {container} = renderBadge({
			name: "Олена Петренко",
			avatar: "https://x.test/a.jpg",
		});
		expect(container.querySelector("img")).toHaveAttribute(
			"src",
			"https://x.test/a.jpg",
		);
		expect(screen.queryByText("ОП")).not.toBeInTheDocument();
	});

	it("keeps the decorative photo out of the accessibility tree (the name is next to it)", () => {
		const {container} = renderBadge({
			name: "Іван",
			avatar: "https://x.test/a.jpg",
		});
		expect(container.querySelector("img")).toHaveAttribute("alt", "");
	});

	it("falls back to 'Editorial office' when the author is unknown", () => {
		renderBadge({});
		expect(screen.getByText("Редакція")).toBeInTheDocument();
		expect(screen.getByText("Р")).toBeInTheDocument();
	});

	it("ignores a blank name", () => {
		renderBadge({name: "   "});
		expect(screen.getByText("Редакція")).toBeInTheDocument();
	});
});
