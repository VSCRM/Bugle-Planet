/**
 * Turns the journalist statistics into the tables of the CSV / Excel download.
 * Pure functions: the same data always gives the same rows, so they are easy to test.
 */
import type {en} from "../i18n/translations";
import type {Locale} from "../i18n/translations";
import type {JournalistStat} from "../schemas";
import {formatDateTime} from "./formatDate";
import type {Cell, SheetSpec} from "./exportTable";

type Texts = typeof en;

/** Public address of an article, for the "Link" column. */
export function articleUrl(id: number): string {
	return `${window.location.origin}${import.meta.env.BASE_URL}news/${id}`;
}

/** One row per journalist: number, name, email, news, views, last publication. */
export function summaryRows(
	stats: JournalistStat[],
	t: Texts,
	locale: Locale,
): Cell[][] {
	const s = t.admin.stats;
	return [
		[s.colNum, s.colJournalist, s.colEmail, s.colNews, s.colViews, s.colLast],
		...stats.map((j, index): Cell[] => [
			index + 1,
			j.fullName,
			j.email,
			j.newsCount,
			j.totalViews,
			j.lastPublishedAt ? formatDateTime(j.lastPublishedAt, locale) : "",
		]),
	];
}

/** One row per news item: whose it is, its number, headline, date, views and a link. */
export function newsRows(
	stats: JournalistStat[],
	t: Texts,
	locale: Locale,
): Cell[][] {
	const s = t.admin.stats;
	const rows: Cell[][] = [
		[
			s.colJournalist,
			s.colEmail,
			s.colNum,
			s.colTitle,
			s.colDate,
			s.colViews,
			s.colLink,
		],
	];
	for (const journalist of stats) {
		journalist.articles.forEach((article, index) => {
			rows.push([
				journalist.fullName,
				journalist.email,
				index + 1,
				article.title,
				formatDateTime(article.publishedAt, locale),
				article.views,
				articleUrl(article.id),
			]);
		});
	}
	return rows;
}

/** The two sheets of the Excel file. */
export function workbookSheets(
	stats: JournalistStat[],
	t: Texts,
	locale: Locale,
): SheetSpec[] {
	return [
		{
			name: t.admin.stats.sheetSummary,
			rows: summaryRows(stats, t, locale),
			widths: [6, 28, 30, 10, 12, 22],
		},
		{
			name: t.admin.stats.sheetNews,
			rows: newsRows(stats, t, locale),
			widths: [26, 30, 6, 60, 20, 12, 50],
		},
	];
}

/** File name with today's date: journalists-2026-11-30.csv */
export function exportFileName(
	extension: "csv" | "xlsx",
	now = new Date(),
): string {
	const pad = (n: number): string => String(n).padStart(2, "0");
	const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	return `journalists-${date}.${extension}`;
}
