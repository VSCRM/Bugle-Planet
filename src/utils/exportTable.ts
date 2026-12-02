/**
 * Table export for the admin: CSV and Excel (.xlsx).
 *
 * CSV details that matter
 * ───────────────────────
 * • `;` is the separator and a UTF-8 BOM is written first: that is what a Ukrainian-locale Excel needs
 *   to split the columns and to show Cyrillic correctly on double-click.
 * • CSV/formula injection: a cell that starts with `=`, `+`, `-`, `@`, tab or CR would be EXECUTED as a
 *   formula by Excel. Headlines are typed by journalists, so every such cell gets a leading `'`.
 *   (An `.xlsx` cell holding text is never evaluated, so the Excel export needs no such guard.)
 */

export type Cell = string | number | null | undefined;

const FORMULA_START = /^[=+\-@\t\r]/;

/** Makes a text cell safe to open in a spreadsheet program. */
export function neutralizeFormula(value: string): string {
	return FORMULA_START.test(value) ? `'${value}` : value;
}

function csvCell(value: Cell): string {
	if (value === null || value === undefined) return "";
	const text =
		typeof value === "number" ? String(value) : neutralizeFormula(value);
	return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Rows (the first one is the header) → CSV text, without the BOM. */
export function toCsv(rows: Cell[][]): string {
	return rows.map((row) => row.map(csvCell).join(";")).join("\r\n");
}

/** Starts a browser download of a Blob. */
export function downloadBlob(blob: Blob, fileName: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	link.remove();
	// Give the browser a moment to start the download before the address is released.
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(rows: Cell[][], fileName: string): void {
	const blob = new Blob(["\uFEFF", toCsv(rows)], {
		type: "text/csv;charset=utf-8",
	});
	downloadBlob(blob, fileName);
}

export interface SheetSpec {
	name: string;
	rows: Cell[][];
	/** Column widths in characters. */
	widths?: number[];
}

/** Sheets → the data structure of `write-excel-file`: bold header row, text/number cells. */
export function toSheetData(
	rows: Cell[][],
): {value: string | number; fontWeight?: "bold"}[][] {
	return rows.map((row, rowIndex) =>
		row.map((cell) => {
			const value = cell ?? "";
			return rowIndex === 0
				? {value: String(value), fontWeight: "bold" as const}
				: {value};
		}),
	);
}

/**
 * Builds the `.xlsx` and downloads it. The library (it uses a Web Worker) is loaded on demand,
 * so it is not part of the main bundle: only an admin who clicks "Excel" downloads it.
 */
export async function downloadXlsx(
	sheets: SheetSpec[],
	fileName: string,
): Promise<void> {
	const {default: writeExcelFile} = await import("write-excel-file/browser");
	const blob = await writeExcelFile(
		sheets.map((sheet) => ({
			sheet: sheet.name,
			data: toSheetData(sheet.rows),
			columns: sheet.widths?.map((width) => ({width})),
		})),
	).toBlob();
	downloadBlob(blob, fileName);
}
