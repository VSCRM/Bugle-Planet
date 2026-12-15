import {Bookmark} from "lucide-react";
import {useProfilePage} from "../../hooks/useProfilePage";
import {useAuth} from "../../hooks/useAuth";
import {useLocale} from "../../i18n/LocaleContext";
import {ProfileInfo} from "./ProfileInfo";
import {MyNewsTable} from "./MyNewsTable";
import {SetPasswordNotice} from "./SetPasswordNotice";
import {EditProfileForm} from "../../forms/EditProfileForm/EditProfileForm";
import {SavedArticlesList} from "./SavedArticlesList";
import {Toast} from "../../components/Toast/Toast";
import styles from "./ProfilePage.module.css";

export function ProfilePage(): React.ReactElement {
	const {savedArticles, unsaveArticle, loading} = useAuth();
	const {t} = useLocale();
	const {
		user,
		editing,
		savedType,
		saveError,
		handleLogout,
		handleSave,
		toggleEditing,
		openEditing,
		closeEditing,
	} = useProfilePage();

	return (
		<>
			{savedType && (
				<Toast message={t.profile.toast[savedType]} onClose={() => {}} />
			)}
			{saveError && (
				<Toast message={saveError} variant="error" onClose={() => {}} />
			)}

			<div className={styles.card}>
				<ProfileInfo
					user={user}
					onEdit={toggleEditing}
					onLogout={handleLogout}
				/>
				{!editing && <SetPasswordNotice user={user} onCreate={openEditing} />}

				{editing && (
					<EditProfileForm
						user={user}
						onSave={handleSave}
						onCancel={closeEditing}
						loading={loading}
					/>
				)}
			</div>

			{user?.role === "JOURNALIST" && <MyNewsTable />}

			<div className={styles.savedSection}>
				<h3 className={styles.savedTitle}>
					<Bookmark size={18} aria-hidden="true" />
					{t.profile.savedHeading(savedArticles.length)}
				</h3>
				<SavedArticlesList articles={savedArticles} onRemove={unsaveArticle} />
			</div>
		</>
	);
}
