import {useState, type FormEvent} from "react";
import {useNavigate, useLocation, useSearchParams} from "react-router";
import config from "../config";
import {useAuth} from "./useAuth";
import {useLocale} from "../i18n/LocaleContext";
import {resolveAuthError} from "../utils/resolveAuthError";

export interface UseLoginFormResult {
	email: string;
	password: string;
	emailError: string;
	authError: string;
	loading: boolean;
	resetSuccess: boolean;
	setEmail: (v: string) => void;
	setPassword: (v: string) => void;
	setEmailError: (v: string) => void;
	/** Sends the browser to the backend, which starts the Google OAuth2 handshake. */
	handleGoogleLogin: () => void;
	handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

/** Manages state and submission for the login form. */
export function useLoginForm(): UseLoginFormResult {
	const {login, loading} = useAuth();
	const {t} = useLocale();
	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [emailError, setEmailError] = useState<string>("");
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	// The backend redirects to /login?error=google when the Google handshake fails.
	const [authError, setAuthError] = useState<string>(
		searchParams.get("error") === "google" ? t.auth.googleFailed : "",
	);

	/** Route the user came from, or /profile as the default destination. */
	const redirectTo =
		(location.state as {from?: {pathname?: string}} | null)?.from?.pathname ??
		"/profile";

	/** True when the user just completed a successful password reset. */
	const resetSuccess =
		(location.state as {resetSuccess?: boolean} | null)?.resetSuccess ?? false;

	const handleSubmit = async (
		event: FormEvent<HTMLFormElement>,
	): Promise<void> => {
		event.preventDefault();
		setAuthError("");

		const result = await login(email, password);

		if (!result.success) {
			setAuthError(resolveAuthError(result.message, t));
		} else {
			void navigate(redirectTo, {replace: true});
		}
	};

	const handleGoogleLogin = (): void => {
		if (config.USE_MOCK) {
			setAuthError(t.auth.google_unavailable);
			return;
		}
		window.location.assign(config.GOOGLE_LOGIN_URL);
	};

	return {
		email,
		password,
		emailError,
		authError,
		loading,
		resetSuccess,
		setEmail,
		setPassword,
		setEmailError,
		handleGoogleLogin,
		handleSubmit,
	};
}
