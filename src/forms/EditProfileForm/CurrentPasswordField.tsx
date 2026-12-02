/**
 * "Current password" field of the edit-profile form.
 *
 * Shown only while a new password is typed. The backend requires the old password before it
 * changes an existing one, so a stolen login token alone cannot take over the account.
 * (A Google-only account has no password yet and may leave it empty.)
 */
import type {ChangeEvent} from "react";
import {PasswordInput} from "../shared/PasswordInput";
import {useLocale} from "../../i18n/LocaleContext";

interface CurrentPasswordFieldProps {
	value: string;
	onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function CurrentPasswordField({
	value,
	onChange,
}: CurrentPasswordFieldProps): React.ReactElement {
	const {t} = useLocale();
	return (
		<PasswordInput
			name="currentPassword"
			placeholder={t.editProfile.placeholder.currentPassword}
			label={t.editProfile.currentPasswordLabel}
			value={value}
			onChange={onChange}
			autoComplete="current-password"
		/>
	);
}
