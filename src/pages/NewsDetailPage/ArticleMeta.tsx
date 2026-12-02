import {Clock, Eye} from "lucide-react";
import {formatDate} from "../../utils/formatDate";
import {useLocale} from "../../i18n/LocaleContext";
import {AuthorBadge} from "../../components/AuthorBadge/AuthorBadge";
import styles from "./NewsDetailPage.module.css";

interface ArticleMetaProps {
	author?: string | undefined;
	authorAvatar?: string | undefined;
	date: string;
	views?: number | undefined;
}

/** Author (photo or initials + name), publication date and view counter — respects the active locale. */
export function ArticleMeta({
	author,
	authorAvatar,
	date,
	views,
}: ArticleMetaProps): React.ReactElement {
	const {t, locale} = useLocale();

	return (
		<div className={styles.meta}>
			<span className={styles.metaItem} title={t.author.by}>
				<AuthorBadge name={author} avatar={authorAvatar} size="md" />
			</span>
			<span className={styles.metaItem}>
				<Clock size={14} aria-hidden="true" /> {formatDate(date, locale)}
			</span>
			{views !== undefined && (
				<span className={styles.metaItem}>
					<Eye size={14} aria-hidden="true" /> {views} {t.author.views}
				</span>
			)}
		</div>
	);
}
