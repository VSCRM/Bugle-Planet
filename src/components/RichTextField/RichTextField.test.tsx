/**
 * The real editor (TipTap runs in jsdom): the toolbar, and what it reports to the form.
 */
import {describe, it, expect, vi} from "vitest";
import {render, screen, fireEvent, act} from "@testing-library/react";
import {RichTextField} from "./RichTextField";
import {TRANSLATIONS} from "../../i18n/translations";

const labels = TRANSLATIONS.uk.editor.richText;

const renderField = (value: string, onChange = vi.fn()) => {
	render(
		<>
			<span id="lbl">Текст</span>
			<RichTextField
				id="content"
				labelledBy="lbl"
				value={value}
				onChange={onChange}
				maxLength={20_000}
				labels={labels}
			/>
		</>,
	);
	return onChange;
};

const button = (name: string): HTMLElement =>
	screen.getByRole("button", {name});

describe("RichTextField — alignment buttons", () => {
	it("offers the four alignments of Word, in one labelled group", () => {
		renderField("Текст");
		const group = screen.getByRole("group", {name: labels.align});
		expect(group.querySelectorAll("button")).toHaveLength(4);
		for (const name of [
			labels.alignLeft,
			labels.alignCenter,
			labels.alignRight,
			labels.alignJustify,
		]) {
			expect(button(name)).toBeInTheDocument();
		}
	});

	it("marks the alignment at the cursor: a paragraph starts justified", async () => {
		renderField("Текст");
		await screen.findByRole("textbox");
		expect(button(labels.alignJustify)).toHaveAttribute("aria-pressed", "true");
		expect(button(labels.alignCenter)).toHaveAttribute("aria-pressed", "false");
	});

	it("shows a stored alignment as pressed", async () => {
		renderField("{center} Текст");
		await screen.findByRole("textbox");
		expect(button(labels.alignCenter)).toHaveAttribute("aria-pressed", "true");
	});

	it("centres the text and reports it in the stored form", async () => {
		const onChange = renderField("Текст");
		await screen.findByRole("textbox");
		await act(async () => {
			fireEvent.click(button(labels.alignCenter));
		});
		expect(onChange).toHaveBeenLastCalledWith("{center} Текст");
		expect(button(labels.alignCenter)).toHaveAttribute("aria-pressed", "true");
	});

	it("shows the alignment in the editing surface as the article will have it", async () => {
		renderField("{right} Текст");
		const surface = await screen.findByRole("textbox");
		expect(surface.querySelector("p")).toHaveStyle({textAlign: "right"});
	});

	it("tells about the alignment in the formatting guide", () => {
		renderField("Текст");
		expect(
			screen.getByText(/Ctrl\+Shift\+L \/ E \/ R \/ J/),
		).toBeInTheDocument();
	});
});
