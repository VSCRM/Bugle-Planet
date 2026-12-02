import {describe, it, expect} from "vitest";
import {
	sanitizeText,
	sanitizeEmail,
	sanitizeNickname,
	sanitizeFullName,
	sanitizeMultiline,
	sanitizeSearchQuery,
	safeStringify,
	safeParse,
	isValidUserShape,
	FIELD_LIMITS,
} from "./sanitize";

describe("sanitizeText", () => {
	it("returns an empty string for non-string input", () => {
		expect(sanitizeText(null)).toBe("");
		expect(sanitizeText(undefined)).toBe("");
		expect(sanitizeText(42)).toBe("");
		expect(sanitizeText({})).toBe("");
	});

	it("strips HTML tags but leaves inner text content", () => {
		// The regex removes tag wrappers only — inner text is preserved.
		expect(sanitizeText("<script>alert(1)</script>hello")).toBe(
			"alert(1)hello",
		);
		expect(sanitizeText("<b>bold</b>")).toBe("bold");
	});

	it("strips javascript: URI scheme", () => {
		expect(sanitizeText("javascript:alert(1)")).not.toContain("javascript:");
	});

	it("strips data: URI scheme", () => {
		expect(sanitizeText("data:text/html,<h1>test</h1>")).not.toContain("data:");
	});

	it("strips control characters", () => {
		expect(sanitizeText("hello\x00world")).toBe("helloworld");
		expect(sanitizeText("test\x1Fvalue")).toBe("testvalue");
	});

	it("trims leading and trailing whitespace", () => {
		expect(sanitizeText("  hello  ")).toBe("hello");
	});

	it("truncates to maxLength code-points", () => {
		const long = "a".repeat(300);
		expect(sanitizeText(long, 100)).toHaveLength(100);
	});

	it("applies the default maxLength of 200", () => {
		const long = "x".repeat(250);
		expect(sanitizeText(long)).toHaveLength(200);
	});
});

describe("sanitizeEmail", () => {
	it("lowercases the email", () => {
		expect(sanitizeEmail("USER@EXAMPLE.COM")).toBe("user@example.com");
	});

	it("trims whitespace", () => {
		expect(sanitizeEmail("  user@example.com  ")).toBe("user@example.com");
	});

	it("respects the email length limit", () => {
		const long = `${"a".repeat(260)}@example.com`;
		expect(sanitizeEmail(long).length).toBeLessThanOrEqual(FIELD_LIMITS.email);
	});
});

describe("sanitizeNickname", () => {
	it("allows letters, digits, spaces, hyphens, underscores", () => {
		expect(sanitizeNickname("Alice_123")).toBe("Alice_123");
		expect(sanitizeNickname("user-name 42")).toBe("user-name 42");
	});

	it("strips HTML tags and special characters from a nickname", () => {
		// <script> tag is removed; ! is filtered by the charset regex → 'Alice'
		expect(sanitizeNickname("Alice<script>!")).toBe("Alice");
		// Chars outside the allowed set are stripped
		expect(sanitizeNickname("Alice@#$")).toBe("Alice");
	});

	it("allows Cyrillic / Ukrainian letters", () => {
		expect(sanitizeNickname("Іван")).toBe("Іван");
	});

	it("respects the nickname length limit", () => {
		expect(sanitizeNickname("a".repeat(50)).length).toBeLessThanOrEqual(
			FIELD_LIMITS.nickname,
		);
	});
});

describe("sanitizeSearchQuery", () => {
	it("strips HTML from search queries", () => {
		expect(sanitizeSearchQuery("<b>news</b>")).toBe("news");
	});

	it("respects the search length limit", () => {
		expect(sanitizeSearchQuery("x".repeat(300)).length).toBeLessThanOrEqual(
			FIELD_LIMITS.search,
		);
	});
});

describe("safeStringify", () => {
	it("serialises a plain object to JSON", () => {
		expect(safeStringify({a: 1})).toBe('{"a":1}');
	});

	it("returns null for circular references", () => {
		const obj: Record<string, unknown> = {};
		obj["self"] = obj;
		expect(safeStringify(obj)).toBeNull();
	});

	it("serialises null", () => {
		expect(safeStringify(null)).toBe("null");
	});
});

describe("safeParse", () => {
	it("parses valid JSON", () => {
		expect(safeParse('{"a":1}')).toEqual({a: 1});
	});

	it("returns null for invalid JSON", () => {
		expect(safeParse("not-json")).toBeNull();
	});

	it("returns null for non-string / empty input", () => {
		expect(safeParse(null)).toBeNull();
		expect(safeParse(undefined)).toBeNull();
		expect(safeParse("")).toBeNull();
		expect(safeParse(42)).toBeNull();
	});
});

describe("isValidUserShape", () => {
	it("returns true for a minimal valid user", () => {
		expect(isValidUserShape({username: "u@x.com"})).toBe(true);
	});

	it("returns true for a user with an optional nickname", () => {
		expect(isValidUserShape({username: "u@x.com", nickname: "Alice"})).toBe(
			true,
		);
	});

	it("returns false for extra keys (e.g. bcryptHash)", () => {
		expect(isValidUserShape({username: "u@x.com", bcryptHash: "secret"})).toBe(
			false,
		);
	});

	it("returns false when username is missing", () => {
		expect(isValidUserShape({nickname: "Alice"})).toBe(false);
	});

	it("returns false for null / non-object input", () => {
		expect(isValidUserShape(null)).toBe(false);
		expect(isValidUserShape("string")).toBe(false);
		expect(isValidUserShape([])).toBe(false);
	});

	it("returns false when username is an empty string", () => {
		expect(isValidUserShape({username: ""})).toBe(false);
	});

	it("returns false when username exceeds the email length limit", () => {
		expect(
			isValidUserShape({username: "a".repeat(FIELD_LIMITS.email + 1)}),
		).toBe(false);
	});
});

describe("sanitizeFullName", () => {
	it("keeps a Ukrainian full name with hyphen and apostrophe", () => {
		expect(sanitizeFullName("Олена Петренко-Мельник")).toBe(
			"Олена Петренко-Мельник",
		);
		expect(sanitizeFullName("Дар'я Іваненко")).toBe("Дар'я Іваненко");
	});

	it("keeps Latin names too", () => {
		expect(sanitizeFullName("Anna-Maria O'Neil Jr.")).toBe(
			"Anna-Maria O'Neil Jr.",
		);
	});

	it("removes digits and markup/URL symbols so a name cannot carry a tag or a link", () => {
		const cleaned = sanitizeFullName(
			"Іван<script>alert(1)</script> 2000 https://x.io",
		);
		expect(cleaned).toBe("Іванalert httpsx.io");
		expect(cleaned).not.toMatch(/[<>():/\d]/);
	});

	it("collapses repeated spaces and trims", () => {
		expect(sanitizeFullName("  Олена    Петренко  ")).toBe("Олена Петренко");
	});

	it("cuts to the maximum length", () => {
		expect(sanitizeFullName("А".repeat(300)).length).toBe(
			FIELD_LIMITS.fullName,
		);
	});
});

describe("sanitizeMultiline", () => {
	it("keeps paragraph breaks and unifies line endings", () => {
		expect(sanitizeMultiline("a\r\n\r\nb\rc", 100)).toBe("a\n\nb\nc");
	});

	it("removes control characters but not text", () => {
		expect(sanitizeMultiline("a\u0000b\u0007c\u007Fd", 100)).toBe("abcd");
	});

	it("does NOT strip markup-like text (it is shown as plain text, React escapes it)", () => {
		expect(sanitizeMultiline("2 < 3 > 1", 100)).toBe("2 < 3 > 1");
	});

	it("trims and cuts to the limit", () => {
		expect(sanitizeMultiline("  abcdef  ", 3)).toBe("abc");
	});
});
