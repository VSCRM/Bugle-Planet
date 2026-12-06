import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {ArticleBody} from "./ArticleBody";
import {parseBlocks} from "./parseBlocks";

describe("parseBlocks", () => {
	it("splits paragraphs on empty lines and keeps single line breaks", () => {
		expect(parseBlocks("One\nstill one\n\nTwo")).toEqual([
			{kind: "p", text: "One\nstill one"},
			{kind: "p", text: "Two"},
		]);
	});

	it("recognises headings, also when text follows without an empty line", () => {
		expect(parseBlocks("## Title\nText under it\n\n### Small")).toEqual([
			{kind: "h2", text: "Title"},
			{kind: "p", text: "Text under it"},
			{kind: "h3", text: "Small"},
		]);
	});

	it("recognises bulleted and numbered lists", () => {
		expect(parseBlocks("- a\n- b\n\n1. x\n2) y")).toEqual([
			{kind: "ul", items: ["a", "b"]},
			{kind: "ol", items: ["x", "y"]},
		]);
	});

	it("keeps a mixed block as a paragraph", () => {
		expect(parseBlocks("- a\nplain")).toEqual([
			{kind: "p", text: "- a\nplain"},
		]);
	});

	it("returns nothing for empty or missing text", () => {
		expect(parseBlocks(undefined)).toEqual([]);
		expect(parseBlocks("  \n\n ")).toEqual([]);
	});
});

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

	it("leaves lone asterisks alone", () => {
		render(<ArticleBody content={"2 * 3 = 6 and a*b"} />);
		expect(screen.getByText("2 * 3 = 6 and a*b")).toBeInTheDocument();
	});
});
