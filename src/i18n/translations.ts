/**
 * @module i18n/translations
 *
 * Application translation dictionaries.
 * Both languages must always contain the same set of keys — TypeScript will
 * flag a missing key as a type error because `uk` is typed as `typeof en`.
 */

export const en = {
	// ─── Navigation ─────────────────────────────────────────────────────────────
	nav: {
		home: "News",
		search: "Search",
		profile: "Profile",
		login: "Sign In",
		register: "Sign Up",
		logoAlt: "Bugle Planet — go to home",
		mainNav: "Main navigation",
		admin: "Admin",
		createNews: "Write news",
	},

	// ─── Home page ───────────────────────────────────────────────────────────────
	home: {
		heading: "Kalush News",
		loading: "Loading news…",
		searchPlaceholder: "Search news…",
		searchLabel: "Search by headline or description",
		dateLabel: "Filter by date",
		clearFilters: "Clear",
		categoryNav: "Filter by category",
		allCategories: "All",
		found: "Found:",
		articles: "articles",
		empty: "No articles found. Try a different query.",
		error: "Error: ",
	},

	// ─── Search page ─────────────────────────────────────────────────────────────
	search: {
		inputPlaceholder: "Search news…",
		inputLabel: "Search",
		dateLabel: "Filter by date",
		resetFilters: "Reset",
		foundOf: (count: number, total: number) => `Found: ${count} of ${total}`,
		noResults: "Nothing found. Try a different query.",
	},

	// ─── Sort control ─────────────────────────────────────────────────────────────
	sort: {
		newestFirst: "Newest first",
		oldestFirst: "Oldest first",
		ariaNewest: "Sort from oldest to newest",
		ariaOldest: "Sort from newest to oldest",
	},

	// ─── News card ────────────────────────────────────────────────────────────────
	card: {
		save: "Save",
		saved: "Saved",
		remove: "Remove",
		saveAriaLabel: "Save article",
		removeAriaLabel: "Remove from saved",
	},

	// ─── News detail page ─────────────────────────────────────────────────────────
	detail: {
		loading: "Loading…",
		notFound: "Article not found",
		loadError: "Failed to load article.",
		back: "BACK",
		save: "SAVE",
		saved: "SAVED",
		sourceLabel: "Source",
		readAtSource: "Read the full article at the source",
	},

	// ─── Profile page ─────────────────────────────────────────────────────────────
	profile: {
		heading: "Profile",
		editBtn: "✏️ Edit",
		editLabel: "Edit",
		logoutBtn: "Sign Out",
		savedHeading: (count: number) => `Saved articles (${count})`,
		savedEmpty: "No saved articles. Save interesting news with 🔖",
		removeArticle: (title: string) => `Remove from saved: ${title}`,
		readArticle: (title: string) => `Read article: ${title}`,
		toast: {
			nickname: "Nickname updated successfully",
			password: "Password updated successfully",
			both: "Nickname and password updated successfully",
		},
		setPasswordTitle: "You signed in with Google",
		setPasswordText:
			"Your account has no password yet. Create one to also sign in with your email.",
		setPasswordBtn: "Create password",
	},

	// ─── Edit profile form ────────────────────────────────────────────────────────
	editProfile: {
		formLabel: "Edit profile form",
		title: "Edit profile",
		nicknameLabel: "Nickname",
		passwordLabel: "New password (leave blank to keep current)",
		currentPasswordLabel: "Current password (needed to set a new one)",
		createPasswordLabel: "Create a password",
		saveBtn: "Save",
		cancelBtn: "Cancel",
		placeholder: {
			nickname: "New nickname",
			password: "Leave blank to keep unchanged",
			currentPassword: "Your current password",
		},
	},

	// ─── Auth: login ─────────────────────────────────────────────────────────────
	login: {
		heading: "Sign In",
		emailLabel: "Email",
		passwordLabel: "Password",
		submitBtn: "Sign In",
		loadingBtn: "Loading…",
		forgotPasswordText: "Forgot password?",
		noAccountText: "No account yet?",
		noAccountLink: "Create account",
		resetSuccessMsg: "Password changed successfully! You can now sign in.",
	},

	// ─── Auth: register ───────────────────────────────────────────────────────────
	register: {
		heading: "Register",
		emailLabel: "Email",
		nicknameLabel: "Nickname (optional)",
		passwordLabel: "Password",
		submitBtn: "Create account",
		loadingBtn: "Loading…",
		hasAccountText: "Already have an account?",
		hasAccountLink: "Sign in",
	},

	// ─── Auth: forgot password ────────────────────────────────────────────────────
	forgotPassword: {
		heading: "Forgot password?",
		desc: "Enter your account email — we will send a reset code.",
		emailPlaceholder: "Your email",
		submitBtn: "Send code",
		loadingBtn: "Sending…",
		backToLogin: "Back to sign in",
		codeSentTitle: "Code sent",
		checkEmail: "Check your inbox",
		devCodeTitle: "Developer code",
		codeSentDesc: (email: string) =>
			`Code sent to ${email}. If you don't see it, check Spam.`,
		devCodeDesc:
			"EmailJS is not configured. Use this code for development (set VITE_EMAILJS_* in .env to send real emails):",
		codeValid: "Code valid for 15 minutes.",
		enterCode: "Enter code →",
		copyCode: "Copy code",
	},

	// ─── Auth: reset password ─────────────────────────────────────────────────────
	resetPassword: {
		heading: "New password",
		emailLabel: "Email",
		codeLabel: "Confirmation code",
		codePlaceholder: "6-digit code",
		newPasswordLabel: "New password",
		confirmLabel: "Confirm password",
		submitBtn: "Set password",
		loadingBtn: "Saving…",
		backToLogin: "Back to sign in",
	},

	// ─── Password strength ────────────────────────────────────────────────────────
	passwordStrength: {
		weak: "Weak",
		medium: "Medium",
		strong: "Strong",
		ariaLabel: (level: string) => `Password strength: ${level}`,
	},

	// ─── Shared form ─────────────────────────────────────────────────────────────
	form: {
		showPassword: "Show password",
		hidePassword: "Hide password",
		googleLogin: "Sign in with Google",
		orDivider: "or",
		closeNotice: "Close notification",
	},

	// ─── Validation messages ──────────────────────────────────────────────────────
	validation: {
		required: "Required field",
		invalidEmail: "Invalid email format",
		emailTooLong: "Email is too long",
		minNickname: "Minimum 2 characters",
		maxNickname: "Maximum 32 characters",
		minPassword: "Minimum 8 characters",
		maxPassword: "Maximum 72 characters",
		latinOnly: "Latin characters only (English)",
		noSpaces: "Spaces are not allowed",
		passwordUpper: "At least one uppercase letter required",
		passwordLower: "At least one lowercase letter required",
		passwordDigit: "At least one digit required",
		/** Per-rule labels shown inside PasswordStrengthHint checklist. */
		rules: {
			minLength: "Minimum 8 characters",
			latinOnly: "Latin characters only (English)",
			upperCase: "At least one uppercase letter",
			lowerCase: "At least one lowercase letter",
			digit: "At least one digit",
		},
	},

	// ─── Layout / footer ─────────────────────────────────────────────────────────
	layout: {
		footerTitle: "© 2026 BUGLE PLANET",
		footerSub: "Kalush, Ivano-Frankivsk region • Independent publication",
		city: "Kalush",
	},

	// ─── Article layout ───────────────────────────────────────────────────────────
	article: {
		back: "BACK",
	},
	cropper: {
		title: "Choose the visible part",
		hint: "Drag the picture to move it and use the slider or the mouse wheel to zoom. The frame is what will be shown.",
		frameLabel: "Picture frame: move with the arrow keys",
		zoom: "Zoom",
		loading: "Loading the picture…",
		apply: "Apply",
		cancel: "Cancel",
	},
	// ─── Auth service errors ──────────────────────────────────────────────────────
	auth: {
		fill_all_fields: "Please fill in all fields!",
		user_not_found: "User not found!",
		user_data_error: "User data error.",
		wrong_password: "Incorrect password!",
		internal_error: "Internal error. Please try again.",
		email_password_required: "Email and password are required!",
		email_taken: "This email is already registered!",
		user_not_found_update: "User not found.",
		update_data_error: "Data error.",
		not_authorized: "Not authorized.",
		invalid_email_auth: "Invalid email.",
		account_not_found: "No account found with this email.",
		code_not_found: "Code not found. Please request a new one.",
		invalid_code: "Invalid code.",
		code_expired: "Code expired. Please request a new one.",
		invalid_input: "Invalid input.",
		invalid_credentials: "Incorrect email or password!",
		weak_password: "This password is too weak. Choose a less common one.",
		network_error:
			"Cannot reach the server. Check your connection and try again.",
		unauthorized: "Your session has expired. Please sign in again.",
		forbidden: "You do not have permission to do this.",
		google_unavailable:
			"Google sign-in needs the real backend (VITE_USE_MOCK=false).",
		googleFailed: "Google sign-in failed. Please try again.",
		account_disabled: "This account is blocked. Contact the administrator.",
		cannot_modify_self: "You cannot change your own account here.",
		last_admin: "The last administrator cannot be removed or blocked.",
		article_not_found: "The article was not found.",
		rights_required: "Confirm that you have the right to publish the picture.",
		image_type: "Only JPEG, PNG or WebP pictures are allowed.",
		image_size: "The picture is too large (maximum 8 MB).",
		image_read: "The picture could not be read. Try another file.",
		tooManyAttempts: (minutes: number) =>
			`Too many attempts. Try again in ${minutes} min.`,
	},

	// ─── Roles, authors, cabinets ────────────────────────────────────────────────
	roles: {
		USER: "Reader",
		JOURNALIST: "Journalist",
		ADMIN: "Administrator",
	},

	author: {
		by: "Author",
		photo: "Photo",
		views: "views",
		editorial: "Editorial office",
	},

	journalist: {
		myNewsTitle: "My news",
		createBtn: "Write a news item",
		empty: "You have not published anything yet.",
		colNum: "#",
		colTitle: "Headline",
		colDate: "Published",
		colViews: "Views",
		colActions: "Actions",
		totalNews: (n: number) => `Published: ${n}`,
		totalViews: (n: number) => `Total views: ${n}`,
		viewsNote:
			"Views are real openings of the news page by readers: one per browser session. Your own openings are not counted.",
		edit: "Edit",
		delete: "Delete",
		confirmDelete: (title: string) =>
			`Delete "${title}"? This cannot be undone.`,
		deleted: "The news item was deleted.",
		loadError: "Could not load your news.",
		fullNameLabel: "Full name (shown as the author)",
		fullNamePlaceholder: "Surname Name Patronymic",
		avatarLabel: "Profile photo",
		avatarChoose: "Choose a photo",
		avatarChange: "Change photo",
	},

	editor: {
		newHeading: "New article",
		editHeading: "Edit article",
		titleLabel: "Headline",
		categoryLabel: "Category",
		categoryPlaceholder: "Choose a category",
		excerptLabel: "Short summary",
		excerptHint: "Two or three sentences shown on the cards.",
		contentLabel: "Text",
		contentHint:
			'Separate paragraphs with an empty line. Formatting: ## Heading, **bold**, *italic*, lines starting with "- " make a list.',
		imageLabel: "Picture",
		imageChoose: "Choose a picture",
		imageChange: "Change picture",
		imageRemove: "Remove picture",
		rightsLabel:
			"I confirm that the picture is mine or that I have the right to publish it",
		publish: "Publish",
		saveChanges: "Save changes",
		saving: "Saving…",
		cancel: "Cancel",
		published: "The news item is published.",
		saved: "Changes are saved.",
		notFound: "This article was not found or it is not yours.",
		counter: (n: number, max: number) => `${n}/${max}`,
		errors: {
			titleRequired: "Enter a headline",
			titleShort: "The headline is too short (at least 5 characters)",
			categoryRequired: "Choose a category",
			excerptRequired: "Enter a short summary",
			excerptShort: "The summary is too short (at least 20 characters)",
			contentRequired: "Enter the text",
			contentShort: "The text is too short (at least 100 characters)",
			rightsRequired: "Confirm that you have the right to publish the picture",
		},
	},

	admin: {
		heading: "Administration",
		tabUsers: "Users",
		tabJournalists: "Journalists",
		tabNews: "News",
		loadError: "Could not load the data.",
		saveError: "The change was not saved.",
		users: {
			searchPlaceholder: "Search by email or name…",
			colEmail: "Email",
			colName: "Name",
			colRole: "Role",
			colStatus: "Status",
			active: "Active",
			blocked: "Blocked",
			block: "Block",
			unblock: "Unblock",
			you: "you",
			empty: "No users found.",
			hint: "A new journalist is a registered user whose role you change to Journalist.",
		},
		stats: {
			colNum: "#",
			colJournalist: "Journalist",
			colEmail: "Email",
			colNews: "News",
			colViews: "Views",
			colLast: "Last publication",
			colTitle: "Headline",
			colDate: "Published",
			expand: "Show headlines",
			collapse: "Hide headlines",
			noNews: "No news yet.",
			empty: "There are no journalists yet. Give a user the Journalist role.",
			totals: (journalists: number, news: number, views: number) =>
				`Journalists: ${journalists} · News: ${news} · Views: ${views}`,
			exportCsv: "Download CSV",
			exportXlsx: "Download Excel",
			exportFailed: "The file could not be created.",
			sheetSummary: "Journalists",
			sheetNews: "News",
			colLink: "Link",
			viewsNote:
				"Views are real openings of the news page by readers: one per browser session. Openings by the author and by administrators are not counted.",
		},
		news: {
			colNum: "#",
			colTitle: "Headline",
			colAuthor: "Author",
			colDate: "Date",
			colViews: "Views",
			delete: "Delete",
			confirmDelete: (title: string) =>
				`Remove "${title}" from the site? This cannot be undone.`,
			deleted: "The news item was removed.",
			empty: "There are no news items.",
			hint: "Moderation: remove a news item that breaks the rules.",
		},
	},

	// ─── Google sign-in landing page ──────────────────────────────────────────────
	oauth: {
		heading: "Signing in with Google",
		signingIn: "Signing you in…",
		failed: "Google sign-in failed. Please try again.",
		backToLogin: "Back to sign in",
	},
};

/** Ukrainian translation — must mirror the shape of `en`. */
export const uk: typeof en = {
	nav: {
		home: "Новини",
		search: "Пошук",
		profile: "Профіль",
		login: "Увійти",
		register: "Реєстрація",
		logoAlt: "Bugle Planet — повернутись на головну",
		mainNav: "Основна навігація",
		admin: "Адмін",
		createNews: "Написати новину",
	},
	home: {
		heading: "Новини Калуша",
		loading: "Завантаження новин…",
		searchPlaceholder: "Пошук новин…",
		searchLabel: "Пошук за заголовком або описом",
		dateLabel: "Фільтр за датою",
		clearFilters: "Очистити",
		categoryNav: "Фільтр за категоріями",
		allCategories: "Всі",
		found: "Знайдено:",
		articles: "статей",
		empty: "Статей не знайдено. Спробуйте інший запит.",
		error: "Помилка: ",
	},
	search: {
		inputPlaceholder: "Пошук новин…",
		inputLabel: "Пошук",
		dateLabel: "Фільтр за датою",
		resetFilters: "Скинути",
		foundOf: (count: number, total: number) => `Знайдено: ${count} з ${total}`,
		noResults: "Нічого не знайдено. Спробуй інший запит.",
	},
	sort: {
		newestFirst: "Нові спочатку",
		oldestFirst: "Старі спочатку",
		ariaNewest: "Сортувати від старих до нових",
		ariaOldest: "Сортувати від нових до старих",
	},
	card: {
		save: "Зберегти",
		saved: "Збережено",
		remove: "Видалити",
		saveAriaLabel: "Зберегти статтю",
		removeAriaLabel: "Видалити зі збережених",
	},
	detail: {
		loading: "Завантаження…",
		notFound: "Новину не знайдено",
		loadError: "Не вдалося завантажити статтю.",
		back: "НАЗАД",
		save: "ЗБЕРЕГТИ",
		saved: "ЗБЕРЕЖЕНО",
		sourceLabel: "Джерело",
		readAtSource: "Читати повністю на сайті джерела",
	},
	profile: {
		heading: "Профіль",
		editBtn: "✏️ Редагувати",
		editLabel: "Редагувати",
		logoutBtn: "Вийти",
		savedHeading: (count: number) => `Збережені статті (${count})`,
		savedEmpty:
			"Збережених статей ще немає. Знайдіть цікаву новину та натисніть 🔖",
		removeArticle: (title: string) => `Видалити зі збережених: ${title}`,
		readArticle: (title: string) => `Читати статтю: ${title}`,
		toast: {
			nickname: "Нікнейм успішно змінено",
			password: "Пароль успішно змінено",
			both: "Нікнейм та пароль успішно змінено",
		},
		setPasswordTitle: "Ви увійшли через Google",
		setPasswordText:
			"У вашого акаунта ще немає пароля. Створіть його, щоб входити також за email.",
		setPasswordBtn: "Створити пароль",
	},
	editProfile: {
		formLabel: "Форма редагування профілю",
		title: "Редагування профілю",
		nicknameLabel: "Нікнейм",
		passwordLabel: "Новий пароль (залиш порожнім, щоб не змінювати)",
		currentPasswordLabel: "Поточний пароль (потрібен, щоб задати новий)",
		createPasswordLabel: "Створити пароль",
		saveBtn: "Зберегти",
		cancelBtn: "Скасувати",
		placeholder: {
			nickname: "Новий нікнейм",
			password: "Залиш порожнім, щоб не змінювати",
			currentPassword: "Ваш поточний пароль",
		},
	},
	login: {
		heading: "Вхід",
		emailLabel: "Email",
		passwordLabel: "Пароль",
		submitBtn: "Увійти",
		loadingBtn: "Завантаження…",
		forgotPasswordText: "Забули пароль?",
		noAccountText: "Ще немає акаунту?",
		noAccountLink: "Створити акаунт",
		resetSuccessMsg: "Пароль успішно змінено! Тепер ви можете увійти.",
	},
	register: {
		heading: "Реєстрація",
		emailLabel: "Email",
		nicknameLabel: "Нікнейм (необов'язково)",
		passwordLabel: "Пароль",
		submitBtn: "Зареєструватись",
		loadingBtn: "Завантаження…",
		hasAccountText: "Вже є акаунт?",
		hasAccountLink: "Увійти",
	},
	forgotPassword: {
		heading: "Забули пароль?",
		desc: "Введіть email вашого акаунту — ми надішлемо код для скидання пароля.",
		emailPlaceholder: "Ваш email",
		submitBtn: "Надіслати код",
		loadingBtn: "Надсилаємо…",
		backToLogin: "Назад до входу",
		codeSentTitle: "Код надіслано",
		checkEmail: "Перевірте пошту",
		devCodeTitle: "Код для розробника",
		codeSentDesc: (email: string) =>
			`Код надіслано на ${email}. Якщо листа немає — перевірте папку «Спам».`,
		devCodeDesc:
			"EmailJS не налаштований. Використай цей код для розробки (налаштуй VITE_EMAILJS_* у .env, щоб надсилати справжні листи):",
		codeValid: "Код дійсний 15 хвилин.",
		enterCode: "Ввести код →",
		copyCode: "Скопіювати код",
	},
	resetPassword: {
		heading: "Новий пароль",
		emailLabel: "Email",
		codeLabel: "Код підтвердження",
		codePlaceholder: "6-значний код",
		newPasswordLabel: "Новий пароль",
		confirmLabel: "Підтвердити пароль",
		submitBtn: "Встановити пароль",
		loadingBtn: "Збереження…",
		backToLogin: "Назад до входу",
	},
	passwordStrength: {
		weak: "Слабкий",
		medium: "Середній",
		strong: "Надійний",
		ariaLabel: (level: string) => `Надійність пароля: ${level}`,
	},
	form: {
		showPassword: "Показати пароль",
		hidePassword: "Приховати пароль",
		googleLogin: "Увійти через Google",
		orDivider: "або",
		closeNotice: "Закрити повідомлення",
	},
	validation: {
		required: "Обов'язкове поле",
		invalidEmail: "Невірний формат email",
		emailTooLong: "Email занадто довгий",
		minNickname: "Мінімум 2 символи",
		maxNickname: "Максимум 32 символи",
		minPassword: "Мінімум 8 символів",
		maxPassword: "Максимум 72 символи",
		latinOnly: "Лише латинські символи (англійська)",
		noSpaces: "Пробіли заборонені",
		passwordUpper: "Потрібна хоча б одна велика літера",
		passwordLower: "Потрібна хоча б одна мала літера",
		passwordDigit: "Потрібна хоча б одна цифра",
		rules: {
			minLength: "Мінімум 8 символів",
			latinOnly: "Лише латинські символи (англ)",
			upperCase: "Хоча б одна велика літера",
			lowerCase: "Хоча б одна мала літера",
			digit: "Хоча б одна цифра",
		},
	},
	layout: {
		footerTitle: "© 2026 BUGLE PLANET",
		footerSub: "Калуш, Івано-Франківська обл. • Незалежне видання",
		city: "Калуш",
	},
	article: {
		back: "НАЗАД",
	},
	cropper: {
		title: "Оберіть видиму частину",
		hint: "Перетягуйте зображення, щоб пересунути його, і змінюйте масштаб повзунком або коліщатком миші. Показано буде те, що всередині рамки.",
		frameLabel: "Рамка зображення: рухайте стрілками клавіатури",
		zoom: "Масштаб",
		loading: "Завантаження зображення…",
		apply: "Застосувати",
		cancel: "Скасувати",
	},
	auth: {
		fill_all_fields: "Будь ласка, заповніть усі поля!",
		user_not_found: "Користувача не існує!",
		user_data_error: "Помилка даних користувача.",
		wrong_password: "Невірний пароль!",
		internal_error: "Внутрішня помилка. Спробуйте ще раз.",
		email_password_required: "Email та пароль є обов'язковими!",
		email_taken: "Цей email вже зайнятий!",
		user_not_found_update: "Користувача не знайдено.",
		update_data_error: "Помилка даних.",
		not_authorized: "Не авторизовано.",
		invalid_email_auth: "Невірний email.",
		account_not_found: "Акаунт з таким email не знайдено.",
		code_not_found: "Код не знайдено. Запросіть новий.",
		invalid_code: "Невірний код.",
		code_expired: "Код прострочено. Запросіть новий.",
		invalid_input: "Некоректні дані.",
		invalid_credentials: "Невірний email або пароль!",
		weak_password: "Цей пароль занадто простий. Оберіть менш поширений.",
		network_error:
			"Не вдалося з'єднатися із сервером. Перевірте підключення і спробуйте ще раз.",
		unauthorized: "Сесія завершилась. Увійдіть знову.",
		forbidden: "У вас немає прав на цю дію.",
		google_unavailable:
			"Вхід через Google потребує справжнього бекенду (VITE_USE_MOCK=false).",
		googleFailed: "Не вдалося увійти через Google. Спробуйте ще раз.",
		account_disabled: "Цей акаунт заблоковано. Зверніться до адміністратора.",
		cannot_modify_self: "Тут не можна змінювати власний акаунт.",
		last_admin: "Останнього адміністратора не можна видалити чи заблокувати.",
		article_not_found: "Новину не знайдено.",
		rights_required: "Підтвердіть, що маєте право публікувати зображення.",
		image_type: "Дозволені лише зображення JPEG, PNG або WebP.",
		image_size: "Зображення завелике (максимум 8 МБ).",
		image_read: "Не вдалося прочитати зображення. Спробуйте інший файл.",
		tooManyAttempts: (minutes: number) =>
			`Забагато спроб. Спробуйте через ${minutes} хв.`,
	},

	roles: {
		USER: "Читач",
		JOURNALIST: "Журналіст",
		ADMIN: "Адміністратор",
	},

	author: {
		by: "Автор",
		photo: "Фото",
		views: "переглядів",
		editorial: "Редакція",
	},

	journalist: {
		myNewsTitle: "Мої новини",
		createBtn: "Написати новину",
		empty: "Ви ще не опублікували жодної новини.",
		colNum: "№",
		colTitle: "Заголовок",
		colDate: "Опубліковано",
		colViews: "Перегляди",
		colActions: "Дії",
		totalNews: (n: number) => `Опубліковано: ${n}`,
		totalViews: (n: number) => `Усього переглядів: ${n}`,
		viewsNote:
			"Перегляди — це справжні відкриття сторінки новини читачами: один раз за сеанс браузера. Ваші власні відкриття не враховуються.",
		edit: "Редагувати",
		delete: "Видалити",
		confirmDelete: (title: string) =>
			`Видалити «${title}»? Цю дію не можна скасувати.`,
		deleted: "Новину видалено.",
		loadError: "Не вдалося завантажити ваші новини.",
		fullNameLabel: "ПІБ (відображається як автор)",
		fullNamePlaceholder: "Прізвище Ім'я По батькові",
		avatarLabel: "Фото профілю",
		avatarChoose: "Обрати фото",
		avatarChange: "Змінити фото",
	},

	editor: {
		newHeading: "Нова новина",
		editHeading: "Редагування новини",
		titleLabel: "Заголовок",
		categoryLabel: "Категорія",
		categoryPlaceholder: "Оберіть категорію",
		excerptLabel: "Короткий опис",
		excerptHint: "Два-три речення, що показуються на картках.",
		contentLabel: "Текст",
		contentHint:
			"Абзаци розділяйте порожнім рядком. Розмітка: ## Підзаголовок, **жирний**, *курсив*, рядки з «- » — список.",
		imageLabel: "Зображення",
		imageChoose: "Обрати зображення",
		imageChange: "Замінити зображення",
		imageRemove: "Прибрати зображення",
		rightsLabel:
			"Підтверджую, що зображення моє або я маю право його публікувати",
		publish: "Опублікувати",
		saveChanges: "Зберегти зміни",
		saving: "Збереження…",
		cancel: "Скасувати",
		published: "Новину опубліковано.",
		saved: "Зміни збережено.",
		notFound: "Цю новину не знайдено, або вона не ваша.",
		counter: (n: number, max: number) => `${n}/${max}`,
		errors: {
			titleRequired: "Введіть заголовок",
			titleShort: "Заголовок закороткий (мінімум 5 символів)",
			categoryRequired: "Оберіть категорію",
			excerptRequired: "Введіть короткий опис",
			excerptShort: "Опис закороткий (мінімум 20 символів)",
			contentRequired: "Введіть текст",
			contentShort: "Текст закороткий (мінімум 100 символів)",
			rightsRequired: "Підтвердіть право на публікацію зображення",
		},
	},

	admin: {
		heading: "Адміністрування",
		tabUsers: "Користувачі",
		tabJournalists: "Журналісти",
		tabNews: "Новини",
		loadError: "Не вдалося завантажити дані.",
		saveError: "Зміну не збережено.",
		users: {
			searchPlaceholder: "Пошук за email або іменем…",
			colEmail: "Email",
			colName: "Ім'я",
			colRole: "Роль",
			colStatus: "Статус",
			active: "Активний",
			blocked: "Заблокований",
			block: "Заблокувати",
			unblock: "Розблокувати",
			you: "ви",
			empty: "Користувачів не знайдено.",
			hint: "Новий журналіст — це зареєстрований користувач, якому ви змінюєте роль на «Журналіст».",
		},
		stats: {
			colNum: "№",
			colJournalist: "Журналіст",
			colEmail: "Email",
			colNews: "Новин",
			colViews: "Перегляди",
			colLast: "Остання публікація",
			colTitle: "Заголовок",
			colDate: "Опубліковано",
			expand: "Показати заголовки",
			collapse: "Сховати заголовки",
			noNews: "Новин ще немає.",
			empty: "Журналістів ще немає. Надайте користувачу роль «Журналіст».",
			totals: (journalists: number, news: number, views: number) =>
				`Журналістів: ${journalists} · Новин: ${news} · Переглядів: ${views}`,
			exportCsv: "Завантажити CSV",
			exportXlsx: "Завантажити Excel",
			exportFailed: "Не вдалося створити файл.",
			sheetSummary: "Журналісти",
			sheetNews: "Новини",
			colLink: "Посилання",
			viewsNote:
				"Перегляди — це справжні відкриття сторінки новини читачами: один раз за сеанс браузера. Відкриття автором і адміністратором не враховуються.",
		},
		news: {
			colNum: "№",
			colTitle: "Заголовок",
			colAuthor: "Автор",
			colDate: "Дата",
			colViews: "Перегляди",
			delete: "Видалити",
			confirmDelete: (title: string) =>
				`Прибрати «${title}» з сайту? Цю дію не можна скасувати.`,
			deleted: "Новину прибрано.",
			empty: "Новин немає.",
			hint: "Модерація: приберіть новину, яка порушує правила.",
		},
	},

	oauth: {
		heading: "Вхід через Google",
		signingIn: "Виконуємо вхід…",
		failed: "Не вдалося увійти через Google. Спробуйте ще раз.",
		backToLogin: "Назад до входу",
	},
};

/** All supported locale codes. */
export type Locale = "en" | "uk";

/** Map of locale → translation dictionary. */
export const TRANSLATIONS: Record<Locale, typeof en> = {en, uk};

/** The localStorage key used to persist the user's language choice. */
export const LOCALE_STORAGE_KEY = "bp_locale";

/** Default locale used when nothing is stored. */
export const DEFAULT_LOCALE: Locale = "uk";
