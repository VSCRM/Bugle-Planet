/**
 * Page where a journalist writes a news item or changes one of their own.
 * Routes: `/journalist/new` and `/journalist/edit/:id` (JOURNALIST role only).
 */
import {Link, useParams} from "react-router";
import {FormInput} from "../../forms/shared/FormInput";
import {FormError} from "../../forms/shared/FormError";
import {SubmitButton} from "../../forms/shared/SubmitButton";
import formStyles from "../../forms/shared/forms.module.css";
import {RichTextField} from "../../components/RichTextField/RichTextField";
import {ImagePicker} from "../../components/ImagePicker/ImagePicker";
import {Spinner} from "../../components/ui/Spinner";
import {CATEGORIES_UK} from "../../mock/newsData";
import {MIN_LENGTH, useArticleEditor} from "../../hooks/useArticleEditor";
import {useLocale} from "../../i18n/LocaleContext";
import {FIELD_LIMITS} from "../../utils/sanitize";
import styles from "./ArticleEditorPage.module.css";

/** The categories a journalist can choose from ("All" is a filter, not a category). */
const CATEGORY_OPTIONS = CATEGORIES_UK.slice(1);

export function ArticleEditorPage(): React.ReactElement {
	const {t} = useLocale();
	const {id: rawId} = useParams();
	const parsed = rawId === undefined ? undefined : Number(rawId);
	const invalidId = parsed !== undefined && !Number.isInteger(parsed);
	const editor = useArticleEditor(invalidId ? undefined : parsed);
	const {form, image, errors} = editor;

	if (editor.loading) {
		return (
			<div className={styles.center}>
				<Spinner size={36} label={t.home.loading} />
			</div>
		);
	}

	if (invalidId || editor.notFound) {
		return (
			<div className={styles.page}>
				<FormError message={t.editor.notFound} />
				<Link to="/profile">{t.nav.profile}</Link>
			</div>
		);
	}

	const isEdit = parsed !== undefined;

	return (
		<div className={styles.page}>
			<h1 className={styles.heading}>
				{isEdit ? t.editor.editHeading : t.editor.newHeading}
			</h1>

			<form
				onSubmit={(e) => void editor.handleSubmit(e)}
				noValidate
				className={styles.form}>
				<FormError message={editor.submitError} />

				<FormInput
					name="title"
					label={t.editor.titleLabel}
					value={form.title}
					onChange={editor.handleChange}
					error={errors["title"]}
					maxLength={FIELD_LIMITS.title}
					autoComplete="off"
				/>

				<div className={formStyles.field}>
					<label className={formStyles.label} htmlFor="category">
						{t.editor.categoryLabel}
					</label>
					<select
						id="category"
						name="category"
						className={`${formStyles.input}${errors["category"] ? ` ${formStyles.inputError}` : ""}`}
						value={form.category}
						onChange={editor.handleChange}
						aria-invalid={Boolean(errors["category"])}>
						<option value="">{t.editor.categoryPlaceholder}</option>
						{CATEGORY_OPTIONS.map((category) => (
							<option key={category} value={category}>
								{category}
							</option>
						))}
					</select>
					{errors["category"] && (
						<span role="alert" className={formStyles.errorMsg}>
							{errors["category"]}
						</span>
					)}
				</div>

				<div className={formStyles.field}>
					<label className={formStyles.label} htmlFor="excerpt">
						{t.editor.excerptLabel}
					</label>
					<textarea
						id="excerpt"
						name="excerpt"
						rows={3}
						maxLength={FIELD_LIMITS.excerpt}
						className={`${formStyles.input} ${styles.textarea}${errors["excerpt"] ? ` ${formStyles.inputError}` : ""}`}
						value={form.excerpt}
						onChange={editor.handleChange}
						aria-invalid={Boolean(errors["excerpt"])}
						aria-describedby="excerpt-hint"
					/>
					<span id="excerpt-hint" className={styles.hint}>
						{t.editor.excerptHint}{" "}
						{t.editor.counter(form.excerpt.length, FIELD_LIMITS.excerpt)}
						{` (≥ ${MIN_LENGTH.excerpt})`}
					</span>
					{errors["excerpt"] && (
						<span role="alert" className={formStyles.errorMsg}>
							{errors["excerpt"]}
						</span>
					)}
				</div>

				<div className={formStyles.field}>
					<label
						id="content-label"
						className={formStyles.label}
						htmlFor="content">
						{t.editor.contentLabel}
					</label>
					<RichTextField
						id="content"
						labelledBy="content-label"
						value={form.content}
						onChange={editor.handleContentChange}
						maxLength={FIELD_LIMITS.content}
						invalid={Boolean(errors["content"])}
						describedBy="content-hint"
						labels={t.editor.richText}
					/>
					<span id="content-hint" className={styles.hint}>
						{t.editor.contentHint}{" "}
						{t.editor.counter(form.content.length, FIELD_LIMITS.content)}
						{` (≥ ${MIN_LENGTH.content})`}
					</span>
					{errors["content"] && (
						<span role="alert" className={formStyles.errorMsg}>
							{errors["content"]}
						</span>
					)}
				</div>

				<fieldset className={styles.imageBox}>
					<legend className={formStyles.label}>{t.editor.imageLabel}</legend>
					<ImagePicker
						shape="wide"
						preview={image.url}
						chooseLabel={t.editor.imageChoose}
						changeLabel={t.editor.imageChange}
						removeLabel={t.editor.imageRemove}
						crop={{aspect: 16 / 9, outputWidth: 1280}}
						busy={editor.uploading}
						error={editor.imageError}
						onPick={editor.handleImagePick}
						onRemove={editor.handleImageRemove}
					/>

					{image.url && (
						<>
							<label className={styles.rights}>
								<input
									type="checkbox"
									name="rightsConfirmed"
									checked={form.rightsConfirmed}
									onChange={editor.handleChange}
									aria-invalid={Boolean(errors["rightsConfirmed"])}
								/>
								<span>{t.editor.rightsLabel}</span>
							</label>
							{errors["rightsConfirmed"] && (
								<span role="alert" className={formStyles.errorMsg}>
									{errors["rightsConfirmed"]}
								</span>
							)}
						</>
					)}
				</fieldset>

				<div className={styles.actions}>
					<SubmitButton
						flush
						loading={editor.submitting}
						disabled={editor.uploading}
						label={isEdit ? t.editor.saveChanges : t.editor.publish}
						loadingLabel={t.editor.saving}
					/>
					<Link to="/profile" className="btn btn--ghost">
						{t.editor.cancel}
					</Link>
				</div>
			</form>
		</div>
	);
}
