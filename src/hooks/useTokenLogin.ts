import {useCallback, type Dispatch, type SetStateAction} from "react";
import config from "../config";
import {authService} from "../services/authService";
import {savedArticlesService} from "../services/savedArticlesService";
import {popPendingArticle} from "../context/popPendingArticle";
import {createSession} from "../security/sessionGuard";
import type {User, Article, AuthResult} from "../schemas";

/**
 * Completes a Google sign-in.
 *
 * The backend finished the OAuth handshake and redirected the browser to
 * `/oauth-callback#token=<jwt>`. This hook stores that token, loads the user from
 * `/auth/me`, creates the local session and restores an article the visitor tried
 * to save before signing in — the same steps a password login performs.
 */
export function useTokenLogin(
	setUser: Dispatch<SetStateAction<User | null>>,
	setSavedArticles: Dispatch<SetStateAction<Article[]>>,
	setLoading: Dispatch<SetStateAction<boolean>>,
): (token: string) => Promise<AuthResult> {
	return useCallback(
		async (token: string): Promise<AuthResult> => {
			setLoading(true);
			try {
				const result = await authService.loginWithToken(token);
				if (!result.success) return result;

				createSession(result.user.username);
				setUser(result.user);

				let existing: Article[] = [];
				if (!config.USE_MOCK) {
					try {
						existing = await savedArticlesService.getAll(result.user.username);
					} catch {
						/* the list is reloaded on the next visit; signing in must not fail because of it */
					}
				}

				const pending = popPendingArticle();
				const merged =
					pending && !existing.find((a) => a.id === pending.id)
						? [...existing, pending]
						: existing;
				setSavedArticles(merged);

				if (!config.USE_MOCK && pending && merged.length > existing.length) {
					savedArticlesService
						.save(result.user.username, pending)
						.catch(() => {});
				}
				return result;
			} finally {
				setLoading(false);
			}
		},
		[setUser, setSavedArticles, setLoading],
	);
}
