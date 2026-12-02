/** Administration screen (ADMIN role): users, journalist statistics with export, news moderation. */
import {useSearchParams} from "react-router";
import {useLocale} from "../../i18n/LocaleContext";
import {JournalistsTab} from "./JournalistsTab";
import {NewsTab} from "./NewsTab";
import {UsersTab} from "./UsersTab";
import styles from "./AdminPage.module.css";

type Tab = "users" | "journalists" | "news";
const TABS: readonly Tab[] = ["users", "journalists", "news"];

export function AdminPage(): React.ReactElement {
	const {t} = useLocale();
	// The tab lives in the address (?tab=journalists), so "Back" from an opened news item returns here
	const [params, setParams] = useSearchParams();
	const requested = params.get("tab");
	const tab: Tab = TABS.find((x) => x === requested) ?? "users";
	const setTab = (next: Tab): void =>
		setParams(next === "users" ? {} : {tab: next}, {replace: true});

	const tabs: {id: Tab; label: string}[] = [
		{id: "users", label: t.admin.tabUsers},
		{id: "journalists", label: t.admin.tabJournalists},
		{id: "news", label: t.admin.tabNews},
	];

	return (
		<div className={styles.page}>
			<h1 className={styles.heading}>{t.admin.heading}</h1>

			<div role="tablist" aria-label={t.admin.heading} className={styles.tabs}>
				{tabs.map(({id, label}) => (
					<button
						key={id}
						role="tab"
						type="button"
						id={`admin-tab-${id}`}
						aria-selected={tab === id}
						aria-controls={`admin-panel-${id}`}
						className={`${styles.tab}${tab === id ? ` ${styles.tabActive}` : ""}`}
						onClick={() => setTab(id)}>
						{label}
					</button>
				))}
			</div>

			<div
				role="tabpanel"
				id={`admin-panel-${tab}`}
				aria-labelledby={`admin-tab-${tab}`}>
				{tab === "users" && <UsersTab />}
				{tab === "journalists" && <JournalistsTab />}
				{tab === "news" && <NewsTab />}
			</div>
		</div>
	);
}
