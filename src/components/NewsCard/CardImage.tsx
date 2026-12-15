/**
 * News card hero image.
 *
 * A news item that has no picture of its own (the journalist did not choose one, or the file cannot be loaded)
 * gets a neutral placeholder. A stock photo is never substituted: it would show something unrelated to the story.
 *
 * Performance
 * ───────────
 * • `loading="lazy"` — browser-native lazy loading (no JS library needed).
 * • `decoding="async"` — non-blocking image decode.
 * • The wrapper has a fixed height, so the card never jumps when the picture arrives (CLS).
 */
import {useState} from "react";
import {ImagePlaceholder} from "../ui/ImagePlaceholder";
import styles from "./NewsCard.module.css";

interface CardImageProps {
	src?: string;
	alt: string;
	/** Pass true for the first visible card to enable eager loading (LCP opt). */
	priority?: boolean;
}

export function CardImage({
	src,
	alt,
	priority = false,
}: CardImageProps): React.ReactElement {
	// The address that failed to load; a new address (an edited article) gets its own chance
	const [failedSrc, setFailedSrc] = useState<string | undefined>();
	const showPicture = Boolean(src) && failedSrc !== src;

	return (
		<div className={styles.imageWrap}>
			{showPicture ? (
				<img
					src={src}
					alt={alt}
					loading={priority ? "eager" : "lazy"}
					decoding="async"
					onError={() => setFailedSrc(src)}
				/>
			) : (
				<ImagePlaceholder />
			)}
		</div>
	);
}
