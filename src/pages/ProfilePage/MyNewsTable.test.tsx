import {describe, it, expect, vi, beforeEach} from "vitest";
import {
	render,
	screen,
	waitFor,
	fireEvent,
	within,
} from "@testing-library/react";
import {MyNewsTable} from "./MyNewsTable";
import {TestWrapper} from "../../tests/testHelpers";
import type {MyArticle} from "../../schemas";

const service = vi.hoisted(() => ({listMine: vi.fn(), remove: vi.fn()}));
vi.mock("../../services/journalistService", () => ({
	journalistService: service,
}));

const ROWS: MyArticle[] = [
	{
		id: 1000,
		title: "Сквер відкрили",
		category: "Місто",
		publishedAt: "2026-11-30T10:00:00.000Z",
		views: 10,
	},
	{
		id: 1001,
		title: "Перемога футболістів",
		category: "Спорт",
		publishedAt: "2026-11-29T10:00:00.000Z",
		views: 7,
	},
];

const renderTable = () =>
	render(
		<TestWrapper>
			<MyNewsTable />
		</TestWrapper>,
	);

describe("MyNewsTable", () => {
	beforeEach(() => {
		service.listMine.mockReset().mockResolvedValue(ROWS);
		service.remove.mockReset().mockResolvedValue(undefined);
		vi.restoreAllMocks();
	});

	it("shows a numbered row with a link to the news item for each of the journalist's news", async () => {
		renderTable();
		const link = await screen.findByRole("link", {name: "Сквер відкрили"});
		expect(link).toHaveAttribute("href", "/news/1000");

		const rows = screen.getAllByRole("row");
		// header + 2 rows + footer
		expect(rows).toHaveLength(4);
		expect(within(rows[1]!).getByText("1")).toBeInTheDocument();
		expect(within(rows[2]!).getByText("2")).toBeInTheDocument();
		expect(within(rows[1]!).getByText("10")).toBeInTheDocument();
	});

	it("shows the totals: how many news and how many views in all", async () => {
		renderTable();
		expect(await screen.findByText("Опубліковано: 2")).toBeInTheDocument();
		expect(screen.getByText("Усього переглядів: 17")).toBeInTheDocument();
	});

	it("has a button that opens the editor for a new item", async () => {
		renderTable();
		await screen.findByRole("link", {name: "Сквер відкрили"});
		expect(
			screen.getByRole("link", {name: /написати новину/i}),
		).toHaveAttribute("href", "/journalist/new");
	});

	it("links every row to its editor", async () => {
		renderTable();
		const edit = await screen.findByRole("link", {
			name: "Редагувати: Сквер відкрили",
		});
		expect(edit).toHaveAttribute("href", "/journalist/edit/1000");
	});

	it("explains that nothing is published yet", async () => {
		service.listMine.mockResolvedValue([]);
		renderTable();
		expect(
			await screen.findByText("Ви ще не опублікували жодної новини."),
		).toBeInTheDocument();
		expect(screen.queryByRole("table")).not.toBeInTheDocument();
	});

	it("shows an error when the list cannot be loaded", async () => {
		service.listMine.mockRejectedValue(new Error("offline"));
		renderTable();
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Не вдалося завантажити ваші новини.",
		);
	});

	it("deletes a news item after the journalist confirms", async () => {
		vi.spyOn(window, "confirm").mockReturnValue(true);
		renderTable();
		fireEvent.click(
			await screen.findByRole("button", {name: "Видалити: Сквер відкрили"}),
		);

		await waitFor(() => expect(service.remove).toHaveBeenCalledWith(1000));
		await waitFor(() =>
			expect(
				screen.queryByRole("link", {name: "Сквер відкрили"}),
			).not.toBeInTheDocument(),
		);
		expect(screen.getByText("Опубліковано: 1")).toBeInTheDocument();
		expect(screen.getByRole("status")).toHaveTextContent("Новину видалено.");
	});

	it("asks with the headline and deletes nothing when the journalist cancels", async () => {
		const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
		renderTable();
		fireEvent.click(
			await screen.findByRole("button", {name: "Видалити: Сквер відкрили"}),
		);

		expect(confirm).toHaveBeenCalledWith(
			expect.stringContaining("Сквер відкрили"),
		);
		expect(service.remove).not.toHaveBeenCalled();
		expect(
			screen.getByRole("link", {name: "Сквер відкрили"}),
		).toBeInTheDocument();
	});

	it("keeps the row and shows the reason when the server refuses to delete", async () => {
		vi.spyOn(window, "confirm").mockReturnValue(true);
		service.remove.mockRejectedValue(
			Object.assign(new Error("x"), {name: "ApiError"}),
		);
		renderTable();
		fireEvent.click(
			await screen.findByRole("button", {name: "Видалити: Сквер відкрили"}),
		);

		await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
		expect(
			screen.getByRole("link", {name: "Сквер відкрили"}),
		).toBeInTheDocument();
	});
});

/** Every table has one <col> per column, so its widths do not depend on the words of a language. */
function expectFixedColumns(table: HTMLElement): void {
	const headerCells = table.querySelectorAll("thead tr:first-child th").length;
	expect(headerCells).toBeGreaterThan(0);
	expect(table.querySelectorAll("colgroup > col")).toHaveLength(headerCells);
}

describe("MyNewsTable — fixed columns", () => {
	it("gives every column a width of its own", async () => {
		service.listMine.mockResolvedValue(ROWS);
		renderTable();
		expectFixedColumns(await screen.findByRole("table"));
	});
});
