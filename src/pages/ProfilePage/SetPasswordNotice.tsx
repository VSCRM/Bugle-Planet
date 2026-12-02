/**
 * Shown on the profile of an account that signed in with Google and has no password yet
 * (`user.hasPassword === false`). It also appears for an account whose old password was removed
 * when the same email was first used with Google. The button opens the edit form, where the
 * password field is labelled "Create a password" and asks for no current password.
 */
import {KeyRound} from "lucide-react";
import {useLocale} from "../../i18n/LocaleContext";
import type {User} from "../../schemas";
import styles from "./SetPasswordNotice.module.css";

interface SetPasswordNoticeProps {
	user: User | null;
	onCreate: () => void;
}

export function SetPasswordNotice({
	user,
	onCreate,
}: SetPasswordNoticeProps): React.ReactElement | null {
	const {t} = useLocale();
	if (user?.hasPassword !== false) return null;

	return (
		<div className={styles.notice} role="status">
			<KeyRound size={20} aria-hidden="true" className={styles.icon} />
			<div className={styles.text}>
				<p className={styles.title}>{t.profile.setPasswordTitle}</p>
				<p className={styles.body}>{t.profile.setPasswordText}</p>
			</div>
			<button type="button" className={styles.btn} onClick={onCreate}>
				{t.profile.setPasswordBtn}
			</button>
		</div>
	);
}
