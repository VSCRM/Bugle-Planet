/**
 * Search + date filter toolbar for the home page.
 * Extracted from HomePage to keep that component focused on layout and state.
 */
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./HomePage.module.css";

interface HomeSearchBarProps {
	query: string;
	date: string;
	onQueryChange: (v: string) => void;
	onDateChange: (v: string) => void;
	onClear: () => void;
}

export function HomeSearchBar({
	query,
	date,
	onQueryChange,
	onDateChange,
	onClear,
}: HomeSearchBarProps): React.ReactElement {
	const {t} = useLocale();

	return (
		<div className={styles.toolbar}>
			<div className={styles.searchWrap}>
				<input
					type="search"
					className={styles.searchInput}
					placeholder={t.home.searchPlaceholder}
					value={query}
					onChange={(e) => onQueryChange(e.target.value)}
					aria-label={t.home.searchLabel}
				/>
				{(query || date) && (
					<button type="button" onClick={onClear} className={styles.clearBtn}>
						{t.home.clearFilters}
					</button>
				)}
			</div>
			<input
				type="date"
				className={styles.dateInput}
				value={date}
				onChange={(e) => onDateChange(e.target.value)}
				aria-label={t.home.dateLabel}
			/>
		</div>
	);
}
