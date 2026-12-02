import {describe, it, expect, vi, beforeEach} from "vitest";
import {renderHook} from "@testing-library/react";
import {useAuthSync} from "./useAuthSync";
import {readLocalUser} from "../context/readLocalUser";
import {createSession} from "../security/sessionGuard";
import type {User} from "../schemas";

const JOURNALIST: User = {
	username: "olena@example.test",
	nickname: "olena",
	role: "JOURNALIST",
	fullName: "Олена Петренко",
	avatar: "data:image/jpeg;base64,AAAA",
	hasPassword: true,
};

/** Like a real sign-in: the session is created first, then the user is persisted. */
const sync = (user: User | null) => {
	if (user) createSession(user.username);
	return renderHook(() => useAuthSync(user, [], vi.fn()));
};

describe("useAuthSync — the user survives a page refresh", () => {
	beforeEach(() => localStorage.clear());

	it("keeps the role, the full name and the photo, so a journalist is still a journalist after F5", () => {
		sync(JOURNALIST);
		expect(readLocalUser()).toEqual(JOURNALIST);
	});

	it("keeps an administrator's role", () => {
		sync({username: "a@example.test", role: "ADMIN"});
		expect(readLocalUser()?.role).toBe("ADMIN");
	});

	it("writes only the whitelisted fields, never a hash or a token", () => {
		const hostile = {
			...JOURNALIST,
			bcryptHash: "$2a$secret",
			token: "jwt",
		} as User;
		sync(hostile);
		const stored = localStorage.getItem("bp_user") ?? "";
		expect(stored).not.toContain("bcryptHash");
		expect(stored).not.toContain("secret");
		expect(stored).not.toContain("jwt");
	});

	it("clears the stored user and the token on logout", () => {
		localStorage.setItem("bp_token", "jwt");
		localStorage.setItem("bp_user", JSON.stringify({username: "x@y.z"}));
		sync(null);
		expect(localStorage.getItem("bp_user")).toBeNull();
		expect(localStorage.getItem("bp_token")).toBeNull();
	});
});
