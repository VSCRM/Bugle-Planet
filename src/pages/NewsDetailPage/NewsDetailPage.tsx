import {useNewsDetail} from "../../hooks/useNewsDetail";
import {DetailLoading} from "./DetailLoading";
import {DetailNotFound} from "./DetailNotFound";
import {SaveButton} from "./SaveButton";
import {ArticleMeta} from "./ArticleMeta";
import {SourceLink} from "./SourceLink";
import {ArticleLayout} from "../../components/ArticleLayout/ArticleLayout";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./NewsDetailPage.module.css";

/** Paragraphs are separated by an empty line; a single line break stays inside the paragraph (see CSS). */
function paragraphsOf(content: string | undefined): string[] {
	return (content ?? "")
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter((p) => p.length > 0);
}

export function NewsDetailPage(): React.ReactElement {
	const {article, loading, error, isSaved, handleSave} = useNewsDetail();
	const {t} = useLocale();

	if (loading) return <DetailLoading />;
	if (error || !article) return <DetailNotFound />;

	return (
		<ArticleLayout>
			{article.image && (
				<figure className={styles.hero}>
					<img
						src={article.image}
						alt={article.title}
						className={styles.heroImg}
					/>
					{article.imageCredit && (
						<figcaption className={styles.credit}>
							{t.author.photo}: {article.imageCredit}
						</figcaption>
					)}
				</figure>
			)}

			<div className={styles.topRow}>
				<span className={styles.badge}>{article.category}</span>
				<SaveButton isSaved={isSaved} onSave={handleSave} />
			</div>

			<h1 className={styles.title}>{article.title}</h1>

			<ArticleMeta
				author={article.author}
				authorAvatar={article.authorAvatar}
				date={article.date}
				views={article.views}
			/>

			<div className={styles.body}>
				<p className={styles.lead}>{article.excerpt}</p>
				{paragraphsOf(article.content).map((paragraph, index) => (
					<p key={index}>{paragraph}</p>
				))}
			</div>

			<SourceLink name={article.sourceName} url={article.sourceUrl} />
		</ArticleLayout>
	);
}
