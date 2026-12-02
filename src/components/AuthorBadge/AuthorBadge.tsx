/**
 * Author of a news item: round photo (or the initials when there is no photo) and the name.
 * Shown on every card and on the article page. Without a name the "Editorial office" is shown.
 */
import {useLocale} from "../../i18n/LocaleContext";
import {getInitials} from "../../utils/initials";
import styles from "./AuthorBadge.module.css";

interface AuthorBadgeProps {
	name?: string | undefined;
	avatar?: string | undefined;
	size?: "sm" | "md";
}

export function AuthorBadge({
	name,
	avatar,
	size = "sm",
}: AuthorBadgeProps): React.ReactElement {
	const {t} = useLocale();
	const label = name?.trim() || t.author.editorial;

	return (
		<span
			className={`${styles.badge} ${size === "md" ? styles.md : styles.sm}`}>
			{avatar ? (
				<img src={avatar} alt="" className={styles.avatar} loading="lazy" />
			) : (
				<span className={styles.initials} aria-hidden="true">
					{getInitials(label)}
				</span>
			)}
			<span className={styles.name}>{label}</span>
		</span>
	);
}
