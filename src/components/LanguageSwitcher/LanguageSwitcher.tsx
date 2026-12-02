import {useLocale} from "../../i18n/LocaleContext";
import type {Locale} from "../../i18n/translations";
import styles from "./LanguageSwitcher.module.css";

const LOCALES: {code: Locale; label: string}[] = [
	{code: "uk", label: "UA"},
	{code: "en", label: "EN"},
];

export function LanguageSwitcher(): React.ReactElement {
	const {locale, setLocale} = useLocale();

	return (
		<div role="group" aria-label="Language / Мова" className={styles.group}>
			{LOCALES.map(({code, label}) => (
				<button
					key={code}
					type="button"
					className={styles.btn}
					onClick={() => setLocale(code)}
					aria-pressed={locale === code}
					aria-label={`Switch to ${label}`}
					disabled={locale === code}>
					{label}
				</button>
			))}
		</div>
	);
}
