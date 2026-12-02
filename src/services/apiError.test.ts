import {describe, it, expect} from "vitest";
import {AxiosError, type AxiosResponse} from "axios";
import {ApiError, toAuthCode} from "./apiError";

/** Builds the error axios throws: with a response when `status` is given, without one otherwise. */
function axiosError(status?: number, data?: unknown): AxiosError<never> {
	const error = new AxiosError<never>("Request failed");
	if (status !== undefined) {
		error.response = {
			status,
			data,
			statusText: "",
			headers: {},
		} as unknown as AxiosResponse<never>;
	}
	return error;
}

describe("ApiError.from", () => {
	it("reads the machine-readable code and detail from the problem body", () => {
		const error = ApiError.from(
			axiosError(409, {code: "email_taken", detail: "An account exists"}),
		);
		expect(error.status).toBe(409);
		expect(error.code).toBe("email_taken");
		expect(error.message).toBe("An account exists");
	});

	it("keeps the retry time and the field errors", () => {
		const error = ApiError.from(
			axiosError(429, {code: "rate_limit", retryAfterMinutes: 15}),
		);
		expect(error.retryAfterMinutes).toBe(15);

		const invalid = ApiError.from(
			axiosError(400, {
				code: "invalid_input",
				fieldErrors: {password: "too short"},
			}),
		);
		expect(invalid.fieldErrors).toEqual({password: "too short"});
	});

	it("uses code network_error and status 0 when no response arrived", () => {
		const error = ApiError.from(axiosError());
		expect(error.status).toBe(0);
		expect(error.code).toBe("network_error");
	});

	it("falls back to a code derived from the status when the body has none", () => {
		expect(ApiError.from(axiosError(401, "<html>")).code).toBe("unauthorized");
		expect(ApiError.from(axiosError(403, {})).code).toBe("forbidden");
		expect(ApiError.from(axiosError(404, {})).code).toBe("not_found");
		expect(ApiError.from(axiosError(503, "")).code).toBe("internal_error");
	});
});

describe("toAuthCode", () => {
	it("returns the code of an ApiError", () => {
		expect(toAuthCode(new ApiError("x", 401, "invalid_credentials"))).toBe(
			"invalid_credentials",
		);
	});

	it("builds the structured rate_limit:N code (minutes)", () => {
		expect(toAuthCode(new ApiError("x", 429, "rate_limit", 15))).toBe(
			"rate_limit:15",
		);
		expect(toAuthCode(new ApiError("x", 429, "rate_limit"))).toBe(
			"rate_limit:1",
		);
	});

	it("maps anything unexpected to internal_error", () => {
		expect(toAuthCode(new Error("boom"))).toBe("internal_error");
		expect(toAuthCode("string")).toBe("internal_error");
	});
});
