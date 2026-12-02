import {z} from "zod";

/**
 * Runtime schema for a news article.
 * All optional fields default to undefined so partial API responses are tolerated.
 */
export const ArticleSchema = z.object({
	id: z.number().int().positive(),
	title: z.string().min(1),
	category: z.string().min(1),
	excerpt: z.string().min(1),
	/** Full article body — omitted in list endpoints. */
	content: z.string().optional(),
	author: z.string().optional(),
	/** Author's profile photo (journalist accounts). */
	authorAvatar: z.string().max(200_000).optional(),
	/** Who took the photo / who owns the rights — shown under the picture. */
	imageCredit: z.string().max(120).optional(),
	/** Moment of publication (ISO 8601 with offset): the latest-news list shows its time. */
	publishedAt: z.iso.datetime({offset: true}).optional(),
	/** How many times the article was opened. */
	views: z.number().int().nonnegative().optional(),
	/** ISO 8601 date string, e.g. "2026-02-13". */
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date"),
	image: z.string().url().optional(),
	featured: z.boolean().optional(),
	/**
	 * Set for news imported from another outlet (only a short summary is kept here):
	 * the name to credit and the link to the original article.
	 */
	sourceName: z.string().max(100).optional(),
	/** http(s) only: this value becomes an `href`, so `javascript:` and `data:` must never pass. */
	sourceUrl: z.url({protocol: /^https?$/}).optional(),
});

/** TypeScript type derived from ArticleSchema — the single source of truth. */
export type Article = z.infer<typeof ArticleSchema>;

/** Schema for a validated array of articles (used with API list responses). */
export const ArticlesArraySchema = z.array(ArticleSchema);
