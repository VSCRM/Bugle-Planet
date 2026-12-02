/**
 * Lets the user choose WHICH PART of a picture is used: drag the picture inside the frame and zoom
 * with the slider (arrow keys also move it). What is inside the frame is exactly what is saved: the
 * chosen part is cut out on a canvas and handed back as a new JPEG file.
 *
 * When the picture cannot be read (not an image, a broken file), `onUnreadable` is called with the
 * original file so the normal validation of the caller can show its usual error.
 */
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent,
} from "react";
import {useLocale} from "../../i18n/LocaleContext";
import {
	clampState,
	imageBox,
	MAX_ZOOM,
	MIN_ZOOM,
	pan,
	visibleRegion,
	zoomTo,
	type CropState,
	type Size,
} from "./cropMath";
import styles from "./ImageCropper.module.css";

export interface CropSpec {
	/** Width divided by height of the saved picture: 16/9 for news, 1 for a profile photo. */
	aspect: number;
	/** Width in pixels of the saved picture (never larger than the chosen part really has). */
	outputWidth: number;
	/** A round frame is shown for profile photos. */
	round?: boolean;
}

interface ImageCropperProps {
	file: File;
	spec: CropSpec;
	onConfirm: (cropped: File) => void;
	onCancel: () => void;
	onUnreadable: (original: File) => void;
}

const KEY_STEP = 0.05;

export function ImageCropper({
	file,
	spec,
	onConfirm,
	onCancel,
	onUnreadable,
}: ImageCropperProps): React.ReactElement {
	const {t} = useLocale();
	const [url, setUrl] = useState("");
	const [natural, setNatural] = useState<Size | null>(null);
	const [frameWidth, setFrameWidth] = useState(0);
	const [state, setState] = useState<CropState>({
		zoom: MIN_ZOOM,
		cx: 0.5,
		cy: 0.5,
	});
	const imageRef = useRef<ImageBitmap | null>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const drag = useRef<{x: number; y: number} | null>(null);
	const unreadable = useRef(onUnreadable);
	useEffect(() => {
		unreadable.current = onUnreadable;
	});

	// Load the picture. It is decoded with createImageBitmap (no address needed), and the address used
	// to SHOW it is published only after decoding succeeded. React StrictMode runs every effect twice
	// in development; the `cancelled` flag makes the first, discarded run harmless (no failed load of
	// a revoked address, no stale "unreadable" report that would skip the dialog).
	useEffect(() => {
		let cancelled = false;
		const objectUrl = URL.createObjectURL(file);
		createImageBitmap(file)
			.then((bitmap) => {
				if (cancelled) {
					bitmap.close();
					return;
				}
				imageRef.current = bitmap;
				setUrl(objectUrl);
				setNatural({width: bitmap.width, height: bitmap.height});
			})
			.catch(() => {
				if (!cancelled) unreadable.current(file);
			});
		return () => {
			cancelled = true;
			imageRef.current?.close();
			imageRef.current = null;
			URL.revokeObjectURL(objectUrl);
		};
	}, [file]);

	// The frame is as wide as the dialog allows: measure it, so the maths use real pixels
	useLayoutEffect(() => {
		const element = frameRef.current;
		if (!element) return;
		const measure = (): void => setFrameWidth(element.clientWidth);
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, [natural]);

	// Mouse wheel zooms (a native listener, because React's wheel handler cannot prevent page scroll)
	useEffect(() => {
		const element = stageRef.current;
		const frameElement = frameRef.current;
		if (!element || !frameElement || !natural) return;
		const onWheel = (event: WheelEvent): void => {
			event.preventDefault();
			const delta = event.deltaY < 0 ? 0.1 : -0.1;
			setState((current) =>
				zoomTo(
					current,
					Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current.zoom + delta)),
					natural,
					{
						width: frameElement.clientWidth,
						height: frameElement.clientWidth / spec.aspect,
					},
				),
			);
		};
		element.addEventListener("wheel", onWheel, {passive: false});
		return () => element.removeEventListener("wheel", onWheel);
	}, [natural, spec.aspect]);

	// Escape closes the dialog
	useEffect(() => {
		const onKey = (event: globalThis.KeyboardEvent): void => {
			if (event.key === "Escape") onCancel();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [onCancel]);

	const frame: Size = {width: frameWidth, height: frameWidth / spec.aspect};
	const ready = natural !== null && frameWidth > 0;

	const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
		drag.current = {x: event.clientX, y: event.clientY};
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
		if (!drag.current || !natural) return;
		const dx = event.clientX - drag.current.x;
		const dy = event.clientY - drag.current.y;
		drag.current = {x: event.clientX, y: event.clientY};
		setState((current) => pan(current, dx, dy, natural, frame));
	};

	const handlePointerUp = (): void => {
		drag.current = null;
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
		if (!natural) return;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [KEY_STEP, 0],
			ArrowRight: [-KEY_STEP, 0],
			ArrowUp: [0, KEY_STEP],
			ArrowDown: [0, -KEY_STEP],
		};
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		// A step is a fraction of the visible part, converted to frame pixels
		setState((current) =>
			pan(
				current,
				move[0] * frame.width,
				move[1] * frame.height,
				natural,
				frame,
			),
		);
	};

	const handleZoom = (value: number): void => {
		if (natural) setState((current) => zoomTo(current, value, natural, frame));
	};

	const handleApply = (): void => {
		const img = imageRef.current;
		if (!img || !natural) return;
		const safe = clampState(state, natural, frame);
		const region = visibleRegion(safe, natural, frame);
		const width = Math.max(
			1,
			Math.round(Math.min(spec.outputWidth, region.sw)),
		);
		const height = Math.max(1, Math.round(width / spec.aspect));
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const context = canvas.getContext("2d");
		if (!context) {
			onUnreadable(file);
			return;
		}
		// JPEG has no transparency: a transparent PNG would turn black without a white background
		context.fillStyle = "#ffffff";
		context.fillRect(0, 0, width, height);
		context.drawImage(
			img,
			region.sx,
			region.sy,
			region.sw,
			region.sh,
			0,
			0,
			width,
			height,
		);
		canvas.toBlob(
			(blob) => {
				if (!blob) {
					onUnreadable(file);
					return;
				}
				const name = file.name.replace(/\.[^.]+$/, "") || "photo";
				onConfirm(new File([blob], `${name}.jpg`, {type: "image/jpeg"}));
			},
			"image/jpeg",
			0.9,
		);
	};

	const box = ready ? imageBox(state, natural, frame) : null;

	return (
		<div className={styles.backdrop}>
			<div
				role="dialog"
				aria-modal="true"
				aria-label={t.cropper.title}
				className={styles.dialog}>
				<h2 className={styles.title}>{t.cropper.title}</h2>
				<p className={styles.hint}>{t.cropper.hint}</p>

				{!natural && <p className={styles.loading}>{t.cropper.loading}</p>}

				{natural && (
					<>
						<div
							ref={stageRef}
							className={styles.stage}
							tabIndex={0}
							role="group"
							aria-label={t.cropper.frameLabel}
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={handlePointerUp}
							onPointerCancel={handlePointerUp}
							onKeyDown={handleKeyDown}>
							{/* The frame is what will be saved; the picture is also visible outside it, dimmed */}
							<div
								ref={frameRef}
								className={`${styles.frame} ${spec.round ? styles.frameRound : styles.frameWide}`}>
								{box && (
									<img
										src={url}
										alt=""
										draggable={false}
										className={styles.img}
										style={{
											left: box.left,
											top: box.top,
											width: box.width,
											height: box.height,
										}}
									/>
								)}
								<div
									className={`${styles.mask} ${spec.round ? styles.maskRound : ""}`}
									aria-hidden="true">
									<div className={styles.grid} />
								</div>
							</div>
						</div>

						<label className={styles.zoomRow}>
							<span>{t.cropper.zoom}</span>
							<input
								type="range"
								min={MIN_ZOOM}
								max={MAX_ZOOM}
								step={0.01}
								value={state.zoom}
								aria-label={t.cropper.zoom}
								onChange={(e) => handleZoom(Number(e.target.value))}
							/>
							<span aria-hidden="true">{Math.round(state.zoom * 100)}%</span>
						</label>
					</>
				)}

				<div className={styles.buttons}>
					<button type="button" className="btn btn--ghost" onClick={onCancel}>
						{t.cropper.cancel}
					</button>
					<button
						type="button"
						className="btn btn--primary"
						onClick={handleApply}
						disabled={!ready}>
						{t.cropper.apply}
					</button>
				</div>
			</div>
		</div>
	);
}
