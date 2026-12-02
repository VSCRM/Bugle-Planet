import {describe, it, expect} from "vitest";
import {getInitials} from "./initials";

describe("getInitials", () => {
	it("takes the first letters of the first and the last word", () => {
		expect(getInitials("Олена Петренко")).toBe("ОП");
		expect(getInitials("Іван Петрович Мельник")).toBe("ІМ");
	});

	it("uses one letter for a single word", () => {
		expect(getInitials("Редакція")).toBe("Р");
	});

	it("upper-cases and ignores extra spaces", () => {
		expect(getInitials("  олена   петренко ")).toBe("ОП");
	});

	it("returns a question mark when there is no name", () => {
		expect(getInitials(undefined)).toBe("?");
		expect(getInitials("   ")).toBe("?");
	});
});
