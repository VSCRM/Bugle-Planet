import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {SourceLink} from "./SourceLink";
import {LocaleWrapper} from "../../tests/testHelpers";

const renderLink = (props: {name?: string; url?: string}) =>
	render(
		<LocaleWrapper>
			<SourceLink {...props} />
		</LocaleWrapper>,
	);

describe("SourceLink", () => {
	it("renders nothing for a news item that has no source (own news)", () => {
		const {container} = renderLink({});
		expect(container).toBeEmptyDOMElement();
	});

	it("credits the source by name", () => {
		renderLink({name: "uainfo.org", url: "https://uainfo.org/blognews/1.html"});
		expect(screen.getByText("uainfo.org")).toBeInTheDocument();
		expect(screen.getByText(/джерело/i)).toBeInTheDocument();
	});

	it("links to the original article in a new tab, isolated from this page", () => {
		renderLink({name: "uainfo.org", url: "https://uainfo.org/blognews/1.html"});
		const link = screen.getByRole("link", {
			name: /читати повністю на сайті джерела/i,
		});
		expect(link).toHaveAttribute("href", "https://uainfo.org/blognews/1.html");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link.getAttribute("rel")).toContain("noopener");
		expect(link.getAttribute("rel")).toContain("noreferrer");
	});

	it("shows the link even when the source has no display name", () => {
		renderLink({url: "https://uainfo.org/blognews/1.html"});
		expect(screen.getByRole("link")).toBeInTheDocument();
	});
});
