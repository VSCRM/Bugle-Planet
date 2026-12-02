/**
 * Credit and link for a news item that was imported from another outlet.
 *
 * Only the title and a short summary are kept on this site, so the reader is sent to the
 * original article for the full text. The link opens in a new tab with `noreferrer` and
 * `noopener` (the foreign page gets no access to this one). The URL is validated as
 * http(s) by ArticleSchema, so `javascript:` can never end up in the href.
 */
import {ExternalLink} from "lucide-react";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./NewsDetailPage.module.css";

interface SourceLinkProps {
	name?: string;
	url?: string;
}

export function SourceLink({
	name,
	url,
}: SourceLinkProps): React.ReactElement | null {
	const {t} = useLocale();
	if (!url) return null;

	return (
		<div className={styles.source}>
			{name && (
				<p className={styles.sourceName}>
					{t.detail.sourceLabel}: <strong>{name}</strong>
				</p>
			)}
			<a
				href={url}
				target="_blank"
				rel="noopener noreferrer nofollow"
				className={styles.sourceLink}>
				{t.detail.readAtSource} <ExternalLink size={14} aria-hidden="true" />
			</a>
		</div>
	);
}
