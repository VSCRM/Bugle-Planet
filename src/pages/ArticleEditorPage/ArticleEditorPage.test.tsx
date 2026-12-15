import {describe, it, expect, vi, beforeEach} from "vitest";
import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Routes, Route} from "react-router";
import {ArticleEditorPage} from "./ArticleEditorPage";
import {TestWrapper} from "../../tests/testHelpers";
import {ApiError} from "../../services/apiError";
import type {ArticleInput, EditableArticle} from "../../schemas";

const journalist = vi.hoisted(() => ({
	getMine: vi.fn(),
	create: vi.fn(),
	update: vi.fn(),
}));
vi.mock("../../services/journalistService", () => ({
	journalistService: journalist,
}));

// The rich editor needs a real browser; here it is a textarea with the same contract
vi.mock("../../components/RichTextField/RichTextField", () => ({
	RichTextField: (props: {
		id: string;
		labelledBy: string;
		value: string;
		onChange: (value: string) => void;
	}) => (
		<textarea
			id={props.id}
			aria-labelledby={props.labelledBy}
			value={props.value}
			onChange={(e) => props.onChange(e.target.value)}
		/>
	),
}));

const images = vi.hoisted(() => ({upload: vi.fn()}));
vi.mock("../../services/imageService", () => ({imageService: images}));

const LONG_TEXT =
	"Це довгий текст новини, який точно містить більше ніж сто символів, щоб пройти перевірку мінімальної довжини. ".repeat(
		2,
	);
const EXCERPT = "Коротко про те, що сталося в місті сьогодні вранці.";

const renderEditor = (route = "/journalist/new") =>
	render(
		<TestWrapper
			authValue={{user: {username: "j@bugle.test", role: "JOURNALIST"}}}
			initialRoute={route}>
			<Routes>
				<Route path="/journalist/new" element={<ArticleEditorPage />} />
				<Route path="/journalist/edit/:id" element={<ArticleEditorPage />} />
				<Route path="/profile" element={<p>profile page</p>} />
			</Routes>
		</TestWrapper>,
	);

const type = (label: string, value: string): void => {
	fireEvent.change(screen.getByLabelText(label), {target: {value}});
};

function fillValid(): void {
	type("Заголовок", "У місті відкрили новий сквер");
	type("Категорія", "Місто");
	type("Короткий опис", EXCERPT);
	type("Текст", LONG_TEXT);
}

const submit = (): void => {
	fireEvent.click(
		screen.getByRole("button", {name: /опублікувати|зберегти зміни/i}),
	);
};

const pickPicture = async (
	name = "photo.png",
	type = "image/png",
): Promise<void> => {
	const file = new File(["x"], name, {type});
	fireEvent.change(screen.getByLabelText("Обрати зображення"), {
		target: {files: [file]},
	});
};

beforeEach(() => {
	journalist.getMine.mockReset();
	journalist.create.mockReset().mockResolvedValue({id: 1000});
	journalist.update.mockReset().mockResolvedValue({id: 1000});
	images.upload
		.mockReset()
		.mockResolvedValue({id: "img-1", url: "https://cdn.test/img-1.jpg"});
});

describe("ArticleEditorPage — new article", () => {
	it("shows the form for a new article", () => {
		renderEditor();
		expect(
			screen.getByRole("heading", {name: "Нова новина"}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", {name: "Опублікувати"}),
		).toBeInTheDocument();
	});

	it("offers the news categories but not 'All'", () => {
		renderEditor();
		const options = Array.from(
			screen.getByLabelText("Категорія").querySelectorAll("option"),
		).map((o) => o.textContent);
		expect(options).toContain("Місто");
		expect(options).toContain("Освіта");
		expect(options).not.toContain("Всі");
	});

	it("refuses an empty form and says what is missing", () => {
		renderEditor();
		submit();
		const messages = screen
			.getAllByRole("alert")
			.map((alert) => alert.textContent);
		expect(messages).toEqual(
			expect.arrayContaining([
				"Введіть заголовок",
				"Оберіть категорію",
				"Введіть короткий опис",
				"Введіть текст",
			]),
		);
		expect(journalist.create).not.toHaveBeenCalled();
	});

	it("refuses texts that are too short", () => {
		renderEditor();
		type("Заголовок", "Так");
		type("Категорія", "Спорт");
		type("Короткий опис", "Коротко");
		type("Текст", "Дуже короткий текст");
		submit();
		expect(screen.getByText(/Заголовок закороткий/)).toBeInTheDocument();
		expect(screen.getByText(/Опис закороткий/)).toBeInTheDocument();
		expect(screen.getByText(/Текст закороткий/)).toBeInTheDocument();
		expect(journalist.create).not.toHaveBeenCalled();
	});

	it("clears a field's error as soon as the journalist types in it", () => {
		renderEditor();
		submit();
		expect(screen.getByText("Введіть заголовок")).toBeInTheDocument();
		type("Заголовок", "Новий заголовок новини");
		expect(screen.queryByText("Введіть заголовок")).not.toBeInTheDocument();
	});

	it("publishes a valid article without a picture and goes to the profile", async () => {
		renderEditor();
		fillValid();
		submit();

		await waitFor(() => expect(journalist.create).toHaveBeenCalledTimes(1));
		const sent = journalist.create.mock.calls[0]?.[0] as ArticleInput;
		expect(sent).toMatchObject({
			title: "У місті відкрили новий сквер",
			category: "Місто",
			excerpt: EXCERPT,
			rightsConfirmed: false,
		});
		expect(sent.image).toBeUndefined();
		expect(sent.imageCredit).toBeUndefined();
		expect(await screen.findByText("profile page")).toBeInTheDocument();
	});

	it("strips markup from the headline before sending", async () => {
		renderEditor();
		fillValid();
		type("Заголовок", "Новина <b>важлива</b> для міста");
		submit();
		await waitFor(() => expect(journalist.create).toHaveBeenCalled());
		expect((journalist.create.mock.calls[0]?.[0] as ArticleInput).title).toBe(
			"Новина важлива для міста",
		);
	});

	it("keeps paragraph breaks of the text", async () => {
		renderEditor();
		fillValid();
		type("Текст", `${LONG_TEXT}\n\nДругий абзац.`);
		submit();
		await waitFor(() => expect(journalist.create).toHaveBeenCalled());
		expect(
			(journalist.create.mock.calls[0]?.[0] as ArticleInput).content,
		).toContain("\n\nДругий абзац.");
	});

	it("shows the server's reason and stays on the page when publishing fails", async () => {
		journalist.create.mockRejectedValue(new ApiError("x", 403, "forbidden"));
		renderEditor();
		fillValid();
		submit();
		expect(
			await screen.findByText("У вас немає прав на цю дію."),
		).toBeInTheDocument();
		expect(screen.queryByText("profile page")).not.toBeInTheDocument();
	});

	it("counts the characters of the summary", () => {
		renderEditor();
		type("Короткий опис", "12345");
		expect(screen.getByText(/5\/300/)).toBeInTheDocument();
	});
});

describe("ArticleEditorPage — picture", () => {
	it("uploads the chosen picture and shows it with the rights confirmation (no author field)", async () => {
		const {container} = renderEditor();
		await pickPicture();

		await waitFor(() =>
			expect(images.upload).toHaveBeenCalledWith(expect.any(File), "article"),
		);
		await waitFor(() =>
			expect(container.querySelector("img")).toHaveAttribute(
				"src",
				"https://cdn.test/img-1.jpg",
			),
		);
		expect(
			screen.queryByLabelText("Автор фото (або джерело)"),
		).not.toBeInTheDocument();
		expect(
			screen.getByLabelText(/підтверджую, що зображення моє/i),
		).not.toBeChecked();
	});

	it("shows no credit or rights field when there is no picture", () => {
		renderEditor();
		expect(
			screen.queryByLabelText("Автор фото (або джерело)"),
		).not.toBeInTheDocument();
		expect(screen.queryByLabelText(/підтверджую/i)).not.toBeInTheDocument();
	});

	it("will not publish a picture without the rights confirmation", async () => {
		renderEditor();
		fillValid();
		await pickPicture();
		await screen.findByLabelText(/підтверджую/i);

		submit();
		expect(
			screen.queryByText("Вкажіть, кому належить зображення"),
		).not.toBeInTheDocument();
		expect(
			screen.getByText("Підтвердіть право на публікацію зображення"),
		).toBeInTheDocument();
		expect(journalist.create).not.toHaveBeenCalled();
	});

	it("publishes with the picture once the confirmation is given, without asking for an author", async () => {
		renderEditor();
		fillValid();
		await pickPicture();
		await screen.findByLabelText(/підтверджую/i);
		fireEvent.click(screen.getByLabelText(/підтверджую/i));
		submit();

		await waitFor(() => expect(journalist.create).toHaveBeenCalledTimes(1));
		expect(journalist.create.mock.calls[0]?.[0]).toMatchObject({
			image: "https://cdn.test/img-1.jpg",
			imageId: "img-1",
			rightsConfirmed: true,
		});
	});

	it("refuses a file that is not a picture, without uploading it", async () => {
		renderEditor();
		await pickPicture("virus.svg", "image/svg+xml");
		expect(
			await screen.findByText("Дозволені лише зображення JPEG, PNG або WebP."),
		).toBeInTheDocument();
		expect(images.upload).not.toHaveBeenCalled();
	});

	it("shows the error when the upload fails", async () => {
		images.upload.mockRejectedValue(new ApiError("x", 400, "image_size"));
		renderEditor();
		await pickPicture();
		expect(
			await screen.findByText("Зображення завелике (максимум 8 МБ)."),
		).toBeInTheDocument();
	});

	it("removing the picture also removes the credit and the confirmation", async () => {
		const {container} = renderEditor();
		await pickPicture();
		await screen.findByLabelText(/підтверджую/i);

		fireEvent.click(screen.getByRole("button", {name: "Прибрати зображення"}));

		expect(container.querySelector("img")).toBeNull();
		expect(screen.queryByLabelText(/підтверджую/i)).not.toBeInTheDocument();
	});

	it("asks for a new confirmation when the picture is replaced", async () => {
		renderEditor();
		await pickPicture();
		await screen.findByLabelText(/підтверджую/i);
		fireEvent.click(screen.getByLabelText(/підтверджую/i));
		expect(screen.getByLabelText(/підтверджую/i)).toBeChecked();

		images.upload.mockResolvedValue({
			id: "img-2",
			url: "https://cdn.test/img-2.jpg",
		});
		fireEvent.change(screen.getByLabelText("Замінити зображення"), {
			target: {files: [new File(["y"], "other.png", {type: "image/png"})]},
		});

		await waitFor(() =>
			expect(screen.getByLabelText(/підтверджую/i)).not.toBeChecked(),
		);
	});
});

describe("ArticleEditorPage — changing an article", () => {
	const EXISTING: EditableArticle = {
		id: 1000,
		title: "Старий заголовок новини",
		category: "Спорт",
		excerpt: EXCERPT,
		content: LONG_TEXT,
		image: "https://cdn.test/old.jpg",
		imageId: "img-old",
		imageCredit: "Іван Мельник",
	};

	it("loads the article into the form", async () => {
		journalist.getMine.mockResolvedValue(EXISTING);
		renderEditor("/journalist/edit/1000");

		expect(
			await screen.findByRole("heading", {name: "Редагування новини"}),
		).toBeInTheDocument();
		expect(screen.getByLabelText("Заголовок")).toHaveValue(
			"Старий заголовок новини",
		);
		expect(screen.getByLabelText("Категорія")).toHaveValue("Спорт");
		expect(
			screen.queryByLabelText("Автор фото (або джерело)"),
		).not.toBeInTheDocument();
		expect(journalist.getMine).toHaveBeenCalledWith(1000);
	});

	it("saves the changes with update (not create), keeping the picture", async () => {
		journalist.getMine.mockResolvedValue(EXISTING);
		renderEditor("/journalist/edit/1000");
		await screen.findByRole("heading", {name: "Редагування новини"});

		type("Заголовок", "Новий заголовок новини");
		fireEvent.click(screen.getByRole("button", {name: "Зберегти зміни"}));

		await waitFor(() => expect(journalist.update).toHaveBeenCalledTimes(1));
		expect(journalist.create).not.toHaveBeenCalled();
		expect(journalist.update.mock.calls[0]?.[0]).toBe(1000);
		expect(journalist.update.mock.calls[0]?.[1]).toMatchObject({
			title: "Новий заголовок новини",
			imageId: "img-old",
			rightsConfirmed: true,
		});
		expect(await screen.findByText("profile page")).toBeInTheDocument();
	});

	it("says so when the article does not exist or belongs to somebody else", async () => {
		journalist.getMine.mockResolvedValue(null);
		renderEditor("/journalist/edit/9999");
		expect(
			await screen.findByText("Цю новину не знайдено, або вона не ваша."),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("button", {name: "Зберегти зміни"}),
		).not.toBeInTheDocument();
	});

	it("treats a non-numeric id as not found without asking the server", async () => {
		renderEditor("/journalist/edit/abc");
		expect(
			await screen.findByText("Цю новину не знайдено, або вона не ваша."),
		).toBeInTheDocument();
		expect(journalist.getMine).not.toHaveBeenCalled();
	});
});
