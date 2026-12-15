/**
 * The text field of the article editor: a small word processor.
 *
 *  - toolbar buttons (bold, italic, two heading sizes, lists, text alignment, undo/redo) that show what is active at the cursor
 *  - markdown shortcuts while typing: `**word**` and `*word*` format the word at once, `## ` starts a heading,
 *    `- ` a list, `1. ` a numbered list
 *  - formatted text pasted from Word or Google Docs keeps headings, bold, italic and lists
 *  - the value that goes in and out is the plain stored text (see richTextMarkup.ts), never HTML
 */
import {useEffect, useRef} from "react";
import {
	EditorContent,
	Extension,
	useEditor,
	useEditorState,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type {Editor} from "@tiptap/react";
import {
	AlignCenter,
	AlignJustify,
	AlignLeft,
	AlignRight,
	Bold,
	Heading2,
	Heading3,
	Italic,
	List,
	ListOrdered,
	Redo2,
	Undo2,
} from "lucide-react";
import {
	docToMarkdown,
	markdownToHtml,
	normalisePastedHtml,
} from "./richTextMarkup";
import {TextAlign, alignAtCursor, setTextAlign} from "./textAlign";
import type {Align} from "../../utils/articleMarkup";
import styles from "./RichTextField.module.css";

export interface RichTextLabels {
	toolbar: string;
	bold: string;
	italic: string;
	heading: string;
	subheading: string;
	bullets: string;
	numbers: string;
	/** Name of the group of the four alignment buttons. */
	align: string;
	alignLeft: string;
	alignCenter: string;
	alignRight: string;
	alignJustify: string;
	undo: string;
	redo: string;
	guideTitle: string;
	guide: readonly string[];
}

interface Props {
	id: string;
	/** Id of the element that names the field (the visible label). */
	labelledBy: string;
	/** The stored text. */
	value: string;
	onChange: (markdown: string) => void;
	maxLength: number;
	invalid?: boolean;
	describedBy?: string;
	labels: RichTextLabels;
}

/** The indent of a paragraph: two em-spaces. Em-spaces are not collapsed by HTML, so it shows on the article page. */
const INDENT = "\u2003\u2003";

/** Tab indents the paragraph (as in Word) and Shift+Tab takes the indent away; inside a list it does nothing. */
const Indent = Extension.create({
	name: "indent",
	addKeyboardShortcuts() {
		return {
			Tab: ({editor}) => {
				if (editor.isActive("bulletList") || editor.isActive("orderedList")) {
					return true;
				}
				return editor.commands.insertContent(INDENT);
			},
			"Shift-Tab": ({editor}) => {
				const {$from} = editor.state.selection;
				const start = $from.start();
				const lead = $from.parent.textBetween(
					0,
					Math.min(2, $from.parent.content.size),
					"\n",
					"\n",
				);
				if (lead === INDENT) {
					return editor.commands.deleteRange({from: start, to: start + 2});
				}
				return true;
			},
		};
	},
});

// Text that looks like markup: pasting it as plain text is turned into real formatting
const LOOKS_LIKE_MARKUP = /^(#{2,3}\s|[-*]\s|\d+[.)]\s)|\*\S[^*]*\*/m;

const ALIGN_BUTTONS: ReadonlyArray<{
	align: Align;
	Icon: typeof AlignLeft;
	label: "alignLeft" | "alignCenter" | "alignRight" | "alignJustify";
}> = [
	{align: "left", Icon: AlignLeft, label: "alignLeft"},
	{align: "center", Icon: AlignCenter, label: "alignCenter"},
	{align: "right", Icon: AlignRight, label: "alignRight"},
	{align: "justify", Icon: AlignJustify, label: "alignJustify"},
];

interface ToolButtonProps {
	label: string;
	pressed?: boolean;
	disabled?: boolean;
	onClick: () => void;
	children: React.ReactNode;
}

function ToolButton({
	label,
	pressed,
	disabled,
	onClick,
	children,
}: ToolButtonProps): React.ReactElement {
	return (
		<button
			type="button"
			className={styles.tool}
			title={label}
			aria-label={label}
			aria-pressed={pressed}
			disabled={disabled}
			// Keeps the cursor and the selection in the text when a button is pressed
			onMouseDown={(e) => e.preventDefault()}
			onClick={onClick}>
			{children}
		</button>
	);
}

function Toolbar({
	editor,
	labels,
}: {
	editor: Editor;
	labels: RichTextLabels;
}): React.ReactElement {
	const state = useEditorState({
		editor,
		selector: ({editor: e}) => ({
			bold: e.isActive("bold"),
			italic: e.isActive("italic"),
			h2: e.isActive("heading", {level: 2}),
			h3: e.isActive("heading", {level: 3}),
			bullets: e.isActive("bulletList"),
			numbers: e.isActive("orderedList"),
			align: alignAtCursor(e),
			canUndo: e.can().undo(),
			canRedo: e.can().redo(),
		}),
	});
	// A new chain on every click: it must see the selection as it is NOW, not as it was at the last render
	const run = (): ReturnType<Editor["chain"]> => editor.chain().focus();
	return (
		<div className={styles.toolbar} role="toolbar" aria-label={labels.toolbar}>
			<div className={styles.group}>
				<ToolButton
					label={labels.bold}
					pressed={state.bold}
					onClick={() => run().toggleBold().run()}>
					<Bold size={16} aria-hidden="true" />
				</ToolButton>
				<ToolButton
					label={labels.italic}
					pressed={state.italic}
					onClick={() => run().toggleItalic().run()}>
					<Italic size={16} aria-hidden="true" />
				</ToolButton>
			</div>
			<div className={styles.group}>
				<ToolButton
					label={labels.heading}
					pressed={state.h2}
					onClick={() => run().toggleHeading({level: 2}).run()}>
					<Heading2 size={18} aria-hidden="true" />
				</ToolButton>
				<ToolButton
					label={labels.subheading}
					pressed={state.h3}
					onClick={() => run().toggleHeading({level: 3}).run()}>
					<Heading3 size={18} aria-hidden="true" />
				</ToolButton>
			</div>
			<div className={styles.group}>
				<ToolButton
					label={labels.bullets}
					pressed={state.bullets}
					onClick={() => run().toggleBulletList().run()}>
					<List size={18} aria-hidden="true" />
				</ToolButton>
				<ToolButton
					label={labels.numbers}
					pressed={state.numbers}
					onClick={() => run().toggleOrderedList().run()}>
					<ListOrdered size={18} aria-hidden="true" />
				</ToolButton>
			</div>
			<div className={styles.group} role="group" aria-label={labels.align}>
				{ALIGN_BUTTONS.map(({align, Icon, label}) => (
					<ToolButton
						key={align}
						label={labels[label]}
						pressed={state.align === align}
						onClick={() => setTextAlign(editor, align)}>
						<Icon size={16} aria-hidden="true" />
					</ToolButton>
				))}
			</div>
			<div className={styles.group}>
				<ToolButton
					label={labels.undo}
					disabled={!state.canUndo}
					onClick={() => run().undo().run()}>
					<Undo2 size={16} aria-hidden="true" />
				</ToolButton>
				<ToolButton
					label={labels.redo}
					disabled={!state.canRedo}
					onClick={() => run().redo().run()}>
					<Redo2 size={16} aria-hidden="true" />
				</ToolButton>
			</div>
		</div>
	);
}

export function RichTextField({
	id,
	labelledBy,
	value,
	onChange,
	maxLength,
	invalid = false,
	describedBy,
	labels,
}: Props): React.ReactElement {
	// The last text this field reported: a value that equals it came from here and must not reset the editor
	const lastReported = useRef(value);
	const editorRef = useRef<Editor | null>(null);

	const editor = useEditor({
		extensions: [
			Indent,
			TextAlign,
			StarterKit.configure({
				heading: {levels: [2, 3]},
				// Only what the article page can show
				blockquote: false,
				code: false,
				codeBlock: false,
				horizontalRule: false,
				strike: false,
				link: false,
				underline: false,
			}),
		],
		content: markdownToHtml(value),
		editorProps: {
			attributes: {
				id,
				role: "textbox",
				"aria-multiline": "true",
				"aria-labelledby": labelledBy,
				class: styles.surface ?? "",
			},
			transformPastedHTML: normalisePastedHtml,
			handlePaste: (_view, event) => {
				const data = event.clipboardData;
				if (!data || data.getData("text/html").trim()) return false;
				const text = data.getData("text/plain");
				if (!LOOKS_LIKE_MARKUP.test(text)) return false;
				event.preventDefault();
				editorRef.current?.commands.insertContent(markdownToHtml(text));
				return true;
			},
		},
		onUpdate: ({editor: e}) => {
			const markdown = docToMarkdown(e.getJSON());
			if (markdown.length > maxLength) {
				e.commands.undo(); // the limit is a hard one: the last change does not fit
				return;
			}
			lastReported.current = markdown;
			onChange(markdown);
		},
	});

	useEffect(() => {
		editorRef.current = editor;
	}, [editor]);

	// A text that arrives from outside (an article that was just loaded) replaces what is in the editor
	useEffect(() => {
		if (!editor || value === lastReported.current) return;
		lastReported.current = value;
		editor.commands.setContent(markdownToHtml(value), {emitUpdate: false});
	}, [editor, value]);

	// The editing surface is created by the library, so its state attributes are set here
	useEffect(() => {
		const dom = editor?.view.dom;
		if (!dom) return;
		dom.setAttribute("aria-invalid", String(invalid));
		if (describedBy) dom.setAttribute("aria-describedby", describedBy);
		else dom.removeAttribute("aria-describedby");
	}, [editor, invalid, describedBy]);

	return (
		<>
			<div
				className={`${styles.wrap}${invalid ? ` ${styles.wrapInvalid}` : ""}`}>
				{editor && <Toolbar editor={editor} labels={labels} />}
				<EditorContent editor={editor} />
			</div>
			<details className={styles.guide} open>
				<summary>{labels.guideTitle}</summary>
				<ul>
					{labels.guide.map((line) => (
						<li key={line}>{line}</li>
					))}
				</ul>
			</details>
		</>
	);
}
