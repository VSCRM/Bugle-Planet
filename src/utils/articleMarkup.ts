/**
 * The article text is plain text with a tiny, safe markup (no HTML is ever interpreted):
 *   an empty line   separates blocks (paragraphs)
 *   ## Heading      a section heading (### for a smaller one)
 *   - item          a bulleted list (one item per line), 1. item  a numbered list
 *   **bold**  *italic*   inline emphasis
 *   {center} {right} {justify} {left}   at the very start of a block: its text alignment (as in Word)
 * A single line break inside a paragraph is kept as a line break.
 */
export type Align = "left" | "center" | "right" | "justify";

export const ALIGNMENTS: readonly Align[] = [
	"left",
	"center",
	"right",
	"justify",
];

/** What a block looks like when it has no marker: headings and lists to the left, paragraphs justified. */
export const DEFAULT_ALIGN = {
	h2: "left",
	h3: "left",
	ul: "left",
	ol: "left",
	p: "justify",
} as const satisfies Record<string, Align>;

export type Block = (
	{kind: "h2" | "h3" | "p"; text: string} | {kind: "ul" | "ol"; items: string[]}
) & {
	/** Set only when the journalist chose an alignment other than the default of the block. */
	align?: Align;
};

const ALIGN_MARK = /^\{(left|center|right|justify)\}[ \t]*/;

const H2 = /^##\s+(.+)$/;
const H3 = /^###\s+(.+)$/;
const BULLET = /^[-*]\s+(.+)$/;
const NUMBER = /^\d+[.)]\s+(.+)$/;

function itemsOf(lines: string[], pattern: RegExp): string[] | null {
	const items: string[] = [];
	for (const line of lines) {
		const match = pattern.exec(line);
		if (!match?.[1]) return null;
		items.push(match[1]);
	}
	return items;
}

function parseLines(lines: string[], blocks: Block[]): void {
	const first = lines[0];
	if (first === undefined) return;

	const h3 = H3.exec(first);
	const h2 = h3 ? null : H2.exec(first);
	const heading = h3?.[1] ?? h2?.[1];
	if (heading) {
		blocks.push({kind: h3 ? "h3" : "h2", text: heading});
		parseLines(lines.slice(1), blocks); // text right under a heading is a new block
		return;
	}

	const bullets = itemsOf(lines, BULLET);
	if (bullets) {
		blocks.push({kind: "ul", items: bullets});
		return;
	}
	const numbers = itemsOf(lines, NUMBER);
	if (numbers) {
		blocks.push({kind: "ol", items: numbers});
		return;
	}
	blocks.push({kind: "p", text: lines.join("\n")});
}

export function parseBlocks(content: string | undefined): Block[] {
	const blocks: Block[] = [];
	for (const chunk of (content ?? "").split(/\n[ \t]*\n/)) {
		const lines = chunk
			.split("\n")
			// Only ordinary spaces are trimmed: the em-space indent a journalist makes with Tab is kept
			.map((line) => line.replace(/^[ \t\r]+|[ \t\r]+$/g, ""))
			.filter((line) => line.length > 0);

		// The alignment marker belongs to the first line of the chunk, i.e. to the first block made from it
		let align: Align | undefined;
		const first = lines[0];
		const mark = first === undefined ? null : ALIGN_MARK.exec(first);
		if (mark && first !== undefined) {
			align = mark[1] as Align;
			const rest = first.slice(mark[0].length);
			if (rest) lines[0] = rest;
			else lines.shift();
		}

		const start = blocks.length;
		parseLines(lines, blocks);
		const made = blocks[start];
		if (align && made) made.align = align;
	}
	return blocks;
}

/** Splits one line of text into plain, bold, italic and bold-italic pieces (`***x***`, `**x**`, `*x*`). */
export const INLINE_PATTERN =
	/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*)/g;

export type InlinePiece = {
	text: string;
	bold: boolean;
	italic: boolean;
};

export function parseInline(text: string): InlinePiece[] {
	return text
		.split(INLINE_PATTERN)
		.filter((part) => part.length > 0)
		.map((part): InlinePiece => {
			if (part.length > 6 && part.startsWith("***") && part.endsWith("***"))
				return {text: part.slice(3, -3), bold: true, italic: true};
			if (part.length > 4 && part.startsWith("**") && part.endsWith("**"))
				return {text: part.slice(2, -2), bold: true, italic: false};
			if (part.length > 2 && part.startsWith("*") && part.endsWith("*"))
				return {text: part.slice(1, -1), bold: false, italic: true};
			return {text: part, bold: false, italic: false};
		});
}
