/**
 * Geometry of the picture cropper. All of it is pure, so it can be tested without a browser.
 *
 * The picture is shown "cover" style inside a frame of a fixed shape. At zoom 1 the picture just
 * covers the frame; a larger zoom shows a smaller part of it. The position is kept as the point of
 * the picture (0…1 in both directions) that lies in the middle of the frame.
 */

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

export interface CropState {
	zoom: number;
	/** Horizontal middle of the visible part, 0 (left edge) … 1 (right edge) of the picture. */
	cx: number;
	/** Vertical middle of the visible part, 0 (top) … 1 (bottom). */
	cy: number;
}

export interface Size {
	width: number;
	height: number;
}

export interface Region {
	sx: number;
	sy: number;
	sw: number;
	sh: number;
}

const clamp = (value: number, min: number, max: number): number =>
	Math.min(max, Math.max(min, value));

/** Scale (frame pixels per picture pixel) at which the picture exactly covers the frame. */
export function coverScale(image: Size, frame: Size): number {
	return Math.max(frame.width / image.width, frame.height / image.height);
}

/** Scale actually used for the given zoom. */
export function scaleFor(state: CropState, image: Size, frame: Size): number {
	return coverScale(image, frame) * state.zoom;
}

/** Keeps the zoom in range and the visible part inside the picture (no empty edges). */
export function clampState(
	state: CropState,
	image: Size,
	frame: Size,
): CropState {
	const zoom = clamp(state.zoom, MIN_ZOOM, MAX_ZOOM);
	const scale = scaleFor({...state, zoom}, image, frame);
	const halfW = frame.width / scale / 2 / image.width;
	const halfH = frame.height / scale / 2 / image.height;
	return {
		zoom,
		cx: clamp(state.cx, halfW, 1 - halfW),
		cy: clamp(state.cy, halfH, 1 - halfH),
	};
}

/** The rectangle of the original picture that is visible in the frame, in picture pixels. */
export function visibleRegion(
	state: CropState,
	image: Size,
	frame: Size,
): Region {
	const scale = scaleFor(state, image, frame);
	const sw = frame.width / scale;
	const sh = frame.height / scale;
	return {
		sx: state.cx * image.width - sw / 2,
		sy: state.cy * image.height - sh / 2,
		sw,
		sh,
	};
}

/** Where to place the <img> inside the frame (frame pixels, relative to the frame's corner). */
export function imageBox(
	state: CropState,
	image: Size,
	frame: Size,
): {left: number; top: number; width: number; height: number} {
	const scale = scaleFor(state, image, frame);
	const width = image.width * scale;
	const height = image.height * scale;
	return {
		left: frame.width / 2 - state.cx * width,
		top: frame.height / 2 - state.cy * height,
		width,
		height,
	};
}

/** Moves the picture by a drag of (dx, dy) frame pixels: the picture follows the pointer. */
export function pan(
	state: CropState,
	dx: number,
	dy: number,
	image: Size,
	frame: Size,
): CropState {
	const scale = scaleFor(state, image, frame);
	return clampState(
		{
			...state,
			cx: state.cx - dx / (image.width * scale),
			cy: state.cy - dy / (image.height * scale),
		},
		image,
		frame,
	);
}

/** Changes the zoom around the current middle. */
export function zoomTo(
	state: CropState,
	zoom: number,
	image: Size,
	frame: Size,
): CropState {
	return clampState({...state, zoom}, image, frame);
}
