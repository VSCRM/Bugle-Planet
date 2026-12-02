import {describe, it, expect} from "vitest";
import {
	ImageError,
	MAX_IMAGE_BYTES,
	prepareImage,
	validateImageFile,
} from "./prepareImage";

const file = (type: string, size = 10, name = "p"): File =>
	new File([new Uint8Array(size)], name, {type});

describe("validateImageFile", () => {
	it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s", (type) => {
		expect(() => validateImageFile(file(type))).not.toThrow();
	});

	it.each(["image/svg+xml", "image/gif", "text/html", "application/pdf", ""])(
		"rejects %j (an SVG can carry scripts)",
		(type) => {
			expect(() => validateImageFile(file(type))).toThrowError(ImageError);
			try {
				validateImageFile(file(type));
			} catch (err) {
				expect((err as ImageError).code).toBe("image_type");
			}
		},
	);

	it("rejects a file above the size limit", () => {
		try {
			validateImageFile(file("image/jpeg", MAX_IMAGE_BYTES + 1));
			throw new Error("should have thrown");
		} catch (err) {
			expect((err as ImageError).code).toBe("image_size");
		}
	});

	it("accepts a file exactly at the limit", () => {
		expect(() =>
			validateImageFile(file("image/png", MAX_IMAGE_BYTES)),
		).not.toThrow();
	});
});

describe("prepareImage (no canvas support, as in jsdom)", () => {
	it("falls back to the original file and returns a data: address", async () => {
		const original = file("image/png", 20);
		const prepared = await prepareImage(original, {maxSide: 256});
		expect(prepared.blob).toBe(original);
		expect(prepared.dataUrl.startsWith("data:image/png;base64,")).toBe(true);
	});

	it("refuses an invalid file before doing any work", async () => {
		await expect(
			prepareImage(file("text/plain"), {maxSide: 256}),
		).rejects.toMatchObject({
			code: "image_type",
		});
	});
});
