import {describe, it, expect} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";
import {NewsSlider} from "./NewsSlider";
import {TestWrapper, MOCK_ARTICLE} from "../../tests/testHelpers";
import type {Article} from "../../schemas";

const make = (count: number): Article[] =>
	Array.from({length: count}, (_, i) => ({
		...MOCK_ARTICLE,
		id: i + 1,
		title: `Story ${i + 1}`,
	}));

const renderSlider = (articles: Article[]) =>
	render(
		<TestWrapper>
			<NewsSlider articles={articles} />
		</TestWrapper>,
	);

const activeCounter = (container: HTMLElement): string =>
	container.querySelector("[aria-hidden='true'][class*='counter']")
		?.textContent ?? "";

describe("NewsSlider", () => {
	it("renders nothing for fewer than 3 stories", () => {
		const {container} = renderSlider(make(2));
		expect(container).toBeEmptyDOMElement();
	});

	it("uses an odd number of slides (4 → 3)", () => {
		renderSlider(make(4));
		expect(screen.getAllByRole("group", {hidden: true})).toHaveLength(3);
	});

	it("is exposed as a labelled carousel", () => {
		renderSlider(make(5));
		expect(screen.getByRole("region")).toHaveAttribute(
			"aria-roledescription",
			"carousel",
		);
	});

	it("renders one progress segment per slide", () => {
		renderSlider(make(5));
		expect(
			screen.getAllByRole("button", {name: /^Перейти до новини/}),
		).toHaveLength(5);
	});

	it("goes to the next / previous slide and wraps around", () => {
		const {container} = renderSlider(make(3));
		expect(activeCounter(container)).toContain("01");

		fireEvent.click(screen.getByRole("button", {name: "Наступна новина"}));
		expect(activeCounter(container)).toContain("02");

		fireEvent.click(screen.getByRole("button", {name: "Попередня новина"}));
		fireEvent.click(screen.getByRole("button", {name: "Попередня новина"}));
		expect(activeCounter(container)).toContain("03");
	});

	it("jumps to a slide with the progress segments", () => {
		const {container} = renderSlider(make(5));
		fireEvent.click(
			screen.getByRole("button", {name: "Перейти до новини 4 з 5"}),
		);
		expect(activeCounter(container)).toContain("04");
	});

	it("reacts to the arrow keys", () => {
		const {container} = renderSlider(make(3));
		fireEvent.keyDown(screen.getByRole("region"), {key: "ArrowRight"});
		expect(activeCounter(container)).toContain("02");
		fireEvent.keyDown(screen.getByRole("region"), {key: "ArrowLeft"});
		expect(activeCounter(container)).toContain("01");
	});

	it("toggles autoplay with the pause button", () => {
		renderSlider(make(3));
		fireEvent.click(
			screen.getByRole("button", {name: "Призупинити автопрокручування"}),
		);
		expect(
			screen.getByRole("button", {name: "Відновити автопрокручування"}),
		).toBeInTheDocument();
	});

	it("overlaps neighbouring slides so no seam can show between them", () => {
		renderSlider(make(5));
		const slides = screen.getAllByRole("group", {hidden: true});
		expect(slides).toHaveLength(5);
		for (const slide of slides) {
			expect(slide.style.width).toContain("+ 4px");
		}
	});

	it("only the active slide has a focusable link", () => {
		renderSlider(make(3));
		const links = screen.getAllByRole("link", {hidden: true});
		expect(
			links.filter((l) => l.getAttribute("tabindex") === "0"),
		).toHaveLength(1);
	});
});

describe("NewsSlider pictures", () => {
	it("shows a placeholder, not a stock photo, on a story without a picture", () => {
		const stories = make(3).map((a, i) =>
			i === 1 ? {...a, image: undefined} : a,
		);
		const {container} = renderSlider(stories);
		expect(screen.getAllByTestId("image-placeholder")).toHaveLength(1);
		// the two other stories keep their own pictures
		expect(container.querySelectorAll("img")).toHaveLength(2);
	});

	it("falls back to the placeholder when a picture cannot be loaded", () => {
		const {container} = renderSlider(make(3));
		fireEvent.error(container.querySelector("img") as HTMLImageElement);
		expect(screen.getAllByTestId("image-placeholder")).toHaveLength(1);
	});
});
