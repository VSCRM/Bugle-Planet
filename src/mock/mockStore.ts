/**
 * Mock news storage (localStorage): articles written by journalists, view counters and the ids of
 * demo articles removed by an admin. Mock mode only.
 */
import {z} from "zod";

export const CustomArticleSchema = z.object({
	id: z.number().int().positive(),
	title: z.string().min(1),
	category: z.string().min(1),
	excerpt: z.string().min(1),
	content: z.string().min(1),
	image: z.string().optional(),
	imageCredit: z.string().optional(),
	publishedAt: z.iso.datetime({offset: true}),
	/** Email of the journalist; the name and photo shown are read from that account. */
	authorUsername: z.string().min(1),
});
export type CustomArticle = z.infer<typeof CustomArticleSchema>;

const ARTICLES_KEY = "bp_custom_articles";
const VIEWS_KEY = "bp_views";
const HIDDEN_KEY = "bp_hidden_articles";
const SEED_ARTICLES_KEY = "bp_seed_articles_v1";
/** v2: the invented view numbers of the first demo seed are removed. */
const SEED_FIX_KEY = "bp_seed_articles_v2";
/** Ids of the news of the first demo seed. */
const SEED_IDS = [1000, 1001, 1002];
/** Ids of the 16 built-in demo articles are 1…16; journalists' articles start here. */
const FIRST_CUSTOM_ID = 1000;

function readJson<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fallback;
		const parsed = schema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : fallback;
	} catch {
		return fallback;
	}
}

const ArticlesSchema = z.array(CustomArticleSchema);
const ViewsSchema = z.record(z.string(), z.number().int().nonnegative());
const IdsSchema = z.array(z.number().int().positive());

export function listCustomArticles(): CustomArticle[] {
	return readJson(ARTICLES_KEY, ArticlesSchema, []);
}

function writeArticles(articles: CustomArticle[]): void {
	localStorage.setItem(ARTICLES_KEY, JSON.stringify(articles));
}

export function getCustomArticle(id: number): CustomArticle | undefined {
	return listCustomArticles().find((a) => a.id === id);
}

export function nextArticleId(): number {
	const ids = listCustomArticles().map((a) => a.id);
	return Math.max(FIRST_CUSTOM_ID - 1, ...ids) + 1;
}

/** Inserts a new article or replaces the one with the same id. */
export function saveCustomArticle(article: CustomArticle): void {
	const others = listCustomArticles().filter((a) => a.id !== article.id);
	writeArticles([...others, article]);
}

export function deleteCustomArticle(id: number): void {
	writeArticles(listCustomArticles().filter((a) => a.id !== id));
	const views = readJson(VIEWS_KEY, ViewsSchema, {});
	delete views[String(id)];
	localStorage.setItem(VIEWS_KEY, JSON.stringify(views));
}

export function getViews(id: number): number {
	return readJson(VIEWS_KEY, ViewsSchema, {})[String(id)] ?? 0;
}

export function addView(id: number, by = 1): void {
	const views = readJson(VIEWS_KEY, ViewsSchema, {});
	views[String(id)] = (views[String(id)] ?? 0) + by;
	localStorage.setItem(VIEWS_KEY, JSON.stringify(views));
}

/** Built-in demo articles an admin has removed. */
export function hiddenArticleIds(): number[] {
	return readJson(HIDDEN_KEY, IdsSchema, []);
}

export function hideBuiltInArticle(id: number): void {
	localStorage.setItem(
		HIDDEN_KEY,
		JSON.stringify([...new Set([...hiddenArticleIds(), id])]),
	);
}

/**
 * A few demo news (with no views yet) written by the first (and second) demo journalist, so the tables
 * are not empty. A picture is never added here: only the one a journalist chose is shown.
 * Runs once, and only when at least one demo journalist is configured.
 *
 * @param journalists - emails of the demo journalists, from the environment
 */
export function seedDemoArticles(journalists: readonly string[]): void {
	const first = journalists[0];
	if (!first) return;
	if (localStorage.getItem(SEED_ARTICLES_KEY)) {
		migrateSeed();
		return;
	}
	localStorage.setItem(SEED_ARTICLES_KEY, "1");
	localStorage.setItem(SEED_FIX_KEY, "1");

	const demo: CustomArticle[] = [];

	// No invented numbers: every view in the tables is a real opening by a reader
	writeArticles(demo);
}

/** Demo data created by the first version: drop the invented views. */
function migrateSeed(): void {
	if (localStorage.getItem(SEED_FIX_KEY)) return;
	localStorage.setItem(SEED_FIX_KEY, "1");
	const views = readJson(VIEWS_KEY, ViewsSchema, {});
	for (const id of SEED_IDS) delete views[String(id)];
	localStorage.setItem(VIEWS_KEY, JSON.stringify(views));
}
