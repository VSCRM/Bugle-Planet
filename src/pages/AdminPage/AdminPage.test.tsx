import {describe, it, expect, vi, beforeEach} from "vitest";
import {
	render,
	screen,
	waitFor,
	fireEvent,
	within,
} from "@testing-library/react";
import {AdminPage} from "./AdminPage";
import {TestWrapper} from "../../tests/testHelpers";
import {ApiError} from "../../services/apiError";
import type {AdminArticle, AdminUser, JournalistStat} from "../../schemas";

const admin = vi.hoisted(() => ({
	listUsers: vi.fn(),
	updateUser: vi.fn(),
	listArticles: vi.fn(),
	deleteArticle: vi.fn(),
	journalistStats: vi.fn(),
}));
vi.mock("../../services/adminService", () => ({adminService: admin}));

const exporter = vi.hoisted(() => ({
	downloadCsv: vi.fn(),
	downloadXlsx: vi.fn(),
}));
vi.mock("../../utils/exportTable", async (importOriginal) => ({
	...(await importOriginal<typeof import("../../utils/exportTable")>()),
	...exporter,
}));

const ME = "admin@bugle.test";
const USERS: AdminUser[] = [
	{id: 1, email: ME, nickname: "admin", role: "ADMIN", enabled: true},
	{
		id: 2,
		email: "olena@bugle.test",
		nickname: "olena",
		fullName: "Олена Петренко",
		role: "JOURNALIST",
		enabled: true,
	},
	{
		id: 3,
		email: "reader@gmail.com",
		nickname: "reader",
		role: "USER",
		enabled: false,
	},
];
const STATS: JournalistStat[] = [
	{
		id: 2,
		fullName: "Олена Петренко",
		email: "olena@bugle.test",
		newsCount: 2,
		totalViews: 12,
		lastPublishedAt: "2026-11-30T10:00:00.000Z",
		articles: [
			{
				id: 1000,
				title: "Сквер відкрили",
				category: "Місто",
				publishedAt: "2026-11-30T10:00:00.000Z",
				views: 10,
			},
			{
				id: 1001,
				title: "=SUM(A1)",
				category: "Спорт",
				publishedAt: "2026-11-29T10:00:00.000Z",
				views: 2,
			},
		],
	},
	{
		id: 4,
		fullName: "Іван Мельник",
		email: "ivan@bugle.test",
		newsCount: 0,
		totalViews: 0,
		articles: [],
	},
];
const ARTICLES: AdminArticle[] = [
	{
		id: 1000,
		title: "Сквер відкрили",
		category: "Місто",
		authorName: "Олена Петренко",
		publishedAt: "2026-11-30T10:00:00.000Z",
		date: "2026-11-30",
		views: 10,
	},
	{
		id: 3,
		title: "Старий матеріал",
		category: "Спорт",
		date: "2026-02-10",
		views: 0,
	},
];

const renderAdmin = (initialRoute?: string) =>
	render(
		<TestWrapper
			authValue={{user: {username: ME, role: "ADMIN"}}}
			{...(initialRoute ? {initialRoute} : {})}>
			<AdminPage />
		</TestWrapper>,
	);

beforeEach(() => {
	vi.restoreAllMocks();
	admin.listUsers.mockReset().mockResolvedValue(USERS);
	admin.updateUser
		.mockReset()
		.mockImplementation(async (id: number, patch: object) => ({
			...USERS.find((u) => u.id === id)!,
			...patch,
		}));
	admin.listArticles.mockReset().mockResolvedValue(ARTICLES);
	admin.deleteArticle.mockReset().mockResolvedValue(undefined);
	admin.journalistStats.mockReset().mockResolvedValue(STATS);
	exporter.downloadCsv.mockReset();
	exporter.downloadXlsx.mockReset().mockResolvedValue(undefined);
});

describe("AdminPage — tabs", () => {
	it("opens on the users tab and switches between the three tabs", async () => {
		renderAdmin();
		expect(screen.getByRole("tab", {name: "Користувачі"})).toHaveAttribute(
			"aria-selected",
			"true",
		);
		await screen.findByText("reader@gmail.com");

		fireEvent.click(screen.getByRole("tab", {name: "Журналісти"}));
		expect(
			await screen.findByText("Журналістів: 2 · Новин: 2 · Переглядів: 12"),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole("tab", {name: "Новини"}));
		expect(await screen.findByText("Старий матеріал")).toBeInTheDocument();
	});

	it("restores the tab and the expanded journalist from the address (so Back returns to the same place)", async () => {
		renderAdmin("/?tab=journalists&open=2");
		expect(screen.getByRole("tab", {name: "Журналісти"})).toHaveAttribute(
			"aria-selected",
			"true",
		);
		expect(
			await screen.findByRole("link", {name: "Сквер відкрили"}),
		).toBeInTheDocument();
	});

	it("has no button to create news: that is the journalists' job", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		expect(
			screen.queryByRole("link", {name: /написати новину|створити/i}),
		).not.toBeInTheDocument();
	});
});

describe("AdminPage — users", () => {
	it("lists every user with the role and the status", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		expect(screen.getByText("Олена Петренко")).toBeInTheDocument();
		expect(screen.getByText("Заблокований")).toBeInTheDocument();
		expect(screen.getByLabelText("Роль: olena@bugle.test")).toHaveValue(
			"JOURNALIST",
		);
	});

	it("changes a role", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		fireEvent.change(screen.getByLabelText("Роль: reader@gmail.com"), {
			target: {value: "JOURNALIST"},
		});

		await waitFor(() =>
			expect(admin.updateUser).toHaveBeenCalledWith(3, {role: "JOURNALIST"}),
		);
		await waitFor(() =>
			expect(screen.getByLabelText("Роль: reader@gmail.com")).toHaveValue(
				"JOURNALIST",
			),
		);
	});

	it("blocks and unblocks a user", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		const olenaRow = screen.getByText("olena@bugle.test").closest("tr")!;
		fireEvent.click(
			within(olenaRow).getByRole("button", {name: "Заблокувати"}),
		);
		await waitFor(() =>
			expect(admin.updateUser).toHaveBeenCalledWith(2, {enabled: false}),
		);

		const readerRow = screen.getByText("reader@gmail.com").closest("tr")!;
		fireEvent.click(
			within(readerRow).getByRole("button", {name: "Розблокувати"}),
		);
		await waitFor(() =>
			expect(admin.updateUser).toHaveBeenCalledWith(3, {enabled: true}),
		);
	});

	it("does not let an admin change or block their own account", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		const myRow = screen.getByText(ME).closest("tr")!;
		expect(within(myRow).getByLabelText(`Роль: ${ME}`)).toBeDisabled();
		expect(
			within(myRow).getByRole("button", {name: "Заблокувати"}),
		).toBeDisabled();
		expect(within(myRow).getByText(/ви/)).toBeInTheDocument();
	});

	it("shows the server's reason when a change is refused", async () => {
		admin.updateUser.mockRejectedValue(new ApiError("x", 400, "last_admin"));
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		fireEvent.change(screen.getByLabelText("Роль: reader@gmail.com"), {
			target: {value: "ADMIN"},
		});
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Останнього адміністратора не можна видалити чи заблокувати.",
		);
	});

	it("searches (after a short pause) with the typed text", async () => {
		renderAdmin();
		await screen.findByText("reader@gmail.com");
		fireEvent.change(screen.getByRole("searchbox"), {target: {value: "мел"}});
		await waitFor(() =>
			expect(admin.listUsers).toHaveBeenLastCalledWith("мел"),
		);
	});

	it("reports a loading error", async () => {
		admin.listUsers.mockRejectedValue(new Error("offline"));
		renderAdmin();
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Не вдалося завантажити дані.",
		);
	});
});

describe("AdminPage — journalist statistics", () => {
	const openStats = async () => {
		renderAdmin();
		fireEvent.click(screen.getByRole("tab", {name: "Журналісти"}));
		await screen.findByText("Журналістів: 2 · Новин: 2 · Переглядів: 12");
	};

	it("shows one row per journalist with the number of news, the views and the last publication", async () => {
		await openStats();
		const row = screen.getByText("olena@bugle.test").closest("tr")!;
		expect(within(row).getByText("2")).toBeInTheDocument();
		expect(within(row).getByText("12")).toBeInTheDocument();
		expect(within(row).getByText(/2026/)).toBeInTheDocument();
		expect(screen.getByText("Іван Мельник")).toBeInTheDocument();
	});

	it("opens a journalist's headlines with links, and closes them again", async () => {
		await openStats();
		expect(
			screen.queryByRole("link", {name: "Сквер відкрили"}),
		).not.toBeInTheDocument();

		fireEvent.click(
			screen.getByRole("button", {name: /Показати заголовки: Олена Петренко/}),
		);
		expect(screen.getByRole("link", {name: "Сквер відкрили"})).toHaveAttribute(
			"href",
			"/news/1000",
		);

		fireEvent.click(
			screen.getByRole("button", {name: /Сховати заголовки: Олена Петренко/}),
		);
		expect(
			screen.queryByRole("link", {name: "Сквер відкрили"}),
		).not.toBeInTheDocument();
	});

	it("says so when an opened journalist has no news yet", async () => {
		await openStats();
		fireEvent.click(
			screen.getByRole("button", {name: /Показати заголовки: Іван Мельник/}),
		);
		expect(screen.getByText("Новин ще немає.")).toBeInTheDocument();
	});

	it("downloads a CSV with one row per news item and the headers", async () => {
		await openStats();
		fireEvent.click(screen.getByRole("button", {name: "Завантажити CSV"}));

		expect(exporter.downloadCsv).toHaveBeenCalledTimes(1);
		const [rows, fileName] = exporter.downloadCsv.mock.calls[0] as [
			unknown[][],
			string,
		];
		expect(fileName).toMatch(/^journalists-\d{4}-\d{2}-\d{2}\.csv$/);
		expect(rows[0]).toEqual([
			"Журналіст",
			"Email",
			"№",
			"Заголовок",
			"Опубліковано",
			"Перегляди",
			"Посилання",
		]);
		expect(rows).toHaveLength(3); // header + the two news of Olena (Ivan has none)
		expect(rows[1]).toEqual(
			expect.arrayContaining([
				"Олена Петренко",
				"olena@bugle.test",
				1,
				"Сквер відкрили",
				10,
			]),
		);
		expect(String(rows[1]?.[6])).toMatch(/\/news\/1000$/);
	});

	it("downloads an Excel file with a summary sheet and a news sheet", async () => {
		await openStats();
		fireEvent.click(screen.getByRole("button", {name: "Завантажити Excel"}));

		await waitFor(() => expect(exporter.downloadXlsx).toHaveBeenCalledTimes(1));
		const [sheets, fileName] = exporter.downloadXlsx.mock.calls[0] as [
			{name: string; rows: unknown[][]}[],
			string,
		];
		expect(fileName).toMatch(/\.xlsx$/);
		expect(sheets.map((s) => s.name)).toEqual(["Журналісти", "Новини"]);
		expect(sheets[0]?.rows).toHaveLength(3); // header + 2 journalists
		expect(sheets[0]?.rows[1]).toEqual(
			expect.arrayContaining([1, "Олена Петренко", "olena@bugle.test", 2, 12]),
		);
		expect(sheets[1]?.rows).toHaveLength(3);
	});

	it("shows an error when the Excel file cannot be created", async () => {
		exporter.downloadXlsx.mockRejectedValue(new Error("worker"));
		await openStats();
		fireEvent.click(screen.getByRole("button", {name: "Завантажити Excel"}));
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Не вдалося створити файл.",
		);
	});

	it("invites to give someone the journalist role when there are none", async () => {
		admin.journalistStats.mockResolvedValue([]);
		renderAdmin();
		fireEvent.click(screen.getByRole("tab", {name: "Журналісти"}));
		expect(await screen.findByText(/Журналістів ще немає/)).toBeInTheDocument();
		expect(
			screen.queryByRole("button", {name: "Завантажити CSV"}),
		).not.toBeInTheDocument();
	});
});

describe("AdminPage — news moderation", () => {
	const openNews = async () => {
		renderAdmin();
		fireEvent.click(screen.getByRole("tab", {name: "Новини"}));
		await screen.findByText("Старий матеріал");
	};

	it("lists the news with the author and the views", async () => {
		await openNews();
		expect(screen.getByText("Олена Петренко")).toBeInTheDocument();
		expect(screen.getByRole("link", {name: "Сквер відкрили"})).toHaveAttribute(
			"href",
			"/news/1000",
		);
	});

	it("removes a news item after confirmation", async () => {
		vi.spyOn(window, "confirm").mockReturnValue(true);
		await openNews();
		fireEvent.click(
			screen.getByRole("button", {name: "Видалити: Старий матеріал"}),
		);

		await waitFor(() => expect(admin.deleteArticle).toHaveBeenCalledWith(3));
		await waitFor(() =>
			expect(screen.queryByText("Старий матеріал")).not.toBeInTheDocument(),
		);
		expect(screen.getByRole("status")).toHaveTextContent("Новину прибрано.");
	});

	it("removes nothing when the admin cancels", async () => {
		vi.spyOn(window, "confirm").mockReturnValue(false);
		await openNews();
		fireEvent.click(
			screen.getByRole("button", {name: "Видалити: Старий матеріал"}),
		);
		expect(admin.deleteArticle).not.toHaveBeenCalled();
		expect(screen.getByText("Старий матеріал")).toBeInTheDocument();
	});
});

/** Every table has one <col> per column, so its widths do not depend on the words of a language. */
function expectFixedColumns(table: HTMLElement): void {
	const headerCells = table.querySelectorAll("thead tr:first-child th").length;
	expect(headerCells).toBeGreaterThan(0);
	expect(table.querySelectorAll("colgroup > col")).toHaveLength(headerCells);
}

describe("AdminPage — fixed columns", () => {
	it("users table", async () => {
		renderAdmin();
		expectFixedColumns(await screen.findByRole("table"));
	});

	it("news table", async () => {
		renderAdmin();
		fireEvent.click(screen.getByRole("tab", {name: "Новини"}));
		await screen.findByText("Старий матеріал");
		expectFixedColumns(screen.getByRole("table"));
	});

	it("journalist table, and the table of headlines that opens inside it", async () => {
		renderAdmin();
		fireEvent.click(screen.getByRole("tab", {name: "Журналісти"}));
		await screen.findByText("Журналістів: 2 · Новин: 2 · Переглядів: 12");
		expectFixedColumns(screen.getAllByRole("table")[0] as HTMLElement);

		fireEvent.click(
			screen.getByRole("button", {name: /Показати заголовки: Олена Петренко/}),
		);
		const tables = screen.getAllByRole("table");
		expect(tables).toHaveLength(2);
		expectFixedColumns(tables[1] as HTMLElement);
	});
});
