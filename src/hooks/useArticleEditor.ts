/**
 * State and rules of the news editor (create a new article, or change one of your own).
 *
 * Rules enforced here (the backend checks them again):
 *  • headline 5–150, summary 20–300, text 100–20 000 characters, a category from the fixed list;
 *  • a picture needs the journalist's confirmation of the rights — so nobody publishes somebody
 *    else's photo by accident. No author name is asked: the article is signed with the name of the
 *    logged-in journalist automatically.
 */
import {
	useCallback,
	useEffect,
	useMemo,
	useState,
	type ChangeEvent,
	type FormEvent,
} from "react";
import {useNavigate} from "react-router";
import {useLocale} from "../i18n/LocaleContext";
import {imageService} from "../services/imageService";
import {journalistService} from "../services/journalistService";
import {toAuthCode} from "../services/apiError";
import {ImageError, validateImageFile} from "../utils/prepareImage";
import {resolveAuthError} from "../utils/resolveAuthError";
import {FIELD_LIMITS, sanitizeMultiline, sanitizeText} from "../utils/sanitize";
import type {ArticleInput} from "../schemas";

export interface EditorForm {
	title: string;
	category: string;
	excerpt: string;
	content: string;
	imageCredit: string;
	rightsConfirmed: boolean;
}

interface EditorImage {
	url?: string | undefined;
	id?: string | undefined;
}

const EMPTY_FORM: EditorForm = {
	title: "",
	category: "",
	excerpt: "",
	content: "",
	imageCredit: "",
	rightsConfirmed: false,
};

type EditorErrorCode = keyof ReturnType<
	typeof useLocale
>["t"]["editor"]["errors"];

export const MIN_LENGTH = {title: 5, excerpt: 20, content: 100} as const;

export interface UseArticleEditorResult {
	form: EditorForm;
	image: EditorImage;
	errors: Record<string, string>;
	imageError: string;
	submitError: string;
	loading: boolean;
	notFound: boolean;
	uploading: boolean;
	submitting: boolean;
	handleChange: (
		e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
	) => void;
	/** The text field is a rich editor, so it reports its value directly instead of through an input event. */
	handleContentChange: (content: string) => void;
	handleImagePick: (file: File) => void;
	handleImageRemove: () => void;
	handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

/** @param id - id of the article to change; omitted when a new one is written. */
export function useArticleEditor(id?: number): UseArticleEditorResult {
	const {t} = useLocale();
	const navigate = useNavigate();
	const [form, setForm] = useState<EditorForm>(EMPTY_FORM);
	const [image, setImage] = useState<EditorImage>({});
	// Only the error CODES are kept; the text is looked up on every render, so it follows the language
	const [errorCodes, setErrorCodes] = useState<Record<string, EditorErrorCode>>(
		{},
	);
	const [imageError, setImageError] = useState("");
	const [submitError, setSubmitError] = useState("");
	const [loading, setLoading] = useState(id !== undefined);
	const [notFound, setNotFound] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [submitting, setSubmitting] = useState(false);

	// Load the article that is being changed
	useEffect(() => {
		if (id === undefined) return;
		let outdated = false;
		void journalistService.getMine(id).then((article) => {
			if (outdated) return;
			if (!article) {
				setNotFound(true);
			} else {
				setForm({
					title: article.title,
					category: article.category,
					excerpt: article.excerpt,
					content: article.content,
					imageCredit: article.imageCredit ?? "",
					// A picture that is already published had its rights confirmed when it was added
					rightsConfirmed: Boolean(article.image),
				});
				setImage({url: article.image, id: article.imageId});
			}
			setLoading(false);
		});
		return () => {
			outdated = true;
		};
	}, [id]);

	const handleChange = useCallback(
		(
			e: ChangeEvent<
				HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
			>,
		): void => {
			const target = e.target;
			const value =
				target instanceof HTMLInputElement && target.type === "checkbox"
					? target.checked
					: target.value;
			setForm((previous) => ({...previous, [target.name]: value}));
			setErrorCodes((previous) => {
				if (!previous[target.name]) return previous;
				const {[target.name]: _removed, ...rest} = previous;
				void _removed;
				return rest;
			});
		},
		[],
	);

	const handleContentChange = useCallback((content: string): void => {
		setForm((previous) =>
			previous.content === content ? previous : {...previous, content},
		);
		setErrorCodes((previous) => {
			if (!previous["content"]) return previous;
			const {content: _removed, ...rest} = previous;
			void _removed;
			return rest;
		});
	}, []);

	const handleImagePick = (file: File): void => {
		setImageError("");
		try {
			validateImageFile(file);
		} catch (err) {
			setImageError(
				resolveAuthError(
					err instanceof ImageError ? err.code : "image_read",
					t,
				),
			);
			return;
		}
		setUploading(true);
		imageService
			.upload(file, "article")
			.then((uploaded) => {
				setImage({url: uploaded.url, id: uploaded.id});
				// A new picture needs a fresh confirmation and does not inherit the old picture's credit
				setForm((previous) => ({
					...previous,
					imageCredit: "",
					rightsConfirmed: false,
				}));
			})
			.catch((err: unknown) => {
				setImageError(
					resolveAuthError(
						err instanceof ImageError ? err.code : toAuthCode(err),
						t,
					),
				);
			})
			.finally(() => setUploading(false));
	};

	const handleImageRemove = (): void => {
		setImage({});
		setForm((previous) => ({
			...previous,
			imageCredit: "",
			rightsConfirmed: false,
		}));
	};

	const errors = useMemo<Record<string, string>>(
		() =>
			Object.fromEntries(
				Object.entries(errorCodes).map(([field, code]) => [
					field,
					t.editor.errors[code],
				]),
			),
		[errorCodes, t],
	);

	const validate = (): Record<string, EditorErrorCode> => {
		const found: Record<string, EditorErrorCode> = {};
		const title = form.title.trim();
		const excerpt = form.excerpt.trim();
		const content = form.content.trim();

		if (!title) found["title"] = "titleRequired";
		else if (title.length < MIN_LENGTH.title) found["title"] = "titleShort";
		if (!form.category) found["category"] = "categoryRequired";
		if (!excerpt) found["excerpt"] = "excerptRequired";
		else if (excerpt.length < MIN_LENGTH.excerpt)
			found["excerpt"] = "excerptShort";
		if (!content) found["content"] = "contentRequired";
		else if (content.length < MIN_LENGTH.content)
			found["content"] = "contentShort";
		if (image.url && !form.rightsConfirmed)
			found["rightsConfirmed"] = "rightsRequired";
		return found;
	};

	const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
		e.preventDefault();
		setSubmitError("");
		const found = validate();
		setErrorCodes(found);
		if (Object.keys(found).length > 0) return;

		const hasImage = Boolean(image.url);
		const input: ArticleInput = {
			title: sanitizeText(form.title, FIELD_LIMITS.title),
			category: form.category,
			excerpt: sanitizeText(form.excerpt, FIELD_LIMITS.excerpt),
			content: sanitizeMultiline(form.content, FIELD_LIMITS.content),
			image: image.url,
			imageId: image.id,
			imageCredit:
				hasImage && form.imageCredit.trim()
					? sanitizeText(form.imageCredit, FIELD_LIMITS.imageCredit)
					: undefined,
			rightsConfirmed: hasImage && form.rightsConfirmed,
		};

		setSubmitting(true);
		try {
			if (id === undefined) await journalistService.create(input);
			else await journalistService.update(id, input);
			void navigate("/profile");
		} catch (err) {
			setSubmitError(resolveAuthError(toAuthCode(err), t));
			setSubmitting(false);
		}
	};

	return {
		form,
		image,
		errors,
		imageError,
		submitError,
		loading,
		notFound,
		uploading,
		submitting,
		handleChange,
		handleContentChange,
		handleImagePick,
		handleImageRemove,
		handleSubmit,
	};
}
