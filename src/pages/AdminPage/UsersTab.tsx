/** Admin: every user with a role selector and a block / unblock button. */
import {useCallback, useState} from "react";
import {useAsyncData} from "../../hooks/useAsyncData";
import {useDebounce} from "../../hooks/useDebounce";
import {useAuth} from "../../hooks/useAuth";
import {useLocale} from "../../i18n/LocaleContext";
import {adminService, type UserPatch} from "../../services/adminService";
import {toAuthCode} from "../../services/apiError";
import {ROLES, type AdminUser, type Role} from "../../schemas";
import {resolveAuthError} from "../../utils/resolveAuthError";
import styles from "./AdminPage.module.css";

export function UsersTab(): React.ReactElement {
	const {t} = useLocale();
	const {user: me} = useAuth();
	const [query, setQuery] = useState("");
	const debounced = useDebounce(query);
	const loader = useCallback(
		() => adminService.listUsers(debounced),
		[debounced],
	);
	const {data, loading, error, setData} = useAsyncData(loader);
	const [message, setMessage] = useState("");

	const change = async (target: AdminUser, patch: UserPatch): Promise<void> => {
		setMessage("");
		try {
			const updated = await adminService.updateUser(target.id, patch);
			setData(
				(current) =>
					current?.map((u) => (u.id === updated.id ? updated : u)) ?? null,
			);
		} catch (err) {
			setMessage(resolveAuthError(toAuthCode(err), t));
		}
	};

	const users = data ?? [];

	return (
		<section aria-label={t.admin.tabUsers}>
			<p className={styles.hint}>{t.admin.users.hint}</p>
			<input
				type="search"
				className={styles.search}
				placeholder={t.admin.users.searchPlaceholder}
				aria-label={t.admin.users.searchPlaceholder}
				value={query}
				onChange={(e) => setQuery(e.target.value)}
				maxLength={100}
			/>

			{message && (
				<p role="alert" className={styles.error}>
					{message}
				</p>
			)}
			{error && (
				<p role="alert" className={styles.error}>
					{t.admin.loadError}
				</p>
			)}
			{!loading && !error && users.length === 0 && (
				<p className={styles.empty}>{t.admin.users.empty}</p>
			)}

			{users.length > 0 && (
				<div className={styles.scroll}>
					<table className={styles.table}>
						<colgroup>
							<col className={styles.colEmail} />
							<col />
							<col className={styles.colRole} />
							<col className={styles.colStatus} />
						</colgroup>
						<thead>
							<tr>
								<th scope="col">{t.admin.users.colEmail}</th>
								<th scope="col">{t.admin.users.colName}</th>
								<th scope="col">{t.admin.users.colRole}</th>
								<th scope="col">{t.admin.users.colStatus}</th>
							</tr>
						</thead>
						<tbody>
							{users.map((u) => {
								const isMe = u.email === me?.username;
								return (
									<tr
										key={u.id}
										className={u.enabled ? undefined : styles.dimmed}>
										<td>
											{u.email}
											{isMe && (
												<span className={styles.you}>
													{" "}
													({t.admin.users.you})
												</span>
											)}
										</td>
										<td>{u.fullName || u.nickname}</td>
										<td>
											<select
												value={u.role}
												disabled={isMe}
												aria-label={`${t.admin.users.colRole}: ${u.email}`}
												className={styles.select}
												onChange={(e) =>
													void change(u, {role: e.target.value as Role})
												}>
												{ROLES.map((role) => (
													<option key={role} value={role}>
														{t.roles[role]}
													</option>
												))}
											</select>
										</td>
										<td>
											<div className={styles.statusCell}>
												<span
													className={`${styles.statusLabel} ${u.enabled ? styles.ok : styles.bad}`}>
													{u.enabled
														? t.admin.users.active
														: t.admin.users.blocked}
												</span>
												<button
													type="button"
													className={styles.smallBtn}
													disabled={isMe}
													onClick={() => void change(u, {enabled: !u.enabled})}>
													{u.enabled
														? t.admin.users.block
														: t.admin.users.unblock}
												</button>
											</div>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}
		</section>
	);
}
