/**
 * The demo seed of an older version used to give three news a stock photo when they had none.
 * A picture is only ever the one a journalist chose, so the migration must not add any.
 */
import {beforeEach, describe, expect, it} from "vitest";
import {
	getViews,
	listCustomArticles,
	saveCustomArticle,
	seedDemoArticles,
} from "./mockStore";

const article = (id: number) => ({
	id,
	title: "Новина без фото",
	category: "Місто",
	excerpt: "Коротко про подію у місті.",
	content: "Текст новини",
	publishedAt: "2026-12-01T10:00:00+02:00",
	authorUsername: "j@bugle.test",
});

describe("demo seed migration", () => {
	beforeEach(() => {
		localStorage.clear();
	});

	it("leaves an article without a picture without one", () => {
		// the state the first version left behind: seeded once, never migrated
		localStorage.setItem("bp_seed_articles_v1", "1");
		saveCustomArticle(article(1000));
		saveCustomArticle(article(1001));

		seedDemoArticles(["j@bugle.test"]);

		for (const a of listCustomArticles()) expect(a.image).toBeUndefined();
	});

	it("still removes the invented view numbers of the first version", () => {
		localStorage.setItem("bp_seed_articles_v1", "1");
		saveCustomArticle(article(1000));
		localStorage.setItem("bp_views", JSON.stringify({"1000": 57, "5": 3}));

		seedDemoArticles(["j@bugle.test"]);

		expect(getViews(1000)).toBe(0);
		expect(getViews(5)).toBe(3);
	});

	it("keeps a picture the journalist chose", () => {
		localStorage.setItem("bp_seed_articles_v1", "1");
		saveCustomArticle({...article(1000), image: "https://x.test/own.jpg"});

		seedDemoArticles(["j@bugle.test"]);

		expect(listCustomArticles()[0]?.image).toBe("https://x.test/own.jpg");
	});
});
