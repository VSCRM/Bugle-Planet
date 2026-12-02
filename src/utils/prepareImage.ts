/**
 * Checks and shrinks a picture chosen by a journalist BEFORE it is stored or uploaded.
 *
 * Why shrink on the client: a phone photo is 3–8 MB; the news pages need ~1280 px. Resizing here makes
 * uploads fast and keeps the database small. The server still validates everything again — this is
 * convenience and an early error message, not the security boundary.
 */

export const ALLOWED_IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
] as const;
/** The largest file a user may pick (before shrinking). */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type ImageErrorCode = "image_type" | "image_size" | "image_read";

export class ImageError extends Error {
	readonly code: ImageErrorCode;
	constructor(code: ImageErrorCode) {
		super(code);
		this.name = "ImageError";
		this.code = code;
	}
}

export interface PreparedImage {
	blob: Blob;
	/** `data:` address, used for the preview and by the mock backend. */
	dataUrl: string;
}

export interface PrepareOptions {
	/** The longer side is reduced to this many pixels (never enlarged). */
	maxSide: number;
	/** JPEG quality, 0–1. */
	quality?: number;
}

/** Throws ImageError when the file is not an allowed picture or is too large. */
export function validateImageFile(file: File): void {
	if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
		throw new ImageError("image_type");
	}
	if (file.size > MAX_IMAGE_BYTES) throw new ImageError("image_size");
}

function readAsDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(new ImageError("image_read"));
		reader.readAsDataURL(blob);
	});
}

function canvasToBlob(
	canvas: HTMLCanvasElement,
	quality: number,
): Promise<Blob | null> {
	return new Promise((resolve) =>
		canvas.toBlob(resolve, "image/jpeg", quality),
	);
}

export async function prepareImage(
	file: File,
	{maxSide, quality = 0.85}: PrepareOptions,
): Promise<PreparedImage> {
	validateImageFile(file);

	// Without canvas support (very old browsers, tests) the original file is used as it is.
	if (typeof createImageBitmap !== "function") {
		return {blob: file, dataUrl: await readAsDataUrl(file)};
	}

	try {
		const bitmap = await createImageBitmap(file);
		const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(bitmap.width * scale));
		canvas.height = Math.max(1, Math.round(bitmap.height * scale));
		const context = canvas.getContext("2d");
		if (!context) return {blob: file, dataUrl: await readAsDataUrl(file)};

		// JPEG has no transparency: a transparent PNG would turn black without a white background
		context.fillStyle = "#ffffff";
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		bitmap.close();

		const blob = await canvasToBlob(canvas, quality);
		if (!blob) return {blob: file, dataUrl: await readAsDataUrl(file)};
		return {blob, dataUrl: await readAsDataUrl(blob)};
	} catch {
		throw new ImageError("image_read");
	}
}
