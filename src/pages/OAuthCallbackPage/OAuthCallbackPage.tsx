/**
 * Landing page of the Google sign-in.
 *
 * After the Google handshake the backend redirects the browser here:
 *   /oauth-callback#token=<jwt>            (success)
 * The token is in the URL FRAGMENT on purpose: a fragment is never sent to any server
 * and never ends up in server logs or the Referer header. It is read once and removed
 * from the address bar and the history at once, so it cannot be bookmarked or shared.
 * On failure the backend redirects to /login?error=google instead (see LoginForm).
 */
import {useEffect, useRef, useState} from "react";
import {Link, useNavigate} from "react-router";
import {AuthLayout} from "../../components/AuthLayout/AuthLayout";
import {FormError} from "../../forms/shared/FormError";
import {Spinner} from "../../components/ui/Spinner";
import {useAuth} from "../../hooks/useAuth";
import {useLocale} from "../../i18n/LocaleContext";

export function OAuthCallbackPage(): React.ReactElement {
	const {t} = useLocale();
	const {loginWithToken} = useAuth();
	const navigate = useNavigate();
	const [failed, setFailed] = useState(false);
	// StrictMode runs effects twice in development; the token may only be used once.
	const started = useRef(false);

	useEffect(() => {
		if (started.current) return;
		started.current = true;

		const token = new URLSearchParams(window.location.hash.slice(1)).get(
			"token",
		);
		window.history.replaceState(
			null,
			"",
			window.location.pathname + window.location.search,
		);

		const attempt = token
			? loginWithToken(token)
			: Promise.resolve({success: false});
		void attempt.then((result) => {
			if (result.success) void navigate("/profile", {replace: true});
			else setFailed(true);
		});
	}, [loginWithToken, navigate]);

	return (
		<AuthLayout title={t.oauth.heading}>
			{failed ? (
				<>
					<FormError message={t.oauth.failed} />
					<p style={{textAlign: "center"}}>
						<Link to="/login">{t.oauth.backToLogin}</Link>
					</p>
				</>
			) : (
				<div
					style={{display: "flex", justifyContent: "center", padding: 24}}
					aria-live="polite">
					<Spinner size={36} label={t.oauth.signingIn} />
				</div>
			)}
		</AuthLayout>
	);
}
