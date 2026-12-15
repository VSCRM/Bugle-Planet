import {describe, it, expect} from "vitest";
import {filterByCategory, pickTopStories} from "./homeHelpers";
import type {Article} from "../../schemas";

const makeArticle = (id: number, category: string): Article => ({
	id,
	title: `Article ${id}`,
	category,
	excerpt: "Excerpt",
	date: "2026-01-01",
});

const articles: Article[] = [
	makeArticle(1, "Місто"),
	makeArticle(2, "Спорт"),
	makeArticle(3, "Місто"),
	makeArticle(4, "Культура"),
];

describe("filterByCategory", () => {
	it('returns all articles when category is "Всі"', () => {
		expect(filterByCategory(articles, "Всі")).toHaveLength(4);
	});

	it("filters correctly by a specific category", () => {
		const result = filterByCategory(articles, "Місто");
		expect(result).toHaveLength(2);
		result.forEach((a) => expect(a.category).toBe("Місто"));
	});

	it("returns an empty array when no articles match", () => {
		expect(filterByCategory(articles, "Екологія")).toHaveLength(0);
	});

	it("handles an empty input array", () => {
		expect(filterByCategory([], "Місто")).toHaveLength(0);
	});

	it("does not mutate the original array", () => {
		const copy = [...articles];
		filterByCategory(articles, "Спорт");
		expect(articles).toEqual(copy);
	});
});

describe("pickTopStories", () => {
	const dated = (id: number, date: string, extra: Partial<Article> = {}) => ({
		...makeArticle(id, "Місто"),
		date,
		...extra,
	});

	it("returns the newest articles first", () => {
		const list = [
			dated(1, "2026-01-01"),
			dated(2, "2026-03-01"),
			dated(3, "2026-02-01"),
		];
		expect(pickTopStories(list).map((a) => a.id)).toEqual([2, 3, 1]);
	});

	it("uses publishedAt to order articles of the same day", () => {
		const list = [
			dated(1, "2026-03-01", {publishedAt: "2026-03-01T08:00:00+02:00"}),
			dated(2, "2026-03-01", {publishedAt: "2026-03-01T17:30:00+02:00"}),
		];
		expect(pickTopStories(list).map((a) => a.id)).toEqual([2, 1]);
	});

	it("keeps only the 7 newest by default", () => {
		const list = Array.from({length: 10}, (_, i) =>
			dated(i + 1, `2026-01-${String(i + 1).padStart(2, "0")}`),
		);
		const top = pickTopStories(list);
		expect(top).toHaveLength(7);
		expect(top[0]?.id).toBe(10);
	});

	it("does not mutate the input array", () => {
		const list = [dated(1, "2026-01-01"), dated(2, "2026-02-01")];
		pickTopStories(list);
		expect(list.map((a) => a.id)).toEqual([1, 2]);
	});
});
