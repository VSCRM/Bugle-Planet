/**
 * A neutral stand-in for a news picture that was not chosen (or that failed to load).
 * It carries no text on purpose: the same box looks the same in every language and never shows a stock photo
 * that has nothing to do with the story.
 */
import {ImageOff} from "lucide-react";
import styles from "./ImagePlaceholder.module.css";

interface ImagePlaceholderProps {
	/** Size of the icon in px. */
	size?: number;
	/** Use on a dark surface (the slider). */
	dark?: boolean;
}

export function ImagePlaceholder({
	size = 40,
	dark = false,
}: ImagePlaceholderProps): React.ReactElement {
	return (
		<div
			className={`${styles.placeholder}${dark ? ` ${styles.dark}` : ""}`}
			data-testid="image-placeholder"
			aria-hidden="true">
			<ImageOff size={size} strokeWidth={1.5} />
		</div>
	);
}
