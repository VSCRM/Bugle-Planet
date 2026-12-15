/**
 * Conversion between what the editor shows and what is stored.
 * The stored form is plain text with a tiny markup (see utils/articleMarkup.ts), so the server never keeps HTML
 * and nothing a journalist pastes can run as a script on the article page.
 */
import type {JSONContent} from "@tiptap/react";
import {
	DEFAULT_ALIGN,
	parseBlocks,
	parseInline,
	type Align,
} from "../../utils/articleMarkup";

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function inlineToHtml(text: string): string {
	return parseInline(text)
		.map((piece) => {
			let html = escapeHtml(piece.text).replace(/\n/g, "<br>");
			if (piece.italic) html = `<em>${html}</em>`;
			if (piece.bold) html = `<strong>${html}</strong>`;
			return html;
		})
		.join("");
}

/** The inline style that carries a block's own alignment into the editor (nothing for the default one). */
const alignStyle = (align: Align | undefined): string =>
	align ? ` style="text-align: ${align}"` : "";

/** The stored text as HTML for the editor (everything is escaped first). */
export function markdownToHtml(markdown: string): string {
	return parseBlocks(markdown)
		.map((block) => {
			const style = alignStyle(block.align);
			switch (block.kind) {
				case "h2":
					return `<h2${style}>${inlineToHtml(block.text)}</h2>`;
				case "h3":
					return `<h3${style}>${inlineToHtml(block.text)}</h3>`;
				case "ul":
					return `<ul${style}>${block.items.map((i) => `<li><p>${inlineToHtml(i)}</p></li>`).join("")}</ul>`;
				case "ol":
					return `<ol${style}>${block.items.map((i) => `<li><p>${inlineToHtml(i)}</p></li>`).join("")}</ol>`;
				default:
					return `<p${style}>${inlineToHtml(block.text)}</p>`;
			}
		})
		.join("");
}

/** Formatted text from Word or Google Docs: map every heading size to the two the site has, drop Word's comments. */
export function normalisePastedHtml(html: string): string {
	return html
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/<(\/?)h1(?=[\s>])/gi, "<$1h2")
		.replace(/<(\/?)h[4-6](?=[\s>])/gi, "<$1h3");
}

function inlineOf(nodes: JSONContent[] | undefined): string {
	let out = "";
	for (const node of nodes ?? []) {
		if (node.type === "hardBreak") {
			out += "\n";
			continue;
		}
		if (node.type !== "text" || !node.text) continue;
		const types = new Set((node.marks ?? []).map((mark) => mark.type));
		const bold = types.has("bold");
		const italic = types.has("italic");
		const core = node.text.trim();
		if (!core || (!bold && !italic)) {
			out += node.text;
			continue;
		}
		// The markers must touch the words, so spaces around them stay outside
		const lead = node.text.slice(0, node.text.indexOf(core));
		const trail = node.text.slice(lead.length + core.length);
		const mark = bold && italic ? "***" : bold ? "**" : "*";
		out += `${lead}${mark}${core}${mark}${trail}`;
	}
	return out;
}

function itemText(item: JSONContent): string {
	const parts: string[] = [];
	for (const child of item.content ?? []) {
		if (child.type === "paragraph") parts.push(inlineOf(child.content));
		else parts.push(...(child.content ?? []).map(itemText)); // a nested list is flattened
	}
	return parts
		.join(" ")
		.replace(/\s*\n\s*/g, " ")
		.trim();
}

/** `{center} ` in front of a block whose alignment is not the default one; nothing otherwise. */
function alignMark(
	node: JSONContent,
	kind: keyof typeof DEFAULT_ALIGN,
): string {
	const align = node.attrs?.["textAlign"] as unknown;
	if (
		typeof align !== "string" ||
		!["left", "center", "right", "justify"].includes(align) ||
		align === DEFAULT_ALIGN[kind]
	) {
		return "";
	}
	return `{${align}} `;
}

function blockOf(node: JSONContent): string | null {
	switch (node.type) {
		case "heading": {
			const text = inlineOf(node.content)
				.replace(/\s*\n\s*/g, " ")
				.trim();
			if (!text) return null;
			const level = node.attrs?.["level"] === 2 ? "h2" : "h3";
			return `${alignMark(node, level)}${level === "h2" ? "##" : "###"} ${text}`;
		}
		case "bulletList":
		case "orderedList": {
			const ordered = node.type === "orderedList";
			const items = (node.content ?? []).map(itemText).filter(Boolean);
			if (items.length === 0) return null;
			const list = items
				.map((text, i) => (ordered ? `${i + 1}. ${text}` : `- ${text}`))
				.join("\n");
			return `${alignMark(node, ordered ? "ol" : "ul")}${list}`;
		}
		case "paragraph": {
			const text = trimPlain(inlineOf(node.content));
			return text.trim() ? `${alignMark(node, "p")}${text}` : null;
		}
		default:
			return null;
	}
}

/** Trims ordinary whitespace only, so the indent made with Tab survives. */
const trimPlain = (text: string): string =>
	text.replace(/^[ \t\n\r]+|[ \t\n\r]+$/g, "");

/** The editor document as the stored text: blocks are separated by an empty line. */
export function docToMarkdown(doc: JSONContent): string {
	return (doc.content ?? [])
		.map(blockOf)
		.filter((block): block is string => block !== null)
		.join("\n\n");
}
