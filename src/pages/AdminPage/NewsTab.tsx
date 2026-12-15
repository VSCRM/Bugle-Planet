/** Admin: moderation. The admin does not write news, but can take down an item that breaks the rules. */
import {useCallback, useState} from "react";
import {Link} from "react-router";
import {Trash2} from "lucide-react";
import {useAsyncData} from "../../hooks/useAsyncData";
import {useLocale} from "../../i18n/LocaleContext";
import {adminService} from "../../services/adminService";
import {toAuthCode} from "../../services/apiError";
import {formatDateTime} from "../../utils/formatDate";
import {resolveAuthError} from "../../utils/resolveAuthError";
import styles from "./AdminPage.module.css";

export function NewsTab(): React.ReactElement {
	const {t, locale} = useLocale();
	const loader = useCallback(() => adminService.listArticles(), []);
	const {data, loading, error, setData} = useAsyncData(loader);
	const [message, setMessage] = useState("");
	const [failed, setFailed] = useState(false);

	const remove = async (id: number, title: string): Promise<void> => {
		if (!window.confirm(t.admin.news.confirmDelete(title))) return;
		try {
			await adminService.deleteArticle(id);
			setData((current) => current?.filter((a) => a.id !== id) ?? null);
			setFailed(false);
			setMessage(t.admin.news.deleted);
		} catch (err) {
			setFailed(true);
			setMessage(resolveAuthError(toAuthCode(err), t));
		}
	};

	const articles = data ?? [];

	return (
		<section aria-label={t.admin.tabNews}>
			<p className={styles.hint}>{t.admin.news.hint}</p>
			{message && (
				<p
					role={failed ? "alert" : "status"}
					className={failed ? styles.error : styles.status}>
					{message}
				</p>
			)}
			{error && (
				<p role="alert" className={styles.error}>
					{t.admin.loadError}
				</p>
			)}
			{!loading && !error && articles.length === 0 && (
				<p className={styles.empty}>{t.admin.news.empty}</p>
			)}

			{articles.length > 0 && (
				<div className={styles.scroll}>
					<table className={styles.table}>
						<colgroup>
							<col className={styles.colNum} />
							<col />
							<col className={styles.colAuthor} />
							<col className={styles.colDate} />
							<col className={styles.colViews} />
							<col className={styles.colAction} />
						</colgroup>
						<thead>
							<tr>
								<th scope="col">{t.admin.news.colNum}</th>
								<th scope="col">{t.admin.news.colTitle}</th>
								<th scope="col">{t.admin.news.colAuthor}</th>
								<th scope="col">{t.admin.news.colDate}</th>
								<th scope="col" className={styles.num}>
									{t.admin.news.colViews}
								</th>
								<th scope="col">
									<span className={styles.srOnly}>{t.admin.news.delete}</span>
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
									<td>{article.authorName ?? "—"}</td>
									<td className={styles.nowrap}>
										{article.publishedAt
											? formatDateTime(article.publishedAt, locale)
											: article.date}
									</td>
									<td className={styles.num}>{article.views}</td>
									<td className={styles.num}>
										<button
											type="button"
											className={styles.iconBtn}
											aria-label={`${t.admin.news.delete}: ${article.title}`}
											title={t.admin.news.delete}
											onClick={() => void remove(article.id, article.title)}>
											<Trash2 size={15} aria-hidden="true" />
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</section>
	);
}
