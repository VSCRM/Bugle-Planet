import {describe, it, expect} from "vitest";
import {
	clampState,
	coverScale,
	imageBox,
	pan,
	visibleRegion,
	zoomTo,
} from "./cropMath";

const IMAGE = {width: 2000, height: 1000};
const WIDE = {width: 640, height: 360}; // 16:9
const START = {zoom: 1, cx: 0.5, cy: 0.5};

describe("cropMath", () => {
	it("covers the frame at zoom 1 (the side that is too long is cut)", () => {
		expect(coverScale(IMAGE, WIDE)).toBeCloseTo(0.36); // limited by the height
		const region = visibleRegion(START, IMAGE, WIDE);
		expect(region.sh).toBeCloseTo(1000);
		expect(region.sw).toBeCloseTo(1777.78, 1);
	});

	it("lets the picture be moved sideways when it is wider than the frame", () => {
		const moved = pan(START, -100, 0, IMAGE, WIDE);
		expect(moved.cx).toBeGreaterThan(0.5);
		// the picture follows the pointer: dragging left shows more of the right part
	});

	it("never moves the picture past its edges", () => {
		const far = pan(START, 100000, 100000, IMAGE, WIDE);
		const region = visibleRegion(far, IMAGE, WIDE);
		expect(region.sx).toBeGreaterThanOrEqual(-1e-6);
		expect(region.sy).toBeGreaterThanOrEqual(-1e-6);
		expect(region.sx + region.sw).toBeLessThanOrEqual(IMAGE.width + 1e-6);
		expect(region.sy + region.sh).toBeLessThanOrEqual(IMAGE.height + 1e-6);
	});

	it("zooms in: a smaller part of the picture is visible", () => {
		const zoomed = zoomTo(START, 2, IMAGE, WIDE);
		expect(visibleRegion(zoomed, IMAGE, WIDE).sw).toBeCloseTo(
			visibleRegion(START, IMAGE, WIDE).sw / 2,
		);
	});

	it("keeps the zoom between 1 and 4", () => {
		expect(zoomTo(START, 0.2, IMAGE, WIDE).zoom).toBe(1);
		expect(zoomTo(START, 99, IMAGE, WIDE).zoom).toBe(4);
	});

	it("pulls the centre back inside when zooming out near an edge", () => {
		const nearEdge = clampState({zoom: 3, cx: 0.02, cy: 0.5}, IMAGE, WIDE);
		const out = zoomTo(nearEdge, 1, IMAGE, WIDE);
		const region = visibleRegion(out, IMAGE, WIDE);
		expect(region.sx).toBeGreaterThanOrEqual(-1e-6);
	});

	it("places the <img> so that the chosen point is in the middle of the frame", () => {
		const box = imageBox({zoom: 1, cx: 0.5, cy: 0.5}, IMAGE, WIDE);
		expect(box.left + box.width / 2).toBeCloseTo(WIDE.width / 2);
		expect(box.top + box.height / 2).toBeCloseTo(WIDE.height / 2);
	});

	it("works for a square frame (profile photo)", () => {
		const square = {width: 300, height: 300};
		const region = visibleRegion(START, IMAGE, square);
		expect(region.sw).toBeCloseTo(region.sh);
	});
});
