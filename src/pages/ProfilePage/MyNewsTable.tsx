/**
 * The journalist's statistics on their profile: every news item they published with its number,
 * headline (a link), date and number of views, plus the totals. From here they open the editor
 * or delete an item.
 */
import {useCallback, useState} from "react";
import {Link} from "react-router";
import {Pencil, Plus, Trash2} from "lucide-react";
import {useAsyncData} from "../../hooks/useAsyncData";
import {useLocale} from "../../i18n/LocaleContext";
import {journalistService} from "../../services/journalistService";
import {toAuthCode} from "../../services/apiError";
import {formatDateTime} from "../../utils/formatDate";
import {resolveAuthError} from "../../utils/resolveAuthError";
import styles from "./MyNewsTable.module.css";

export function MyNewsTable(): React.ReactElement {
	const {t, locale} = useLocale();
	const loader = useCallback(() => journalistService.listMine(), []);
	const {data, loading, error, setData} = useAsyncData(loader);
	const [message, setMessage] = useState("");

	const handleDelete = async (id: number, title: string): Promise<void> => {
		if (!window.confirm(t.journalist.confirmDelete(title))) return;
		try {
			await journalistService.remove(id);
			setData((current) => current?.filter((a) => a.id !== id) ?? null);
			setMessage(t.journalist.deleted);
		} catch (err) {
			setMessage(resolveAuthError(toAuthCode(err), t));
		}
	};

	const articles = data ?? [];
	const totalViews = articles.reduce((sum, a) => sum + a.views, 0);

	return (
		<section className={styles.section} aria-labelledby="my-news-title">
			<div className={styles.head}>
				<h3 id="my-news-title" className={styles.title}>
					{t.journalist.myNewsTitle}
				</h3>
				<Link to="/journalist/new" className="btn btn--primary">
					<Plus size={16} aria-hidden="true" /> {t.journalist.createBtn}
				</Link>
			</div>

			{message && (
				<p role="status" className={styles.message}>
					{message}
				</p>
			)}

			{error && (
				<p role="alert" className={styles.error}>
					{t.journalist.loadError}
				</p>
			)}

			{!loading && !error && articles.length === 0 && (
				<p className={styles.empty}>{t.journalist.empty}</p>
			)}

			{articles.length > 0 && (
				<p className={styles.viewsNote}>{t.journalist.viewsNote}</p>
			)}

			{articles.length > 0 && (
				<div className={styles.scroll}>
					<table className={styles.table}>
						<colgroup>
							<col className={styles.colNum} />
							<col />
							<col className={styles.colDate} />
							<col className={styles.colViews} />
							<col className={styles.colActions} />
						</colgroup>
						<thead>
							<tr>
								<th scope="col">{t.journalist.colNum}</th>
								<th scope="col">{t.journalist.colTitle}</th>
								<th scope="col">{t.journalist.colDate}</th>
								<th scope="col" className={styles.num}>
									{t.journalist.colViews}
								</th>
								<th scope="col">
									<span className={styles.srOnly}>
										{t.journalist.colActions}
									</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{articles.map((article, index) => (
								<tr key={article.id}>
									<td>{index + 1}</td>
									<td>
										<Link to={`/news/${article.id}`} className={styles.link}>
											{article.title}
										</Link>
									</td>
									<td className={styles.nowrap}>
										{formatDateTime(article.publishedAt, locale)}
									</td>
									<td className={styles.num}>{article.views}</td>
									<td className={styles.actions}>
										<div className={styles.actionsRow}>
											<Link
												to={`/journalist/edit/${article.id}`}
												className={styles.iconBtn}
												aria-label={`${t.journalist.edit}: ${article.title}`}
												title={t.journalist.edit}>
												<Pencil size={16} aria-hidden="true" />
											</Link>
											<button
												type="button"
												className={`${styles.iconBtn} ${styles.danger}`}
												aria-label={`${t.journalist.delete}: ${article.title}`}
												title={t.journalist.delete}
												onClick={() =>
													void handleDelete(article.id, article.title)
												}>
												<Trash2 size={16} aria-hidden="true" />
											</button>
										</div>
									</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr>
								<td colSpan={3}>{t.journalist.totalNews(articles.length)}</td>
								<td colSpan={2} className={styles.num}>
									{t.journalist.totalViews(totalViews)}
								</td>
							</tr>
						</tfoot>
					</table>
				</div>
			)}
		</section>
	);
}
