import {LogOut, Pencil} from "lucide-react";
import {useLocale} from "../../i18n/LocaleContext";
import type {User} from "../../schemas";
import styles from "./ProfileInfo.module.css";

interface ProfileInfoProps {
	user: User | null;
	onEdit: () => void;
	/** When given, the sign-out button is shown beside the edit button. */
	onLogout?: () => void;
}

export function ProfileInfo({
	user,
	onEdit,
	onLogout,
}: ProfileInfoProps): React.ReactElement {
	const {t} = useLocale();
	// A journalist is shown by the full name that is printed under their news
	const heading = user?.fullName || user?.nickname || user?.username;
	const staffRole =
		user?.role === "JOURNALIST" || user?.role === "ADMIN" ? user.role : null;

	return (
		<div className={styles.wrap}>
			{user?.avatar ? (
				<img src={user.avatar} alt="" className={styles.avatarImg} />
			) : (
				<div className={styles.avatar}>
					{user?.nickname?.[0] ?? user?.username?.[0] ?? "?"}
				</div>
			)}
			<div className={styles.details}>
				<h2 className={styles.nickname}>{heading}</h2>
				<p className={styles.username}>@{user?.username}</p>
				{staffRole && <p className={styles.role}>{t.roles[staffRole]}</p>}
			</div>
			<div className={styles.actions}>
				<button type="button" className={styles.editBtn} onClick={onEdit}>
					<Pencil size={14} aria-hidden="true" /> {t.profile.editLabel}
				</button>
				{onLogout && (
					<button type="button" className={styles.logoutBtn} onClick={onLogout}>
						<LogOut size={14} aria-hidden="true" /> {t.profile.logoutBtn}
					</button>
				)}
			</div>
		</div>
	);
}
