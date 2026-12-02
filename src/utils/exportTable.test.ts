import {describe, it, expect, vi, beforeEach} from "vitest";
import {
	downloadCsv,
	downloadXlsx,
	neutralizeFormula,
	toCsv,
	toSheetData,
} from "./exportTable";

const writeExcelFile = vi.hoisted(() => vi.fn());
vi.mock("write-excel-file/browser", () => ({default: writeExcelFile}));

describe("neutralizeFormula (CSV injection guard)", () => {
	it.each(["=1+1", "+SUM(A1)", "-2+3", "@cmd", "\tx", "\rx"])(
		"prefixes %j so that Excel does not run it as a formula",
		(value) => {
			expect(neutralizeFormula(value)).toBe(`'${value}`);
		},
	);

	it("leaves normal text alone", () => {
		expect(neutralizeFormula("Калуш відкрив сквер")).toBe(
			"Калуш відкрив сквер",
		);
		expect(neutralizeFormula("3 - 1")).toBe("3 - 1");
	});
});

describe("toCsv", () => {
	it("joins cells with ';' and rows with CRLF", () => {
		expect(
			toCsv([
				["a", "b"],
				[1, 2],
			]),
		).toBe("a;b\r\n1;2");
	});

	it("quotes cells with separators, quotes and line breaks", () => {
		expect(toCsv([["a;b", 'say "hi"', "line1\nline2"]])).toBe(
			'"a;b";"say ""hi""";"line1\nline2"',
		);
	});

	it("turns empty values into empty cells", () => {
		expect(toCsv([["a", null, undefined, "d"]])).toBe("a;;;d");
	});

	it("neutralizes a headline that begins with = (a journalist could type it)", () => {
		expect(toCsv([['=HYPERLINK("http://evil.example")']])).toBe(
			`"'=HYPERLINK(""http://evil.example"")"`,
		);
	});

	it("does not change numbers, including negative ones", () => {
		expect(toCsv([[-5, 0, 12]])).toBe("-5;0;12");
	});
});

describe("downloadCsv", () => {
	beforeEach(() => {
		URL.createObjectURL = vi.fn(() => "blob:test");
		URL.revokeObjectURL = vi.fn();
	});

	it("saves a UTF-8 file with a BOM, so that Excel shows Cyrillic correctly", async () => {
		const click = vi
			.spyOn(HTMLAnchorElement.prototype, "click")
			.mockImplementation(() => undefined);
		downloadCsv([["Заголовок"], ["Привіт"]], "x.csv");

		const blob = vi.mocked(URL.createObjectURL).mock.calls[0]?.[0] as Blob;
		expect(blob.type).toBe("text/csv;charset=utf-8");
		const bytes = new Uint8Array(await blob.arrayBuffer());
		expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
		expect(new TextDecoder().decode(bytes.slice(3))).toBe(
			"Заголовок\r\nПривіт",
		);
		expect(click).toHaveBeenCalledTimes(1);
		click.mockRestore();
	});
});

describe("toSheetData", () => {
	it("makes the first row bold and keeps numbers as numbers", () => {
		const data = toSheetData([
			["Name", "Views"],
			["Olena", 12],
			["x", null],
		]);
		expect(data[0]).toEqual([
			{value: "Name", fontWeight: "bold"},
			{value: "Views", fontWeight: "bold"},
		]);
		expect(data[1]).toEqual([{value: "Olena"}, {value: 12}]);
		expect(data[2]).toEqual([{value: "x"}, {value: ""}]);
	});
});

describe("downloadXlsx", () => {
	beforeEach(() => {
		URL.createObjectURL = vi.fn(() => "blob:test");
		URL.revokeObjectURL = vi.fn();
		writeExcelFile.mockReset();
		writeExcelFile.mockReturnValue({toBlob: async () => new Blob(["xlsx"])});
	});

	it("builds one sheet per spec with widths and downloads the result", async () => {
		const click = vi
			.spyOn(HTMLAnchorElement.prototype, "click")
			.mockImplementation(() => undefined);
		await downloadXlsx(
			[
				{name: "Journalists", rows: [["a"], ["b"]], widths: [20]},
				{name: "News", rows: [["c"]]},
			],
			"x.xlsx",
		);

		const sheets = writeExcelFile.mock.calls[0]?.[0] as {
			sheet: string;
			columns?: unknown;
		}[];
		expect(sheets.map((s) => s.sheet)).toEqual(["Journalists", "News"]);
		expect(sheets[0]?.columns).toEqual([{width: 20}]);
		expect(sheets[1]?.columns).toBeUndefined();
		expect(click).toHaveBeenCalledTimes(1);
		click.mockRestore();
	});

	it("passes a failure of the library to the caller", async () => {
		writeExcelFile.mockReturnValue({
			toBlob: async () => {
				throw new Error("worker failed");
			},
		});
		await expect(
			downloadXlsx([{name: "A", rows: [["a"]]}], "x.xlsx"),
		).rejects.toThrow("worker failed");
	});
});
