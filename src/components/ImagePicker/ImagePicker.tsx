/**
 * "Choose a picture" control with a preview. Used for article pictures (wide) and profile photos (round).
 * The real <input type="file"> is hidden and driven by a styled label, so it stays keyboard accessible.
 */
import {useId, useState, type ChangeEvent} from "react";
import {ImageCropper, type CropSpec} from "../ImageCropper/ImageCropper";
import {ImagePlaceholder} from "../ui/ImagePlaceholder";
import {ALLOWED_IMAGE_TYPES} from "../../utils/prepareImage";
import styles from "./ImagePicker.module.css";

interface ImagePickerProps {
	/** Address of the current picture (an uploaded one, a `data:` URL, or a local preview). */
	preview?: string | undefined;
	shape: "wide" | "round";
	chooseLabel: string;
	changeLabel: string;
	removeLabel?: string;
	/** When given, the user chooses which part of the picture is used before it is picked. */
	crop?: CropSpec;
	busy?: boolean;
	error?: string | undefined;
	onPick: (file: File) => void;
	onRemove?: () => void;
}

export function ImagePicker({
	preview,
	shape,
	chooseLabel,
	changeLabel,
	removeLabel,
	crop,
	busy = false,
	error,
	onPick,
	onRemove,
}: ImagePickerProps): React.ReactElement {
	const inputId = useId();
	/** The file being cropped right now: the cropper opens only when a picture has just been chosen. */
	const [cropping, setCropping] = useState<File | null>(null);
	// Cropping needs canvas and object URLs; without them (very old browsers, tests) the file is used
	// as it is — the same rule prepareImage follows
	const canCrop =
		Boolean(crop) &&
		typeof createImageBitmap === "function" &&
		typeof URL.createObjectURL === "function";

	const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
		const file = event.target.files?.[0];
		// Reset, so choosing the same file again (after an error) fires the change event again
		event.target.value = "";
		if (!file) return;
		if (canCrop) {
			setCropping(file);
		} else {
			onPick(file);
		}
	};

	return (
		<div className={styles.wrap}>
			{preview && (
				<img
					src={preview}
					alt=""
					className={
						shape === "round" ? styles.previewRound : styles.previewWide
					}
				/>
			)}

			{!preview && shape !== "round" && (
				<div className={`${styles.previewWide} ${styles.placeholderFrame}`}>
					<ImagePlaceholder />
				</div>
			)}

			<div className={styles.actions}>
				<input
					id={inputId}
					type="file"
					accept={ALLOWED_IMAGE_TYPES.join(",")}
					className={styles.fileInput}
					onChange={handleChange}
					disabled={busy}
				/>
				<label
					htmlFor={inputId}
					className={`btn ${styles.chooseBtn}`}
					aria-disabled={busy}>
					{preview ? changeLabel : chooseLabel}
				</label>
				{preview && removeLabel && onRemove && (
					<button
						type="button"
						className="btn btn--ghost"
						onClick={onRemove}
						disabled={busy}>
						{removeLabel}
					</button>
				)}
			</div>

			{error && (
				<span role="alert" className={styles.error}>
					{error}
				</span>
			)}

			{cropping && crop && (
				<ImageCropper
					file={cropping}
					spec={crop}
					onCancel={() => setCropping(null)}
					onConfirm={(cropped) => {
						setCropping(null);
						onPick(cropped);
					}}
					// Not a readable picture: the caller's own validation shows its usual error
					onUnreadable={(file) => {
						setCropping(null);
						onPick(file);
					}}
				/>
			)}
		</div>
	);
}
