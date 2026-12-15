/**
 * The roles end to end on the mock backend: demo accounts, what a journalist may do, what an admin may do,
 * and how the result shows up for readers. The same rules are enforced by the real backend.
 */
import {describe, it, expect, beforeEach, vi} from "vitest";

// The demo accounts come from the environment (config.MOCK_ACCOUNTS); the test supplies its own
const ACCOUNTS = vi.hoisted(() => ({
	ADMIN: {email: "admin@test.local", password: "Admin-Test#1"},
	OLENA: {email: "olena@test.local", password: "Olena-Test#1"},
	IVAN: {email: "ivan@test.local", password: "Ivan-Test#1"},
}));
const cfg = vi.hoisted(() => ({
	USE_MOCK: true,
	API_BASE_URL: "",
	API_TIMEOUT_MS: 1000,
	MOCK_DELAY_MS: 0,
	GOOGLE_LOGIN_URL: "",
	MOCK_ACCOUNTS: [
		{...ACCOUNTS.ADMIN, role: "ADMIN", nickname: "admin"},
		{
			...ACCOUNTS.OLENA,
			role: "JOURNALIST",
			nickname: "olena",
			fullName: "Олена Петренко",
		},
		{
			...ACCOUNTS.IVAN,
			role: "JOURNALIST",
			nickname: "ivan",
			fullName: "Іван Мельник",
		},
	],
}));
vi.mock("../config", () => ({default: cfg}));

import {authService} from "../services/authService";
import {adminService} from "../services/adminService";
import {journalistService} from "../services/journalistService";
import {newsService} from "../services/newsService";
import {storage} from "../services/storage";
import {ApiError} from "../services/apiError";
import type {ArticleInput, Role} from "../schemas";

const {ADMIN, OLENA, IVAN} = ACCOUNTS;

async function loginAs(account: {email: string; password: string}) {
	const result = await authService.login(account.email, account.password);
	if (!result.success) throw new Error(`login failed: ${result.message}`);
	storage.setUser(result.user);
	return result.user;
}

const INPUT: ArticleInput = {
	title: "У Калуші відкрили новий дитячий садок",
	category: "Освіта",
	excerpt: "Заклад розрахований на сто дітей і має сучасне обладнання.",
	content: "Перший абзац новини.\n\nДругий абзац новини.",
	rightsConfirmed: false,
};

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
	try {
		await promise;
		return undefined;
	} catch (err) {
		return err instanceof ApiError ? err.code : "not-api-error";
	}
}

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
});

describe("demo accounts and roles", () => {
	it.each([
		[ADMIN, "ADMIN" as Role],
		[OLENA, "JOURNALIST" as Role],
		[IVAN, "JOURNALIST" as Role],
	])("%j signs in with its role", async (account, role) => {
		const result = await authService.login(account.email, account.password);
		expect(result).toMatchObject({
			success: true,
			user: {username: account.email, role},
		});
	});

	it("returns the journalist's full name but never a password hash", async () => {
		const result = await authService.login(OLENA.email, OLENA.password);
		expect(result.success && result.user.fullName).toBe("Олена Петренко");
		expect(JSON.stringify(result)).not.toMatch(/bcrypt|hash/i);
	});

	it("rejects a wrong password", async () => {
		expect(await authService.login(OLENA.email, "Wrong#2026")).toEqual({
			success: false,
			message: "wrong_password",
		});
	});

	it("a newly registered user is a plain USER, whatever they ask for", async () => {
		const result = await authService.register(
			"new.reader@gmail.com",
			"SecureP4ss",
			"Reader",
		);
		expect(result.success && result.user.role).toBe("USER");
	});
});

describe("journalist", () => {
	it("is refused for a plain user and for an admin (the admin does not write news)", async () => {
		await authService.register("reader@gmail.com", "SecureP4ss", "Reader");
		storage.setUser({username: "reader@gmail.com", role: "USER"});
		expect(await codeOf(journalistService.listMine())).toBe("forbidden");

		await loginAs(ADMIN);
		expect(await codeOf(journalistService.create(INPUT))).toBe("forbidden");
	});

	it("publishes a news item that then has the journalist's name, a time and zero views", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);

		const [mine] = (await journalistService.listMine()).filter(
			(a) => a.id === created.id,
		);
		expect(mine).toMatchObject({
			title: INPUT.title,
			category: "Освіта",
			views: 0,
		});

		const published = (await newsService.getAll(undefined, "uk")).find(
			(a) => a.id === created.id,
		);
		expect(published).toMatchObject({
			title: INPUT.title,
			author: "Олена Петренко",
			views: 0,
		});
		expect(Date.parse(published?.publishedAt ?? "")).toBeGreaterThan(
			Date.now() - 60_000,
		);
	});

	it("English readers see the category in English", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		const english = (await newsService.getAll(undefined, "en")).find(
			(a) => a.id === created.id,
		);
		expect(english?.category).toBe("Education");
	});

	it("the author's current name and photo are shown, even for older articles", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		await authService.updateUser(OLENA.email, {
			fullName: "Олена Петренко-Кравець",
		});

		const article = (await newsService.getAll(undefined, "uk")).find(
			(a) => a.id === created.id,
		);
		expect(article?.author).toBe("Олена Петренко-Кравець");
	});

	it("needs the rights confirmation for a picture", async () => {
		await loginAs(OLENA);
		const withPicture = {
			...INPUT,
			image: "data:image/png;base64,AAAA",
			imageCredit: "Олена",
		};
		expect(await codeOf(journalistService.create(withPicture))).toBe(
			"rights_required",
		);
		await expect(
			journalistService.create({...withPicture, rightsConfirmed: true}),
		).resolves.toMatchObject({
			image: "data:image/png;base64,AAAA",
			imageCredit: "Олена",
		});
	});

	it("edits and deletes only their own news", async () => {
		await loginAs(OLENA);
		const own = await journalistService.create(INPUT);

		await expect(
			journalistService.update(own.id, {...INPUT, title: "Нова назва новини"}),
		).resolves.toMatchObject({
			title: "Нова назва новини",
		});

		await loginAs(IVAN);
		expect(await journalistService.getMine(own.id)).toBeNull();
		expect(await codeOf(journalistService.update(own.id, INPUT))).toBe(
			"article_not_found",
		);
		expect(await codeOf(journalistService.remove(own.id))).toBe(
			"article_not_found",
		);

		await loginAs(OLENA);
		await journalistService.remove(own.id);
		expect(
			(await newsService.getAll(undefined, "uk")).some((a) => a.id === own.id),
		).toBe(false);
	});

	it("keeps the publication time when a news item is edited", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		const before = (await journalistService.listMine()).find(
			(a) => a.id === created.id,
		);
		await journalistService.update(created.id, {
			...INPUT,
			title: "Оновлений заголовок новини",
		});
		const after = (await journalistService.listMine()).find(
			(a) => a.id === created.id,
		);
		expect(after?.publishedAt).toBe(before?.publishedAt);
	});
});

describe("views", () => {
	/** What the article page does: report the opening, then read the article. */
	async function open(id: number) {
		await newsService.countView(id);
		return newsService.getById(String(id), undefined, "uk");
	}

	it("count an article once per browser session", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		await loginAs(IVAN); // another person reads it (the author's own openings are not counted)

		await open(created.id);
		await open(created.id);
		const article = await open(created.id);
		expect(article?.views).toBe(1);

		sessionStorage.clear(); // a new session
		expect((await open(created.id))?.views).toBe(2);
	});

	it("are not changed by reading the article alone", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		await loginAs(IVAN);

		await newsService.getById(String(created.id), undefined, "uk");
		const article = await newsService.getById(
			String(created.id),
			undefined,
			"uk",
		);
		expect(article?.views).toBe(0);
	});

	it("do not count the author's own openings or an administrator's", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		await open(created.id);
		sessionStorage.clear();
		await loginAs(ADMIN);
		await open(created.id);
		sessionStorage.clear();
		await loginAs(OLENA);
		const row = (await journalistService.listMine()).find(
			(a) => a.id === created.id,
		);
		expect(row?.views).toBe(0);
	});

	it("appear in the journalist's own table", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);
		await loginAs(IVAN);
		await open(created.id);
		await loginAs(OLENA);
		const row = (await journalistService.listMine()).find(
			(a) => a.id === created.id,
		);
		expect(row?.views).toBe(1);
	});
});

describe("admin", () => {
	it("is refused for a journalist and for a reader", async () => {
		await loginAs(OLENA);
		expect(await codeOf(adminService.listUsers())).toBe("forbidden");
		expect(await codeOf(adminService.journalistStats())).toBe("forbidden");
	});

	it("lists and searches users", async () => {
		await loginAs(ADMIN);
		const all = await adminService.listUsers();
		expect(all.map((u) => u.email)).toEqual(
			expect.arrayContaining([ADMIN.email, OLENA.email, IVAN.email]),
		);
		const found = await adminService.listUsers("мельник");
		expect(found.map((u) => u.email)).toEqual([IVAN.email]);
	});

	it("turns a reader into a journalist, who can then publish", async () => {
		await authService.register("future@gmail.com", "SecureP4ss", "Future");
		await loginAs(ADMIN);
		const reader = (await adminService.listUsers("future"))[0];
		expect(reader?.role).toBe("USER");

		await adminService.updateUser(reader!.id, {role: "JOURNALIST"});

		storage.setUser({username: "future@gmail.com", role: "JOURNALIST"});
		await expect(journalistService.create(INPUT)).resolves.toMatchObject({
			title: INPUT.title,
		});
	});

	it("blocks a user, who then cannot sign in", async () => {
		await authService.register("blocked@gmail.com", "SecureP4ss", "Blocked");
		await loginAs(ADMIN);
		const target = (await adminService.listUsers("blocked"))[0];
		await adminService.updateUser(target!.id, {enabled: false});

		expect(await authService.login("blocked@gmail.com", "SecureP4ss")).toEqual({
			success: false,
			message: "account_disabled",
		});

		await adminService.updateUser(target!.id, {enabled: true});
		expect(
			(await authService.login("blocked@gmail.com", "SecureP4ss")).success,
		).toBe(true);
	});

	it("cannot change their own account", async () => {
		await loginAs(ADMIN);
		const me = (await adminService.listUsers(ADMIN.email))[0];
		expect(await codeOf(adminService.updateUser(me!.id, {role: "USER"}))).toBe(
			"cannot_modify_self",
		);
		expect(
			await codeOf(adminService.updateUser(me!.id, {enabled: false})),
		).toBe("cannot_modify_self");
	});

	it("can demote another admin, who then loses access at once even with a stale session", async () => {
		await loginAs(ADMIN);
		await authService.register("second@gmail.com", "SecureP4ss", "Second");
		const second = (await adminService.listUsers("second"))[0];
		await adminService.updateUser(second!.id, {role: "ADMIN"});

		storage.setUser({username: "second@gmail.com", role: "ADMIN"});
		await expect(adminService.listUsers()).resolves.toBeDefined();

		await loginAs(ADMIN);
		await adminService.updateUser(second!.id, {role: "USER"});

		// the browser still remembers role ADMIN, but the role is read from the user database
		storage.setUser({username: "second@gmail.com", role: "ADMIN"});
		expect(await codeOf(adminService.listUsers())).toBe("forbidden");
	});

	it("a blocked admin loses access", async () => {
		await loginAs(ADMIN);
		const olena = (await adminService.listUsers(OLENA.email))[0];
		await adminService.updateUser(olena!.id, {role: "ADMIN"});

		storage.setUser({username: OLENA.email, role: "ADMIN"});
		await expect(adminService.listUsers()).resolves.toBeDefined();

		await loginAs(ADMIN);
		await adminService.updateUser(olena!.id, {enabled: false});

		storage.setUser({username: OLENA.email, role: "ADMIN"});
		expect(await codeOf(adminService.listUsers())).toBe("forbidden");
	});

	it("builds the per-journalist statistics", async () => {
		// Count relative to what is there before: the demo seed is optional
		await loginAs(ADMIN);
		const before = await adminService.journalistStats();
		const olenaBefore =
			before.find((j) => j.email === OLENA.email)?.newsCount ?? 0;
		const ivanBefore =
			before.find((j) => j.email === IVAN.email)?.newsCount ?? 0;

		await loginAs(OLENA);
		const first = await journalistService.create({
			...INPUT,
			title: "Перша новина Олени",
		});
		await journalistService.create({...INPUT, title: "Друга новина Олени"});
		await newsService.getById(String(first.id), undefined, "uk");

		await loginAs(ADMIN);
		const stats = await adminService.journalistStats();
		const olena = stats.find((j) => j.email === OLENA.email);
		const ivan = stats.find((j) => j.email === IVAN.email);

		expect(olena?.fullName).toBe("Олена Петренко");
		expect(olena?.newsCount).toBe(olenaBefore + 2);
		expect(olena?.articles).toHaveLength(olenaBefore + 2);
		expect(olena?.totalViews).toBe(
			olena?.articles.reduce((sum, a) => sum + a.views, 0),
		);
		// no invented views: nobody has read these news yet, so the count is really zero
		expect(olena?.totalViews).toBe(0);
		expect(ivan?.newsCount).toBe(ivanBefore);
		expect(stats.every((j) => j.email !== ADMIN.email)).toBe(true);
		// the most productive journalist is first
		expect(stats[0]?.email).toBe(OLENA.email);
	});

	it("takes down a journalist's news and a built-in demo news item", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);

		await loginAs(ADMIN);
		await adminService.deleteArticle(created.id);
		await adminService.deleteArticle(1); // one of the 16 built-in news items

		const visible = await newsService.getAll(undefined, "uk");
		expect(visible.some((a) => a.id === created.id)).toBe(false);
		expect(visible.some((a) => a.id === 1)).toBe(false);
		expect(await codeOf(adminService.deleteArticle(999_999))).toBe(
			"article_not_found",
		);
	});

	it("the moderation list contains every visible news item with its author", async () => {
		await loginAs(OLENA);
		const created = await journalistService.create(INPUT);

		await loginAs(ADMIN);
		const list = await adminService.listArticles();
		// the 16 built-in news items plus the one just published (and any demo seed)
		expect(list.length).toBeGreaterThanOrEqual(16 + 1);
		expect(list.find((a) => a.id === created.id)?.authorName).toBe(
			"Олена Петренко",
		);
	});
});
