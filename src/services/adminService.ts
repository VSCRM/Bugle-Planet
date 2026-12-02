/**
 * Administrator tools: manage users (role, blocking), journalist statistics, news moderation.
 * The admin does not write news — that is the journalists' job.
 *
 * The backend refuses everything unless the JWT belongs to an ADMIN. The mock repeats the same rules
 * (including "you cannot change yourself" and "the last admin stays") so the UI shows real errors.
 */
import config from "../config";
import {
	AdminArticlesSchema,
	AdminUserSchema,
	AdminUsersSchema,
	JournalistStatsSchema,
	type AdminArticle,
	type AdminUser,
	type JournalistStat,
	type Role,
} from "../schemas";
import {allMockArticles} from "../mock/mockArticles";
import {
	deleteCustomArticle,
	getCustomArticle,
	getViews,
	hideBuiltInArticle,
	listCustomArticles,
} from "../mock/mockStore";
import {
	displayNameOf,
	ensureMockSeed,
	listMockUsers,
	readMockUser,
	userIdOf,
	writeMockUser,
	type StoredMockUser,
} from "../mock/mockUsers";
import {api} from "./api";
import {ApiError} from "./apiError";
import {storage} from "./storage";

export interface UserPatch {
	role?: Role;
	enabled?: boolean;
}

export interface AdminService {
	listUsers(query?: string): Promise<AdminUser[]>;
	updateUser(id: number, patch: UserPatch): Promise<AdminUser>;
	listArticles(): Promise<AdminArticle[]>;
	deleteArticle(id: number): Promise<void>;
	journalistStats(): Promise<JournalistStat[]>;
}

// ─── Mock implementation ──────────────────────────────────────────────────────

async function currentAdmin(): Promise<StoredMockUser> {
	await ensureMockSeed();
	const username = storage.getUser()?.username;
	const user = username ? readMockUser(username) : null;
	if (!user || !user.enabled || user.role !== "ADMIN") {
		throw new ApiError("Administrator role required", 403, "forbidden");
	}
	return user;
}

function toAdminUser(user: StoredMockUser): AdminUser {
	return {
		id: userIdOf(user.username),
		email: user.username,
		nickname: user.nickname,
		fullName: user.fullName,
		role: user.role,
		enabled: user.enabled,
		createdAt: user.createdAt,
	};
}

const mockAdminService: AdminService = {
	async listUsers(query = "") {
		await currentAdmin();
		const needle = query.trim().toLowerCase();
		return listMockUsers()
			.filter(
				(u) =>
					!needle ||
					[u.username, u.nickname, u.fullName ?? ""].some((v) =>
						v.toLowerCase().includes(needle),
					),
			)
			.map(toAdminUser);
	},

	async updateUser(id, patch) {
		const me = await currentAdmin();
		const target = listMockUsers().find((u) => userIdOf(u.username) === id);
		if (!target) throw new ApiError("User not found", 404, "user_not_found");

		// An admin cannot lock themselves out or give up their own role
		if (target.username === me.username) {
			throw new ApiError(
				"You cannot change your own account here",
				400,
				"cannot_modify_self",
			);
		}

		const updated: StoredMockUser = {
			...target,
			role: patch.role ?? target.role,
			enabled: patch.enabled ?? target.enabled,
		};

		const stopsBeingActiveAdmin =
			target.role === "ADMIN" &&
			target.enabled &&
			(!updated.enabled || updated.role !== "ADMIN");
		if (stopsBeingActiveAdmin) {
			const otherAdmins = listMockUsers().filter(
				(u) =>
					u.role === "ADMIN" && u.enabled && u.username !== target.username,
			);
			if (otherAdmins.length === 0) {
				throw new ApiError(
					"The last administrator cannot be removed",
					400,
					"last_admin",
				);
			}
		}

		writeMockUser(updated);
		return toAdminUser(updated);
	},

	async listArticles() {
		await currentAdmin();
		return allMockArticles("uk").map((a) => ({
			id: a.id,
			title: a.title,
			category: a.category,
			authorName: a.author,
			publishedAt: a.publishedAt,
			date: a.date,
			views: a.views ?? 0,
		}));
	},

	async deleteArticle(id) {
		await currentAdmin();
		if (getCustomArticle(id)) {
			deleteCustomArticle(id);
			return;
		}
		if (allMockArticles("uk").some((a) => a.id === id)) {
			hideBuiltInArticle(id);
			return;
		}
		throw new ApiError("Article not found", 404, "article_not_found");
	},

	async journalistStats() {
		await currentAdmin();
		const articles = listCustomArticles();
		return listMockUsers()
			.filter((u) => u.role === "JOURNALIST")
			.map((journalist) => {
				const own = articles
					.filter((a) => a.authorUsername === journalist.username)
					.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
					.map((a) => ({
						id: a.id,
						title: a.title,
						category: a.category,
						publishedAt: a.publishedAt,
						views: getViews(a.id),
					}));
				return {
					id: userIdOf(journalist.username),
					fullName: displayNameOf(journalist),
					email: journalist.username,
					newsCount: own.length,
					totalViews: own.reduce((sum, a) => sum + a.views, 0),
					lastPublishedAt: own[0]?.publishedAt,
					articles: own,
				};
			})
			.sort(
				(a, b) =>
					b.newsCount - a.newsCount || a.fullName.localeCompare(b.fullName),
			);
	},
};

// ─── Real API implementation ──────────────────────────────────────────────────

const apiAdminService: AdminService = {
	async listUsers(query = "") {
		const {data} = await api.get<unknown>("/admin/users", {
			params: query.trim() ? {query: query.trim()} : undefined,
		});
		return AdminUsersSchema.parse(data);
	},

	async updateUser(id, patch) {
		const {data} = await api.patch<unknown>(`/admin/users/${id}`, patch);
		return AdminUserSchema.parse(data);
	},

	async listArticles() {
		const {data} = await api.get<unknown>("/admin/articles");
		return AdminArticlesSchema.parse(data);
	},

	async deleteArticle(id) {
		await api.delete(`/admin/articles/${id}`);
	},

	async journalistStats() {
		const {data} = await api.get<unknown>("/admin/stats/journalists");
		return JournalistStatsSchema.parse(data);
	},
};

export const adminService: AdminService = config.USE_MOCK
	? mockAdminService
	: apiAdminService;
