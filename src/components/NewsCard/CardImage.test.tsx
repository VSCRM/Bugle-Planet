import {describe, it, expect} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";
import {CardImage} from "./CardImage";

describe("CardImage", () => {
	it("shows the picture the journalist chose", () => {
		const {container} = render(
			<CardImage src="https://x.test/own.jpg" alt="Story" />,
		);
		expect(container.querySelector("img")).toHaveAttribute(
			"src",
			"https://x.test/own.jpg",
		);
		expect(screen.queryByTestId("image-placeholder")).toBeNull();
	});

	it("shows a placeholder, and no picture at all, when none was chosen", () => {
		const {container} = render(<CardImage alt="Story" />);
		expect(screen.getByTestId("image-placeholder")).toBeInTheDocument();
		expect(container.querySelector("img")).toBeNull();
	});

	it("treats an empty address like no picture", () => {
		const {container} = render(<CardImage src="" alt="Story" />);
		expect(screen.getByTestId("image-placeholder")).toBeInTheDocument();
		expect(container.querySelector("img")).toBeNull();
	});

	it("falls back to the placeholder, never to a stock photo, when the file cannot be loaded", () => {
		const {container} = render(
			<CardImage src="https://x.test/broken.jpg" alt="Story" />,
		);
		fireEvent.error(container.querySelector("img") as HTMLImageElement);
		expect(screen.getByTestId("image-placeholder")).toBeInTheDocument();
		expect(container.querySelector("img")).toBeNull();
		expect(container.innerHTML).not.toContain("unsplash");
	});

	it("gives a new address its own chance after an old one failed", () => {
		const {container, rerender} = render(
			<CardImage src="https://x.test/broken.jpg" alt="Story" />,
		);
		fireEvent.error(container.querySelector("img") as HTMLImageElement);
		rerender(<CardImage src="https://x.test/fixed.jpg" alt="Story" />);
		expect(container.querySelector("img")).toHaveAttribute(
			"src",
			"https://x.test/fixed.jpg",
		);
	});
});
