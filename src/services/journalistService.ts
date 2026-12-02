/**
 * The journalist's own news: list for the profile table, load / create / change / delete.
 *
 * The backend decides WHO is the journalist from the JWT and only ever touches that journalist's
 * articles. The mock reproduces the same rules, so the UI sees identical behaviour in both modes.
 */
import config from "../config";
import {
	EditableArticleSchema,
	MyArticlesSchema,
	type ArticleInput,
	type EditableArticle,
	type MyArticle,
} from "../schemas";
import {
	deleteCustomArticle,
	getCustomArticle,
	getViews,
	listCustomArticles,
	nextArticleId,
	saveCustomArticle,
	type CustomArticle,
} from "../mock/mockStore";
import {readMockUser, type StoredMockUser} from "../mock/mockUsers";
import {api} from "./api";
import {ApiError} from "./apiError";
import {storage} from "./storage";

export interface JournalistService {
	listMine(): Promise<MyArticle[]>;
	getMine(id: number): Promise<EditableArticle | null>;
	create(input: ArticleInput): Promise<EditableArticle>;
	update(id: number, input: ArticleInput): Promise<EditableArticle>;
	remove(id: number): Promise<void>;
}

// ─── Mock implementation ──────────────────────────────────────────────────────

function currentJournalist(): StoredMockUser {
	const username = storage.getUser()?.username;
	const user = username ? readMockUser(username) : null;
	if (!user || !user.enabled || user.role !== "JOURNALIST") {
		throw new ApiError("Journalist role required", 403, "forbidden");
	}
	return user;
}

function ownArticle(id: number, me: StoredMockUser): CustomArticle {
	const article = getCustomArticle(id);
	// Someone else's article looks exactly like a missing one: its existence is not revealed
	if (!article || article.authorUsername !== me.username) {
		throw new ApiError("Article not found", 404, "article_not_found");
	}
	return article;
}

function toEditable(article: CustomArticle): EditableArticle {
	return {
		id: article.id,
		title: article.title,
		category: article.category,
		excerpt: article.excerpt,
		content: article.content,
		image: article.image,
		imageCredit: article.imageCredit,
	};
}

function assertRights(input: ArticleInput): void {
	if ((input.image || input.imageId) && !input.rightsConfirmed) {
		throw new ApiError(
			"Confirm the rights to the picture",
			400,
			"rights_required",
		);
	}
}

const mockJournalistService: JournalistService = {
	async listMine() {
		const me = currentJournalist();
		return listCustomArticles()
			.filter((a) => a.authorUsername === me.username)
			.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
			.map((a) => ({
				id: a.id,
				title: a.title,
				category: a.category,
				publishedAt: a.publishedAt,
				views: getViews(a.id),
			}));
	},

	async getMine(id) {
		const me = currentJournalist();
		try {
			return toEditable(ownArticle(id, me));
		} catch {
			return null;
		}
	},

	async create(input) {
		const me = currentJournalist();
		assertRights(input);
		const article: CustomArticle = {
			id: nextArticleId(),
			title: input.title,
			category: input.category,
			excerpt: input.excerpt,
			content: input.content,
			image: input.image,
			imageCredit: input.imageCredit,
			publishedAt: new Date().toISOString(),
			authorUsername: me.username,
		};
		saveCustomArticle(article);
		return toEditable(article);
	},

	async update(id, input) {
		const me = currentJournalist();
		const existing = ownArticle(id, me);
		assertRights(input);
		const updated: CustomArticle = {
			...existing,
			title: input.title,
			category: input.category,
			excerpt: input.excerpt,
			content: input.content,
			image: input.image,
			imageCredit: input.imageCredit,
		};
		saveCustomArticle(updated);
		return toEditable(updated);
	},

	async remove(id) {
		const me = currentJournalist();
		ownArticle(id, me);
		deleteCustomArticle(id);
	},
};

// ─── Real API implementation ──────────────────────────────────────────────────

/** The real backend identifies the picture by id; the address is only for the preview. */
function toBody(input: ArticleInput): Record<string, unknown> {
	return {
		title: input.title,
		category: input.category,
		excerpt: input.excerpt,
		content: input.content,
		imageId: input.imageId,
		imageCredit: input.imageCredit,
		rightsConfirmed: input.rightsConfirmed,
	};
}

const apiJournalistService: JournalistService = {
	async listMine() {
		const {data} = await api.get<unknown>("/journalist/articles");
		return MyArticlesSchema.parse(data);
	},

	async getMine(id) {
		try {
			const {data} = await api.get<unknown>(`/journalist/articles/${id}`);
			return EditableArticleSchema.parse(data);
		} catch {
			return null;
		}
	},

	async create(input) {
		const {data} = await api.post<unknown>(
			"/journalist/articles",
			toBody(input),
		);
		return EditableArticleSchema.parse(data);
	},

	async update(id, input) {
		const {data} = await api.put<unknown>(
			`/journalist/articles/${id}`,
			toBody(input),
		);
		return EditableArticleSchema.parse(data);
	},

	async remove(id) {
		await api.delete(`/journalist/articles/${id}`);
	},
};

export const journalistService: JournalistService = config.USE_MOCK
	? mockJournalistService
	: apiJournalistService;
