/**
 * Drives the edit-profile form.
 *
 * Password is optional — leaving it empty keeps the current password.
 * When a new password is typed, the current one can be entered too: the backend
 * requires it for accounts that already have a password.
 * Validates the password field on every keystroke so the strength hint
 * and error message update in real time.
 */
import {useEffect, useState} from "react";
import {useValidation} from "./useValidation";
import {useLocale} from "../i18n/LocaleContext";
import {resolveAuthError} from "../utils/resolveAuthError";
import {ImageError, validateImageFile} from "../utils/prepareImage";
import type {User} from "../schemas";
import type {UpdateUserPayload} from "../services/authService";

/** Return type exposed to the EditProfileForm component. */
export interface UseEditProfileFormResult {
	form: {
		nickname: string;
		password: string;
		currentPassword: string;
		fullName: string;
	};
	/** Address of the photo to show: the newly chosen one, otherwise the saved one. */
	avatarPreview: string | undefined;
	avatarError: string;
	handleAvatarPick: (file: File) => void;
	errors: Record<string, string>;
	isSubmitDisabled: boolean;
	handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

export function useEditProfileForm(
	user: User | null,
	/** Resolves `false` when saving failed, so the typed passwords are kept for a retry. */
	onSave: (payload: UpdateUserPayload) => Promise<void | boolean>,
): UseEditProfileFormResult {
	const {t} = useLocale();
	const [form, setForm] = useState({
		nickname: user?.nickname ?? "",
		password: "",
		currentPassword: "",
		fullName: user?.fullName ?? "",
	});
	const [avatarFile, setAvatarFile] = useState<File | null>(null);
	const [avatarPreview, setAvatarPreview] = useState<string | undefined>(
		user?.avatar,
	);
	const [avatarError, setAvatarError] = useState("");

	// The local preview address must be released, otherwise the browser keeps the picture in memory
	useEffect(() => {
		return () => {
			if (avatarPreview?.startsWith("blob:"))
				URL.revokeObjectURL(avatarPreview);
		};
	}, [avatarPreview]);

	const handleAvatarPick = (file: File): void => {
		try {
			validateImageFile(file);
		} catch (err) {
			setAvatarError(
				resolveAuthError(
					err instanceof ImageError ? err.code : "image_read",
					t,
				),
			);
			return;
		}
		setAvatarError("");
		setAvatarFile(file);
		setAvatarPreview(URL.createObjectURL(file));
	};

	/** Validates only the password field (nickname has no strict rules here). */
	const {errors, validate} = useValidation(["password"]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
		const {name, value} = e.target;
		setForm((prev) => ({...prev, [name]: value}));
		// Real-time password validation on every keystroke.
		if (name === "password") validate("password", value);
	};

	const handleSubmit = async (
		e: React.FormEvent<HTMLFormElement>,
	): Promise<void> => {
		e.preventDefault();

		// Re-validate before submit (handles copy-paste bypass).
		const passwordError = form.password
			? validate("password", form.password)
			: "";
		if (passwordError) return;

		// Build patch with only what actually changed.
		const payload: UpdateUserPayload = {};
		if (form.nickname && form.nickname !== user?.nickname) {
			payload.nickname = form.nickname;
		}
		if (form.password) {
			payload.password = form.password;
			if (form.currentPassword) payload.currentPassword = form.currentPassword;
		}
		// ПІБ and photo exist for journalists only
		if (user?.role === "JOURNALIST") {
			if (form.fullName.trim() !== (user.fullName ?? "")) {
				payload.fullName = form.fullName.trim();
			}
			if (avatarFile) payload.avatarFile = avatarFile;
		}

		if (!Object.keys(payload).length) return;

		const saved = await onSave(payload);

		// Clear the passwords after a successful save (kept when it failed, e.g. wrong current password).
		if (saved !== false) {
			setForm((prev) => ({...prev, password: "", currentPassword: ""}));
			setAvatarFile(null);
		}
	};

	return {
		form,
		errors,
		isSubmitDisabled: Boolean(errors["password"]),
		avatarPreview,
		avatarError,
		handleAvatarPick,
		handleChange,
		handleSubmit,
	};
}
