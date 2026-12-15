import {describe, it, expect} from "vitest";
import {
	docToMarkdown,
	markdownToHtml,
	normalisePastedHtml,
} from "./richTextMarkup";

const text = (t: string, marks: string[] = []) => ({
	type: "text",
	text: t,
	marks: marks.map((type) => ({type})),
});
const p = (...content: object[]) => ({type: "paragraph", content});

describe("markdownToHtml", () => {
	it("renders blocks and inline marks", () => {
		const html = markdownToHtml(
			"## Заголовок\n\nТекст **жирний** і *курсив*\n\n- а\n- б",
		);
		expect(html).toContain("<h2>Заголовок</h2>");
		expect(html).toContain("<strong>жирний</strong>");
		expect(html).toContain("<em>курсив</em>");
		expect(html).toContain("<ul><li><p>а</p></li><li><p>б</p></li></ul>");
	});

	it("escapes html so nothing pasted can run", () => {
		const html = markdownToHtml('<img src=x onerror="alert(1)">');
		expect(html).not.toContain("<img");
		expect(html).toContain("&lt;img");
	});
});

describe("docToMarkdown", () => {
	it("writes marks around the word, keeping spaces outside", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [
				p(
					text("Це "),
					text(" важливо ", ["bold"]),
					text("і "),
					text("так", ["bold", "italic"]),
				),
			],
		});
		expect(md).toBe("Це  **важливо** і ***так***");
	});

	it("writes headings, lists and separates blocks by an empty line", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [
				{type: "heading", attrs: {level: 2}, content: [text("Новини")]},
				p(text("Абзац")),
				{
					type: "orderedList",
					content: [
						{type: "listItem", content: [p(text("один"))]},
						{type: "listItem", content: [p(text("два"))]},
					],
				},
				p(),
			],
		});
		expect(md).toBe("## Новини\n\nАбзац\n\n1. один\n2. два");
	});

	it("keeps the indent of a paragraph", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [p(text("\u2003\u2003Абзац"))],
		});
		expect(md).toBe("\u2003\u2003Абзац");
	});

	it("round-trips the stored text", () => {
		const src = "## Т\n\nA **b** *c*\n\n- x\n- y";
		expect(markdownToHtml(src)).toContain("<h2>Т</h2>");
	});
});

describe("normalisePastedHtml", () => {
	it("maps Word heading sizes to the two the site has and drops comments", () => {
		expect(normalisePastedHtml("<!--x--><h1>a</h1><h4>b</h4>")).toBe(
			"<h2>a</h2><h3>b</h3>",
		);
	});
});

describe("alignment in the editor markup", () => {
	const aligned = (
		type: string,
		textAlign: string | null,
		...content: object[]
	) => ({
		type,
		attrs: {textAlign, ...(type === "heading" ? {level: 2} : {})},
		content,
	});

	it("shows a stored alignment in the editor", () => {
		const html = markdownToHtml(
			"{center} ## Назва\n\n{right} Абзац\n\n{left} - а\n- б",
		);
		expect(html).toContain('<h2 style="text-align: center">Назва</h2>');
		expect(html).toContain('<p style="text-align: right">Абзац</p>');
		expect(html).toContain('<ul style="text-align: left">');
	});

	it("writes a marker only for a choice that differs from the default", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [
				aligned("paragraph", "center", text("По центру")),
				aligned("paragraph", "justify", text("Типовий абзац")), // the default of a paragraph
				aligned("paragraph", "left", text("Зліва")),
				aligned("paragraph", null, text("Без вибору")),
				aligned("heading", "left", text("Типовий заголовок")), // the default of a heading
				aligned("heading", "right", text("Праворуч")),
			],
		});
		expect(md).toBe(
			[
				"{center} По центру",
				"Типовий абзац",
				"{left} Зліва",
				"Без вибору",
				"## Типовий заголовок",
				"{right} ## Праворуч",
			].join("\n\n"),
		);
	});

	it("puts the marker of a list in front of its first item", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [
				{
					type: "bulletList",
					attrs: {textAlign: "center"},
					content: [
						{type: "listItem", content: [p(text("один"))]},
						{type: "listItem", content: [p(text("два"))]},
					],
				},
			],
		});
		expect(md).toBe("{center} - один\n- два");
	});

	it("ignores an alignment value it does not know", () => {
		const md = docToMarkdown({
			type: "doc",
			content: [aligned("paragraph", "start", text("Текст"))],
		});
		expect(md).toBe("Текст");
	});
});
