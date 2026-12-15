/**
 * The alignment extension is tested on a real editor (TipTap runs in jsdom without a browser):
 * what the buttons do, what the cursor reports, and what is stored.
 */
import {afterEach, describe, expect, it} from "vitest";
import {Editor} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {TextAlign, alignAtCursor, setTextAlign} from "./textAlign";
import {docToMarkdown, markdownToHtml} from "./richTextMarkup";

let editor: Editor | undefined;

function create(markdown: string): Editor {
	editor = new Editor({
		extensions: [TextAlign, StarterKit.configure({heading: {levels: [2, 3]}})],
		content: markdownToHtml(markdown),
	});
	return editor;
}

const stored = (e: Editor): string => docToMarkdown(e.getJSON());

/** Puts the cursor inside the first block of the given type. */
function cursorIn(e: Editor, typeName: string): void {
	let target = -1;
	e.state.doc.descendants((node, pos) => {
		if (target === -1 && node.type.name === typeName) target = pos + 1;
		return target === -1;
	});
	expect(target).toBeGreaterThan(-1);
	e.commands.setTextSelection(target);
}

afterEach(() => {
	editor?.destroy();
	editor = undefined;
});

describe("text alignment of the editor", () => {
	it("a paragraph is justified and a heading is left-aligned until something is chosen", () => {
		const e = create("Абзац\n\n## Заголовок");
		cursorIn(e, "paragraph");
		expect(alignAtCursor(e)).toBe("justify");
		cursorIn(e, "heading");
		expect(alignAtCursor(e)).toBe("left");
	});

	it("centres the paragraph with the cursor and nothing else", () => {
		const e = create("Перший\n\nДругий");
		e.commands.setTextSelection(2);
		setTextAlign(e, "center");
		expect(stored(e)).toBe("{center} Перший\n\nДругий");
		expect(alignAtCursor(e)).toBe("center");
	});

	it("aligns every block of the selection", () => {
		const e = create("Перший\n\nДругий\n\nТретій");
		e.commands.selectAll();
		setTextAlign(e, "right");
		expect(stored(e)).toBe(
			"{right} Перший\n\n{right} Другий\n\n{right} Третій",
		);
	});

	it("stores nothing when the default is chosen again", () => {
		const e = create("{center} Текст");
		e.commands.setTextSelection(2);
		setTextAlign(e, "justify");
		expect(stored(e)).toBe("Текст");
	});

	it("lets a paragraph be left-aligned on purpose, which differs from its justified default", () => {
		const e = create("Текст");
		e.commands.setTextSelection(2);
		setTextAlign(e, "left");
		expect(stored(e)).toBe("{left} Текст");
		expect(alignAtCursor(e)).toBe("left");
	});

	it("aligns a heading", () => {
		const e = create("## Заголовок");
		e.commands.setTextSelection(2);
		setTextAlign(e, "center");
		expect(stored(e)).toBe("{center} ## Заголовок");
	});

	it("aligns a list as a whole, from any of its items", () => {
		const e = create("- а\n- б\n- в");
		// the cursor is in the last item
		e.commands.setTextSelection(e.state.doc.content.size - 3);
		setTextAlign(e, "center");
		expect(stored(e)).toBe("{center} - а\n- б\n- в");
		expect(alignAtCursor(e)).toBe("center");
	});

	it("keeps bold, italic and the indent while aligning", () => {
		const e = create("\u2003\u2003**Жирний** і *курсив*");
		e.commands.setTextSelection(4);
		setTextAlign(e, "right");
		expect(stored(e)).toBe("{right} \u2003\u2003**Жирний** і *курсив*");
	});

	it("survives a trip through the editor: stored text in, the same text out", () => {
		const text =
			"{center} ## Назва\n\n{right} Справа\n\n{left} Зліва\n\nЗвичайний\n\n{center} 1. раз\n2. два";
		const e = create(text);
		expect(stored(e)).toBe(text);
	});

	it("takes the alignment of text pasted from Word or Google Docs", () => {
		const e = create("");
		e.commands.setContent('<p style="text-align: center">Вставлено</p>');
		expect(stored(e)).toBe("{center} Вставлено");
	});
});
