import {Navigate, useLocation} from "react-router";
import {useAuth} from "../hooks/useAuth";
import type {ReactNode} from "react";
import type {Role} from "../schemas";

interface RoleRouteProps {
	/** Roles that may open the page. */
	roles: readonly Role[];
	children: ReactNode;
}

/**
 * Like PrivateRoute, but also checks the role: a signed-out visitor goes to `/login`,
 * a signed-in user without the needed role goes to the home page.
 *
 * This only hides the page. The real protection is on the server: the API refuses
 * every journalist/admin request that does not carry a JWT with the right role.
 */
export function RoleRoute({
	roles,
	children,
}: RoleRouteProps): React.ReactElement {
	const {user} = useAuth();
	const location = useLocation();

	if (!user) {
		return <Navigate to="/login" state={{from: location}} replace />;
	}
	if (!user.role || !roles.includes(user.role)) {
		return <Navigate to="/" replace />;
	}
	return <>{children}</>;
}
