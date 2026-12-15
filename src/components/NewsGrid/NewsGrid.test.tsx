import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {NewsGrid} from "./NewsGrid";

describe("NewsGrid", () => {
	it("renders all children", () => {
		render(
			<NewsGrid>
				<div>one</div>
				<div>two</div>
				<div>three</div>
			</NewsGrid>,
		);
		expect(screen.getByText("one")).toBeInTheDocument();
		expect(screen.getByText("two")).toBeInTheDocument();
		expect(screen.getByText("three")).toBeInTheDocument();
	});

	it("passes style and aria-busy to the wrapper", () => {
		const {container} = render(
			<NewsGrid style={{opacity: 0.6}} aria-busy={true}>
				<div>item</div>
			</NewsGrid>,
		);
		const grid = container.firstElementChild as HTMLElement;
		expect(grid.style.opacity).toBe("0.6");
		expect(grid).toHaveAttribute("aria-busy", "true");
	});
});
