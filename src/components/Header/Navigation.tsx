/**
 * Main navigation bar.
 *
 * Original route set: Home · Search · Profile
 * Login / Register are NOT shown here — they are accessible via the
 * auth redirect on /profile and the LoginFormFooter links.
 *
 * On a phone the links are hidden behind a burger button. They stay in the page (CSS hides them),
 * so screen readers and tests see the same links in every width.
 */
import {useEffect, useState} from "react";
import {NavLink} from "react-router";
import {Menu, X} from "lucide-react";
import {useAuth} from "../../hooks/useAuth";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./Header.module.css";

export function Navigation(): React.ReactElement {
	const {t} = useLocale();
	const {user} = useAuth();
	const [open, setOpen] = useState(false);

	// Escape closes the opened menu
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent): void => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open]);

	const cls = ({isActive}: {isActive: boolean}): string => {
		const baseClass = styles.navLink ?? "";
		const activeClass = styles.navLinkActive ?? "";
		return isActive ? `${baseClass} ${activeClass}`.trim() : baseClass;
	};
	const close = (): void => setOpen(false);

	return (
		<nav className={styles.nav ?? ""} aria-label={t.nav.mainNav ?? ""}>
			<button
				type="button"
				className={styles.burger}
				aria-expanded={open}
				aria-controls="main-nav-links"
				onClick={() => setOpen((value) => !value)}>
				{open ? (
					<X size={20} aria-hidden="true" />
				) : (
					<Menu size={20} aria-hidden="true" />
				)}
				{open ? t.nav.closeMenu : t.nav.menu}
			</button>
			<div
				id="main-nav-links"
				className={`${styles.navLinks}${open ? ` ${styles.navLinksOpen}` : ""}`}>
				<NavLink to="/" end className={cls} onClick={close}>
					{t.nav.home}
				</NavLink>
				<NavLink to="/search" className={cls} onClick={close}>
					{t.nav.search}
				</NavLink>
				<NavLink to="/profile" className={cls} onClick={close}>
					{t.nav.profile}
				</NavLink>
				{user?.role === "JOURNALIST" && (
					<NavLink
						to="/journalist/new"
						className={(state) => `${cls(state)} ${styles.navLinkWide ?? ""}`}
						onClick={close}>
						{t.nav.createNews}
					</NavLink>
				)}
				{user?.role === "ADMIN" && (
					<NavLink to="/admin" className={cls} onClick={close}>
						{t.nav.admin}
					</NavLink>
				)}
			</div>
		</nav>
	);
}
