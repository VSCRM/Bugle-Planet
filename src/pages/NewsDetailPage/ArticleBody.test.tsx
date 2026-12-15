import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {ArticleBody} from "./ArticleBody";

describe("ArticleBody", () => {
	it("renders headings, lists and emphasis as real elements", () => {
		render(
			<ArticleBody
				content={"## Section\n\nA **bold** and *slanted* word\n\n- one\n- two"}
			/>,
		);
		expect(
			screen.getByRole("heading", {level: 2, name: "Section"}),
		).toBeInTheDocument();
		expect(screen.getByText("bold").tagName).toBe("STRONG");
		expect(screen.getByText("slanted").tagName).toBe("EM");
		expect(screen.getAllByRole("listitem")).toHaveLength(2);
	});

	it("never interprets HTML: tags stay visible text", () => {
		const {container} = render(
			<ArticleBody content={"<script>alert(1)</script> <b>x</b>"} />,
		);
		expect(container.querySelector("script")).toBeNull();
		expect(container.querySelector("b")).toBeNull();
		expect(container.textContent).toContain("<script>alert(1)</script>");
	});

	it("renders bold and italic together", () => {
		render(<ArticleBody content={"a ***both*** b"} />);
		const both = screen.getByText("both");
		expect(both.tagName).toBe("EM");
		expect(both.parentElement?.tagName).toBe("STRONG");
	});

	it("leaves lone asterisks alone", () => {
		render(<ArticleBody content={"2 * 3 = 6 and a*b"} />);
		expect(screen.getByText("2 * 3 = 6 and a*b")).toBeInTheDocument();
	});
});

describe("ArticleBody alignment", () => {
	it("applies the alignment the journalist chose to each kind of block", () => {
		const {container} = render(
			<ArticleBody
				content={
					"{center} ## Назва\n\n{right} Абзац справа\n\n{center} - а\n- б\n\n{left} 1. раз\n2. два"
				}
			/>,
		);
		expect(screen.getByRole("heading", {level: 2})).toHaveStyle({
			textAlign: "center",
		});
		expect(screen.getByText("Абзац справа")).toHaveStyle({textAlign: "right"});
		expect(container.querySelector("ul")).toHaveStyle({textAlign: "center"});
		expect(container.querySelector("ol")).toHaveStyle({textAlign: "left"});
	});

	it("sets no inline alignment when nothing was chosen (the stylesheet decides)", () => {
		render(<ArticleBody content={"Звичайний абзац"} />);
		expect(
			screen.getByText("Звичайний абзац").getAttribute("style"),
		).toBeNull();
	});

	it("never shows the marker as text", () => {
		const {container} = render(<ArticleBody content={"{justify} Текст"} />);
		expect(container.textContent).toBe("Текст");
	});
});
