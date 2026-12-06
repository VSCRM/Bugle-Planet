/**
 * The article text is plain text with a tiny, safe markup (no HTML is ever interpreted):
 *   an empty line   separates blocks (paragraphs)
 *   ## Heading      a section heading (### for a smaller one)
 *   - item          a bulleted list (one item per line), 1. item  a numbered list
 *   **bold**  *italic*   inline emphasis
 * A single line break inside a paragraph is kept as a line break.
 */
export type Block =
	| {kind: "h2" | "h3" | "p"; text: string}
	| {kind: "ul" | "ol"; items: string[]};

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
	for (const chunk of (content ?? "").split(/\n\s*\n/)) {
		const lines = chunk
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line.length > 0);
		parseLines(lines, blocks);
	}
	return blocks;
}
