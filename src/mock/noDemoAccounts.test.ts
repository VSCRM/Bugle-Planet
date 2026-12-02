/** With nothing configured in the environment the mock backend has no accounts and no demo news at all. */
import {describe, it, expect, beforeEach, vi} from "vitest";

vi.mock("../config", () => ({
	default: {
		USE_MOCK: true,
		API_BASE_URL: "",
		API_TIMEOUT_MS: 1000,
		MOCK_DELAY_MS: 0,
		GOOGLE_LOGIN_URL: "",
		MOCK_ACCOUNTS: [],
	},
}));

import {authService} from "../services/authService";
import {newsService} from "../services/newsService";
import {listMockUsers} from "./mockUsers";

beforeEach(() => localStorage.clear());

describe("mock backend without demo accounts", () => {
	it("knows no administrator or journalist: those emails simply do not exist", async () => {
		for (const email of [
			"admin@bugle.test",
			"journalist@bugle.test",
			"admin@example.com",
		]) {
			expect(await authService.login(email, "AnyPassword1")).toEqual({
				success: false,
				message: "user_not_found",
			});
		}
		expect(listMockUsers()).toEqual([]);
	});

	it("shows only the built-in news, no demo articles by journalists", async () => {
		const news = await newsService.getAll(undefined, "uk");
		expect(news).toHaveLength(16);
		expect(news.every((a) => a.id <= 16)).toBe(true);
	});

	it("still lets a reader register as a plain USER", async () => {
		const result = await authService.register(
			"reader@gmail.com",
			"SecureP4ss",
			"Reader",
		);
		expect(result.success && result.user.role).toBe("USER");
	});
});
