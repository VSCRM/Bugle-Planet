/**
 * Text alignment of the article editor, as in Word: left, centre, right, justified.
 *
 * It is written here (and not taken from a ready-made package) so the editor needs no new dependency and so the
 * rules match the article page exactly:
 *  - a paragraph is justified, a heading and a list are left-aligned when nothing was chosen;
 *  - nothing is stored for the default, only a deliberate choice is (see utils/articleMarkup.ts);
 *  - a list is aligned as a whole (all its items together), because the stored text has one marker per block.
 */
import {Extension} from "@tiptap/react";
import type {Editor} from "@tiptap/react";
import type {Node as ProseNode} from "@tiptap/pm/model";
import {ALIGNMENTS, DEFAULT_ALIGN, type Align} from "../../utils/articleMarkup";

/** The blocks that can be aligned. */
const ALIGNABLE = ["paragraph", "heading", "bulletList", "orderedList"];

const isAlign = (value: unknown): value is Align =>
	typeof value === "string" &&
	(ALIGNMENTS as readonly string[]).includes(value);

/** How a block looks when no alignment was chosen for it. */
export function defaultAlignOf(node: ProseNode): Align {
	return node.type.name === "paragraph" ? DEFAULT_ALIGN.p : DEFAULT_ALIGN.h2;
}

/** The alignment of the block that holds the cursor (a paragraph inside a list takes the one of its list). */
export function alignAtCursor(editor: Editor): Align {
	const {$from} = editor.state.selection;
	for (let depth = $from.depth; depth >= 1; depth--) {
		const node = $from.node(depth);
		if (!ALIGNABLE.includes(node.type.name)) continue;
		if (
			node.type.name === "paragraph" &&
			$from.node(depth - 1).type.name === "listItem"
		) {
			continue;
		}
		const own: unknown = node.attrs["textAlign"];
		return isAlign(own) ? own : defaultAlignOf(node);
	}
	return DEFAULT_ALIGN.p;
}

/** Aligns every block that the selection touches. Returns false when nothing could be aligned. */
export function setTextAlign(editor: Editor, align: Align): boolean {
	return editor
		.chain()
		.focus()
		.command(({tr, state}) => {
			const {from, to} = state.selection;
			state.doc.nodesBetween(from, to, (node, pos, parent) => {
				if (!ALIGNABLE.includes(node.type.name)) return true;
				// The paragraphs of a list are not aligned one by one: the list is (it is visited before them)
				if (parent?.type.name === "listItem") return false;
				const next = align === defaultAlignOf(node) ? null : align;
				const current: unknown = node.attrs["textAlign"];
				if ((isAlign(current) ? current : null) !== next) {
					tr.setNodeMarkup(pos, undefined, {
						...node.attrs,
						textAlign: next,
					});
				}
				return false; // nothing alignable lies inside these blocks
			});
			return true;
		})
		.run();
}

export const TextAlign = Extension.create({
	name: "textAlign",

	addGlobalAttributes() {
		return [
			{
				types: ALIGNABLE,
				attributes: {
					textAlign: {
						default: null,
						// Text pasted from Word or Google Docs brings its alignment with it
						parseHTML: (element: HTMLElement): Align | null => {
							const value = element.style.textAlign;
							return isAlign(value) ? value : null;
						},
						renderHTML: (attributes: Record<string, unknown>) => {
							const value = attributes["textAlign"];
							return isAlign(value) ? {style: `text-align: ${value}`} : {};
						},
					},
				},
			},
		];
	},

	addKeyboardShortcuts() {
		return {
			"Mod-Shift-l": ({editor}) => setTextAlign(editor, "left"),
			"Mod-Shift-e": ({editor}) => setTextAlign(editor, "center"),
			"Mod-Shift-r": ({editor}) => setTextAlign(editor, "right"),
			"Mod-Shift-j": ({editor}) => setTextAlign(editor, "justify"),
		};
	},
});
