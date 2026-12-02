/**
 * Schemas for the journalist and admin cabinets.
 * Everything the backend sends to these screens is validated at runtime with these.
 */
import {z} from "zod";
import {RoleSchema} from "./user.schema";

const IsoDateTime = z.iso.datetime({offset: true});
const Id = z.number().int().positive();

/** One row of the journalist's "My news" table and of the admin's per-journalist list. */
export const MyArticleSchema = z.object({
	id: Id,
	title: z.string().min(1),
	category: z.string().min(1),
	publishedAt: IsoDateTime,
	views: z.number().int().nonnegative(),
});
export type MyArticle = z.infer<typeof MyArticleSchema>;
export const MyArticlesSchema = z.array(MyArticleSchema);

/** A journalist's own article, loaded into the editor. */
export const EditableArticleSchema = z.object({
	id: Id,
	title: z.string().min(1),
	category: z.string().min(1),
	excerpt: z.string().min(1),
	content: z.string().min(1),
	image: z.string().optional(),
	/** Identifies the uploaded picture on the real backend. */
	imageId: z.string().optional(),
	imageCredit: z.string().optional(),
});
export type EditableArticle = z.infer<typeof EditableArticleSchema>;

/** What the editor sends when a news item is created or changed. */
export interface ArticleInput {
	title: string;
	/** One of the Ukrainian category names; the backend localizes it for English readers. */
	category: string;
	excerpt: string;
	content: string;
	/** Address of the picture (used by the mock backend). */
	image?: string | undefined;
	/** Id of the uploaded picture (used by the real backend). */
	imageId?: string | undefined;
	imageCredit?: string | undefined;
	/** The journalist confirms that the picture is theirs or that they may publish it. */
	rightsConfirmed: boolean;
}

/** A row of the admin's user table. */
export const AdminUserSchema = z.object({
	id: Id,
	email: z.string(),
	nickname: z.string(),
	fullName: z.string().optional(),
	role: RoleSchema,
	enabled: z.boolean(),
	createdAt: IsoDateTime.optional(),
});
export type AdminUser = z.infer<typeof AdminUserSchema>;
export const AdminUsersSchema = z.array(AdminUserSchema);

/** One journalist with their numbers and their headlines (admin statistics). */
export const JournalistStatSchema = z.object({
	id: Id,
	fullName: z.string(),
	email: z.string(),
	newsCount: z.number().int().nonnegative(),
	totalViews: z.number().int().nonnegative(),
	lastPublishedAt: IsoDateTime.optional(),
	articles: z.array(MyArticleSchema),
});
export type JournalistStat = z.infer<typeof JournalistStatSchema>;
export const JournalistStatsSchema = z.array(JournalistStatSchema);

/** A row of the admin's moderation list: every published news item. */
export const AdminArticleSchema = z.object({
	id: Id,
	title: z.string().min(1),
	category: z.string().min(1),
	authorName: z.string().optional(),
	publishedAt: IsoDateTime.optional(),
	date: z.string(),
	views: z.number().int().nonnegative(),
});
export type AdminArticle = z.infer<typeof AdminArticleSchema>;
export const AdminArticlesSchema = z.array(AdminArticleSchema);

/** A picture accepted by the server. */
export const UploadedImageSchema = z.object({
	id: z.string().min(1),
	url: z.string().min(1),
});
export type UploadedImage = z.infer<typeof UploadedImageSchema>;
