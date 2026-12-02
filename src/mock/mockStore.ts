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
/** v2: the invented view numbers of the first demo seed are removed, and the demo news get a picture. */
const SEED_FIX_KEY = "bp_seed_articles_v2";
const SEED_IMAGES: Record<number, string> = {
	1000: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800",
	1001: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800",
	1002: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800",
};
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

function hoursAgo(hours: number): string {
	return new Date(Date.now() - hours * 3_600_000).toISOString();
}

/**
 * A few demo news (with a picture, and with no views yet) written by the first (and second) demo
 * journalist, so the tables are not empty.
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
	const second = journalists[1] ?? first;

	const demo: CustomArticle[] = [
		{
			id: 1000,
			image: SEED_IMAGES[1000],
			title: "У Калуші відкрили оновлений сквер біля міської ради",
			category: "Місто",
			excerpt:
				"Після реконструкції у сквері з'явилися нові лави, освітлення та дитячий майданчик.",
			content:
				"Роботи тривали пів року. Мешканці вже можуть користуватися оновленою зоною відпочинку.\n\nКомунальники обіцяють додатково висадити понад сто дерев навесні.",
			publishedAt: hoursAgo(3),
			authorUsername: first,
		},
		{
			id: 1001,
			image: SEED_IMAGES[1001],
			title: "Калуські футболісти здобули перемогу в обласному турнірі",
			category: "Спорт",
			excerpt:
				"Фінальний матч завершився з рахунком 3:1 на користь господарів поля.",
			content:
				"Команда провела сильний другий тайм і закріпила результат двома швидкими голами.\n\nНаступний матч відбудеться вже наступної неділі.",
			publishedAt: hoursAgo(26),
			authorUsername: first,
		},
		{
			id: 1002,
			image: SEED_IMAGES[1002],
			title: "Бібліотека запрошує на зустріч із місцевими письменниками",
			category: "Культура",
			excerpt: "Вечір відбудеться в п'ятницю, вхід вільний для всіх охочих.",
			content:
				"Гості розкажуть про нові книжки та відповідять на запитання читачів.",
			publishedAt: hoursAgo(50),
			authorUsername: second,
		},
	];

	// No invented numbers: every view in the tables is a real opening by a reader
	writeArticles(demo);
}

/** Demo data created by the first version: drop the invented views and add the pictures. */
function migrateSeed(): void {
	if (localStorage.getItem(SEED_FIX_KEY)) return;
	localStorage.setItem(SEED_FIX_KEY, "1");
	const views = readJson(VIEWS_KEY, ViewsSchema, {});
	for (const id of Object.keys(SEED_IMAGES)) delete views[id];
	localStorage.setItem(VIEWS_KEY, JSON.stringify(views));
	writeArticles(
		listCustomArticles().map((a) =>
			SEED_IMAGES[a.id] && !a.image ? {...a, image: SEED_IMAGES[a.id]} : a,
		),
	);
}
