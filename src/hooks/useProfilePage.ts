import {useState, useEffect, useRef} from "react";
import {useNavigate} from "react-router";
import {useAuth} from "./useAuth";
import {useEditProfileForm} from "./useEditProfileForm";
import {useLocale} from "../i18n/LocaleContext";
import {resolveAuthError} from "../utils/resolveAuthError";
import type {UpdateUserPayload} from "../services/authService";

export function useProfilePage() {
	const {user, logout, updateUser, loading} = useAuth();
	const navigate = useNavigate();
	const {t} = useLocale();
	const [editing, setEditing] = useState(false);
	const [saveError, setSaveError] = useState("");
	const [savedType, setSavedType] = useState<
		"nickname" | "password" | "both" | null
	>(null);
	const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
		};
	}, []);

	const handleLogout = (): void => {
		logout();
		void navigate("/");
	};

	/**
	 * Persist profile changes and show a success toast for 3.5 s.
	 * Resolves `false` on failure so the form keeps what the user typed.
	 */
	const handleSave = async (payload: UpdateUserPayload): Promise<boolean> => {
		setSaveError("");
		try {
			const result = await updateUser(payload);
			// authService reports failures as {success: false, message: <code>}, it does not throw
			if (!result.success) {
				setSaveError(resolveAuthError(result.message, t));
				return false;
			}
		} catch (err) {
			setSaveError(
				resolveAuthError((err as Error)?.message ?? "internal_error", t),
			);
			return false;
		}

		if (payload.nickname && payload.password) setSavedType("both");
		else if (payload.nickname) setSavedType("nickname");
		else setSavedType("password");

		setEditing(false);

		if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
		toastTimerRef.current = setTimeout(() => {
			setSavedType(null);
			toastTimerRef.current = null;
		}, 3500);
		return true;
	};

	const editForm = useEditProfileForm(user, handleSave);

	const toggleEditing = (): void => setEditing((prev) => !prev);
	const openEditing = (): void => setEditing(true);
	const closeEditing = (): void => setEditing(false);

	return {
		user,
		loading,
		editing,
		savedType,
		saveError,
		handleLogout,
		handleSave,
		toggleEditing,
		openEditing,
		closeEditing,
		editForm,
	};
}
