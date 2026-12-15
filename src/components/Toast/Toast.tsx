import {AlertCircle, CheckCircle2, X} from "lucide-react";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./Toast.module.css";

interface ToastProps {
	message: string;
	onClose?: () => void;
	/** Optional variant for error styling. */
	variant?: "success" | "error";
}

/**
 * Slide-in notification. Rendered outside forms so it survives unmount.
 * The icon, the text and the (optional) close button stand in three columns of a grid, and the text is centred
 * between them: a toast without a close button keeps an empty column, so the text is centred just the same.
 */
export function Toast({
	message,
	onClose,
	variant = "success",
}: ToastProps): React.ReactElement {
	const {t} = useLocale();
	const isError = variant === "error";
	const Icon = isError ? AlertCircle : CheckCircle2;

	return (
		<div
			className={`${styles.toast} ${isError ? styles.toastError : ""}`}
			// An error interrupts the reader; a success only informs
			role={isError ? "alert" : "status"}
			aria-live={isError ? "assertive" : "polite"}>
			<Icon size={18} className={styles.icon} aria-hidden="true" />
			<span className={styles.text}>{message}</span>
			{onClose ? (
				<button
					type="button"
					className={styles.closeBtn}
					onClick={onClose}
					aria-label={t.form.closeNotice}>
					<X size={14} aria-hidden="true" />
				</button>
			) : (
				<span className={styles.spacer} aria-hidden="true" />
			)}
		</div>
	);
}
