import {useEditProfileForm} from "../../hooks/useEditProfileForm";
import {NicknameField} from "./NicknameField";
import {ProfilePasswordField} from "./ProfilePasswordField";
import {CurrentPasswordField} from "./CurrentPasswordField";
import {ProfileFormActions} from "./ProfileFormActions";
import {JournalistFields} from "./JournalistFields";
import {useLocale} from "../../i18n/LocaleContext";
import type {User} from "../../schemas";
import type {UpdateUserPayload} from "../../services/authService";
import styles from "./EditProfileForm.module.css";

interface EditProfileFormProps {
	user: User | null;
	onSave: (payload: UpdateUserPayload) => Promise<void | boolean>;
	onCancel: () => void;
	loading: boolean;
}

/** Edit-profile form. Both fields are optional — only changed fields are saved. */
export function EditProfileForm({
	user,
	onSave,
	onCancel,
	loading,
}: EditProfileFormProps): React.ReactElement {
	const {t} = useLocale();
	const {
		form,
		errors,
		isSubmitDisabled,
		avatarPreview,
		avatarError,
		handleAvatarPick,
		handleChange,
		handleSubmit,
	} = useEditProfileForm(user, onSave);
	// A Google account has no password yet: nothing to confirm, the field would only confuse.
	const hasPassword = user?.hasPassword !== false;

	return (
		<form
			className={styles.form}
			onSubmit={(e) => void handleSubmit(e)}
			noValidate
			aria-label={t.editProfile.formLabel}>
			<p className={styles.title}>{t.editProfile.title}</p>

			<NicknameField value={form.nickname} onChange={handleChange} />

			{user?.role === "JOURNALIST" && (
				<JournalistFields
					fullName={form.fullName}
					avatarPreview={avatarPreview}
					avatarError={avatarError}
					onChange={handleChange}
					onAvatarPick={handleAvatarPick}
				/>
			)}

			<ProfilePasswordField
				value={form.password}
				error={errors["password"]}
				label={hasPassword ? undefined : t.editProfile.createPasswordLabel}
				onChange={handleChange}
			/>

			{form.password && hasPassword && (
				<CurrentPasswordField
					value={form.currentPassword}
					onChange={handleChange}
				/>
			)}

			<ProfileFormActions
				loading={loading}
				isDisabled={isSubmitDisabled}
				onCancel={onCancel}
			/>
		</form>
	);
}
