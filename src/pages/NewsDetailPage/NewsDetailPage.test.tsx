import {describe, it, expect, vi, beforeEach} from "vitest";
import {render, screen} from "@testing-library/react";
import {NewsDetailPage} from "./NewsDetailPage";
import {TestWrapper, MOCK_ARTICLE} from "../../tests/testHelpers";
import type {Article} from "../../schemas";

const state = vi.hoisted(() => ({article: null as Article | null}));

vi.mock("../../hooks/useNewsDetail", () => ({
	useNewsDetail: () => ({
		article: state.article,
		loading: false,
		error: null,
		isSaved: false,
		handleSave: vi.fn(),
	}),
}));

const renderPage = () =>
	render(
		<TestWrapper>
			<NewsDetailPage />
		</TestWrapper>,
	);

describe("NewsDetailPage", () => {
	beforeEach(() => {
		state.article = {...MOCK_ARTICLE, content: "Full body text"};
	});

	it("shows image, full text and no source block for an own article", () => {
		renderPage();
		expect(
			screen.getByRole("img", {name: MOCK_ARTICLE.title}),
		).toBeInTheDocument();
		expect(screen.getByText("Full body text")).toBeInTheDocument();
		expect(screen.queryByText(/джерело/i)).not.toBeInTheDocument();
	});

	describe("imported article (title + summary + link, no image, no full text)", () => {
		beforeEach(() => {
			const {image: _image, ...withoutImage} = MOCK_ARTICLE;
			void _image;
			state.article = {
				...withoutImage,
				sourceName: "uainfo.org",
				sourceUrl: "https://uainfo.org/blognews/1795944368-test.html",
			};
		});

		it("does not render a broken image element", () => {
			renderPage();
			expect(screen.queryByRole("img")).not.toBeInTheDocument();
		});

		it("shows the summary, no empty body paragraph, and the source link", () => {
			const {container} = renderPage();
			expect(screen.getByText(MOCK_ARTICLE.excerpt)).toBeInTheDocument();
			expect(container.querySelectorAll("p:empty")).toHaveLength(0);
			expect(
				screen.getByRole("link", {name: /читати повністю на сайті джерела/i}),
			).toHaveAttribute(
				"href",
				"https://uainfo.org/blognews/1795944368-test.html",
			);
			expect(screen.getByText("uainfo.org")).toBeInTheDocument();
		});
	});
	describe("author, photo credit, views and paragraphs", () => {
		beforeEach(() => {
			state.article = {
				...MOCK_ARTICLE,
				author: "Олена Петренко",
				authorAvatar: "https://x.test/o.jpg",
				imageCredit: "Олег Петренко",
				views: 214,
				content: "Перший абзац.\n\nДругий абзац.\n\n\nТретій абзац.",
			};
		});

		it("shows the author with the photo and the name", () => {
			const {container} = renderPage();
			expect(screen.getByText("Олена Петренко")).toBeInTheDocument();
			expect(
				container.querySelector('img[src="https://x.test/o.jpg"]'),
			).not.toBeNull();
		});

		it("shows initials when the author has no photo", () => {
			state.article = {...state.article!, authorAvatar: undefined};
			renderPage();
			expect(screen.getByText("ОП")).toBeInTheDocument();
		});

		it("credits the photo in the corner of the picture", () => {
			renderPage();
			expect(screen.getByText("Фото: Олег Петренко")).toBeInTheDocument();
		});

		it("does not show a credit line when there is none", () => {
			state.article = {...state.article!, imageCredit: undefined};
			renderPage();
			expect(screen.queryByText(/Фото:/)).not.toBeInTheDocument();
		});

		it("shows how many times the article was read", () => {
			renderPage();
			expect(screen.getByText(/214 переглядів/)).toBeInTheDocument();
		});

		it("omits the counter when the backend sent none", () => {
			state.article = {...state.article!, views: undefined};
			renderPage();
			expect(screen.queryByText(/переглядів/)).not.toBeInTheDocument();
		});

		it("splits the text into paragraphs at empty lines", () => {
			renderPage();
			expect(screen.getByText("Перший абзац.")).toBeInTheDocument();
			expect(screen.getByText("Другий абзац.")).toBeInTheDocument();
			expect(screen.getByText("Третій абзац.")).toBeInTheDocument();
		});

		it("shows the text as plain text: markup typed by a journalist is not interpreted", () => {
			state.article = {
				...state.article!,
				content: "<img src=x onerror=alert(1)>",
			};
			const {container} = renderPage();
			expect(container.querySelector("img[onerror]")).toBeNull();
			expect(
				screen.getByText("<img src=x onerror=alert(1)>"),
			).toBeInTheDocument();
		});
	});
});
