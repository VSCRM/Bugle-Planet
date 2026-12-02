/**
 * Extra profile fields that only a journalist has: the full name (ПІБ) printed as the author of their
 * news, and the profile photo shown next to it.
 */
import type {ChangeEvent} from "react";
import {FormInput} from "../shared/FormInput";
import {ImagePicker} from "../../components/ImagePicker/ImagePicker";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./EditProfileForm.module.css";

interface JournalistFieldsProps {
	fullName: string;
	avatarPreview: string | undefined;
	avatarError: string;
	onChange: (e: ChangeEvent<HTMLInputElement>) => void;
	onAvatarPick: (file: File) => void;
}

export function JournalistFields({
	fullName,
	avatarPreview,
	avatarError,
	onChange,
	onAvatarPick,
}: JournalistFieldsProps): React.ReactElement {
	const {t} = useLocale();
	return (
		<>
			<FormInput
				name="fullName"
				label={t.journalist.fullNameLabel}
				placeholder={t.journalist.fullNamePlaceholder}
				value={fullName}
				onChange={onChange}
				maxLength={120}
				autoComplete="name"
			/>
			<div className={styles.photoField}>
				<span className={styles.photoLabel}>{t.journalist.avatarLabel}</span>
				<ImagePicker
					shape="round"
					preview={avatarPreview}
					chooseLabel={t.journalist.avatarChoose}
					changeLabel={t.journalist.avatarChange}
					crop={{aspect: 1, outputWidth: 256, round: true}}
					error={avatarError}
					onPick={onAvatarPick}
				/>
			</div>
		</>
	);
}
