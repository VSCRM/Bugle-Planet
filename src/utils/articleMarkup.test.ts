import {describe, it, expect} from "vitest";
import {parseBlocks, parseInline} from "./articleMarkup";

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

describe("parseInline", () => {
	it("finds bold, italic and bold-italic pieces", () => {
		expect(parseInline("a **b** *c* ***d*** e")).toEqual([
			{text: "a ", bold: false, italic: false},
			{text: "b", bold: true, italic: false},
			{text: " ", bold: false, italic: false},
			{text: "c", bold: false, italic: true},
			{text: " ", bold: false, italic: false},
			{text: "d", bold: true, italic: true},
			{text: " e", bold: false, italic: false},
		]);
	});

	it("ignores asterisks that do not wrap a word", () => {
		expect(parseInline("2 * 3 = 6")).toEqual([
			{text: "2 * 3 = 6", bold: false, italic: false},
		]);
	});
});

describe("indent made with Tab", () => {
	it("keeps the em-space indent at the start of a paragraph", () => {
		const blocks = parseBlocks(
			"\u2003\u2003Перший абзац\n\n\u2003\u2003Другий",
		);
		expect(blocks).toEqual([
			{kind: "p", text: "\u2003\u2003Перший абзац"},
			{kind: "p", text: "\u2003\u2003Другий"},
		]);
	});

	it("still trims ordinary spaces", () => {
		expect(parseBlocks("   ## Заголовок  ")).toEqual([
			{kind: "h2", text: "Заголовок"},
		]);
	});
});

describe("alignment markers", () => {
	it("reads {center}, {right}, {justify} and {left} at the start of a block", () => {
		expect(
			parseBlocks(
				"{center} Посередині\n\n{right} Справа\n\n{justify}Широко\n\n{left} Зліва",
			),
		).toEqual([
			{kind: "p", text: "Посередині", align: "center"},
			{kind: "p", text: "Справа", align: "right"},
			{kind: "p", text: "Широко", align: "justify"},
			{kind: "p", text: "Зліва", align: "left"},
		]);
	});

	it("works on headings and on whole lists", () => {
		expect(parseBlocks("{center} ## Заголовок\n\n{right} - а\n- б")).toEqual([
			{kind: "h2", text: "Заголовок", align: "center"},
			{kind: "ul", items: ["а", "б"], align: "right"},
		]);
	});

	it("accepts the marker alone on the first line", () => {
		expect(parseBlocks("{center}\nТекст")).toEqual([
			{kind: "p", text: "Текст", align: "center"},
		]);
	});

	it("gives a block without a marker no alignment at all", () => {
		const [block] = parseBlocks("Звичайний абзац");
		expect(block).toEqual({kind: "p", text: "Звичайний абзац"});
		expect(block && "align" in block).toBe(false);
	});

	it("marks only the first block of a chunk and ignores a marker in the middle of the text", () => {
		expect(parseBlocks("{center} ## Title\nUnder it")).toEqual([
			{kind: "h2", text: "Title", align: "center"},
			{kind: "p", text: "Under it"},
		]);
		expect(parseBlocks("Text {center} inside")).toEqual([
			{kind: "p", text: "Text {center} inside"},
		]);
	});

	it("ignores an unknown marker", () => {
		expect(parseBlocks("{middle} Text")).toEqual([
			{kind: "p", text: "{middle} Text"},
		]);
	});
});
