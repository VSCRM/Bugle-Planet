/**
 * Admin: how much each journalist has published. One row per journalist (news count, views, last
 * publication) that opens to the list of their headlines with links. The table can be downloaded as CSV
 * or as an Excel file.
 */
import {Fragment, useCallback, useMemo, useState} from "react";
import {Link, useSearchParams} from "react-router";
import {ChevronDown, ChevronRight, Download} from "lucide-react";
import {useAsyncData} from "../../hooks/useAsyncData";
import {useLocale} from "../../i18n/LocaleContext";
import {adminService} from "../../services/adminService";
import {downloadCsv, downloadXlsx} from "../../utils/exportTable";
import {
	exportFileName,
	newsRows,
	workbookSheets,
} from "../../utils/journalistExport";
import {formatDateTime} from "../../utils/formatDate";
import styles from "./AdminPage.module.css";

export function JournalistsTab(): React.ReactElement {
	const {t, locale} = useLocale();
	const loader = useCallback(() => adminService.journalistStats(), []);
	const {data, loading, error} = useAsyncData(loader);
	// Expanded journalists are kept in the address (?tab=journalists&open=2,5): after opening a news item
	// and pressing "Back" the same journalist is still expanded.
	const [params, setParams] = useSearchParams();
	const openParam = params.get("open") ?? "";
	const open = useMemo<ReadonlySet<number>>(
		() =>
			new Set(
				openParam
					.split(",")
					.map(Number)
					.filter((n) => Number.isInteger(n) && n > 0),
			),
		[openParam],
	);
	const [exportError, setExportError] = useState("");

	const stats = data ?? [];
	const totalNews = stats.reduce((sum, j) => sum + j.newsCount, 0);
	const totalViews = stats.reduce((sum, j) => sum + j.totalViews, 0);

	const toggle = (id: number): void => {
		const next = new Set(open);
		if (!next.delete(id)) next.add(id);
		const nextParams = new URLSearchParams(params);
		if (next.size > 0) nextParams.set("open", [...next].join(","));
		else nextParams.delete("open");
		setParams(nextParams, {replace: true});
	};

	const exportCsv = (): void => {
		setExportError("");
		downloadCsv(newsRows(stats, t, locale), exportFileName("csv"));
	};

	const exportXlsx = async (): Promise<void> => {
		setExportError("");
		try {
			await downloadXlsx(
				workbookSheets(stats, t, locale),
				exportFileName("xlsx"),
			);
		} catch {
			setExportError(t.admin.stats.exportFailed);
		}
	};

	return (
		<section aria-label={t.admin.tabJournalists}>
			{error && (
				<p role="alert" className={styles.error}>
					{t.admin.loadError}
				</p>
			)}
			{!loading && !error && stats.length === 0 && (
				<p className={styles.empty}>{t.admin.stats.empty}</p>
			)}

			{stats.length > 0 && (
				<>
					<div className={styles.toolbar}>
						<p className={styles.totals}>
							{t.admin.stats.totals(stats.length, totalNews, totalViews)}
						</p>
						<div className={styles.exportBtns}>
							<button type="button" className="btn" onClick={exportCsv}>
								<Download size={15} aria-hidden="true" />{" "}
								{t.admin.stats.exportCsv}
							</button>
							<button
								type="button"
								className="btn"
								onClick={() => void exportXlsx()}>
								<Download size={15} aria-hidden="true" />{" "}
								{t.admin.stats.exportXlsx}
							</button>
						</div>
					</div>
					<p className={styles.viewsNote}>{t.admin.stats.viewsNote}</p>
					{exportError && (
						<p role="alert" className={styles.error}>
							{exportError}
						</p>
					)}

					<div className={styles.scroll}>
						<table className={styles.table}>
							<colgroup>
								<col className={styles.colNum} />
								<col />
								<col className={styles.colEmail} />
								<col className={styles.colCount} />
								<col className={styles.colViews} />
								<col className={styles.colDate} />
							</colgroup>
							<thead>
								<tr>
									<th scope="col">{t.admin.stats.colNum}</th>
									<th scope="col">{t.admin.stats.colJournalist}</th>
									<th scope="col">{t.admin.stats.colEmail}</th>
									<th scope="col" className={styles.num}>
										{t.admin.stats.colNews}
									</th>
									<th scope="col" className={styles.num}>
										{t.admin.stats.colViews}
									</th>
									<th scope="col">{t.admin.stats.colLast}</th>
								</tr>
							</thead>
							<tbody>
								{stats.map((journalist, index) => {
									const isOpen = open.has(journalist.id);
									return (
										<Fragment key={journalist.id}>
											<tr>
												<td>{index + 1}</td>
												<td>
													<button
														type="button"
														className={styles.expand}
														aria-expanded={isOpen}
														aria-label={`${isOpen ? t.admin.stats.collapse : t.admin.stats.expand}: ${journalist.fullName}`}
														onClick={() => toggle(journalist.id)}>
														{isOpen ? (
															<ChevronDown size={15} aria-hidden="true" />
														) : (
															<ChevronRight size={15} aria-hidden="true" />
														)}
														{journalist.fullName}
													</button>
												</td>
												<td>{journalist.email}</td>
												<td className={styles.num}>{journalist.newsCount}</td>
												<td className={styles.num}>{journalist.totalViews}</td>
												<td className={styles.nowrap}>
													{journalist.lastPublishedAt
														? formatDateTime(journalist.lastPublishedAt, locale)
														: "—"}
												</td>
											</tr>
											{isOpen && (
												<tr className={styles.detailRow}>
													<td />
													<td colSpan={5}>
														{journalist.articles.length === 0 ? (
															<span className={styles.empty}>
																{t.admin.stats.noNews}
															</span>
														) : (
															<table className={styles.inner}>
																<colgroup>
																	<col className={styles.colNumSmall} />
																	<col />
																	<col className={styles.colDate} />
																	<col className={styles.colViews} />
																</colgroup>
																<thead>
																	<tr>
																		<th scope="col">{t.admin.stats.colNum}</th>
																		<th scope="col">
																			{t.admin.stats.colTitle}
																		</th>
																		<th scope="col">{t.admin.stats.colDate}</th>
																		<th scope="col" className={styles.num}>
																			{t.admin.stats.colViews}
																		</th>
																	</tr>
																</thead>
																<tbody>
																	{journalist.articles.map((article, i) => (
																		<tr key={article.id}>
																			<td>{i + 1}</td>
																			<td>
																				<Link
																					to={`/news/${article.id}`}
																					className={styles.link}>
																					{article.title}
																				</Link>
																			</td>
																			<td className={styles.nowrap}>
																				{formatDateTime(
																					article.publishedAt,
																					locale,
																				)}
																			</td>
																			<td className={styles.num}>
																				{article.views}
																			</td>
																		</tr>
																	))}
																</tbody>
															</table>
														)}
													</td>
												</tr>
											)}
										</Fragment>
									);
								})}
							</tbody>
						</table>
					</div>
				</>
			)}
		</section>
	);
}
