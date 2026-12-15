/**
 * Top-stories slider.
 *
 * - One rail moves, the slides sit still inside it, so the whole picture is a
 *   single layer: no hairline can appear between two moving slides. The slides
 *   also overlap by a few pixels, so even a fractional pixel position never
 *   leaves a gap.
 * - Infinite loop without rewinding: slides are placed on the rail by their
 *   circular distance from the active one, so "next" after the last slide
 *   simply brings the first one in.
 * - Rhythm of one slide: glide in, its progress bar fills, glide to the next
 *   slide, the next bar fills. The bar starts only once the glide has ended.
 * - Autoplay is a plain timer (one per slide). It pauses on hover / focus /
 *   drag, in a background tab, or with the pause button (WCAG 2.2.2), and
 *   resumes with the time it had left. The progress bar only mirrors it.
 * - Swipe / drag with the pointer, left/right keys, arrow buttons and
 *   clickable progress segments.
 */
import {useEffect, useRef, useState} from "react";
import type {KeyboardEvent, PointerEvent} from "react";
import {Link} from "react-router";
import {ArrowLeft, ArrowRight, Pause, Play} from "lucide-react";
import type {Article} from "../../schemas";
import {formatDate} from "../../utils/formatDate";
import {ImagePlaceholder} from "../ui/ImagePlaceholder";
import {useLocale} from "../../i18n/LocaleContext";
import styles from "./NewsSlider.module.css";

interface NewsSliderProps {
	articles: Article[];
	/** How long the progress bar of a slide takes to fill (the rest time), in ms. */
	interval?: number;
	/** Duration of the glide between two slides, in ms. */
	transition?: number;
}

/** Pointer movement (px) before a press turns into a drag. */
const DRAG_THRESHOLD = 6;

/** Each slide is this many px wider than the frame on both sides (overlap = 2x). */
const BLEED = 2;

/** The picture of a slide; a neutral placeholder when there is none or it cannot be loaded (never a stock photo). */
function SlideImage({src}: {src?: string}): React.ReactElement {
	const [failedSrc, setFailedSrc] = useState<string | undefined>();
	if (!src || failedSrc === src) return <ImagePlaceholder size={56} dark />;
	return (
		<img
			className={styles.image}
			src={src}
			alt=""
			draggable={false}
			loading="eager"
			decoding="async"
			onError={() => setFailedSrc(src)}
		/>
	);
}

export function NewsSlider({
	articles,
	interval = 4500,
	transition = 1800,
}: NewsSliderProps): React.ReactElement | null {
	const {t, locale} = useLocale();
	// `v` is the position of the rail: it only ever counts up or down, the index
	// of the active slide is v modulo the number of slides.
	const [v, setV] = useState(0);
	const [started, setStarted] = useState(false);
	const [hovered, setHovered] = useState(false);
	const [userPaused, setUserPaused] = useState(false);
	const [dragX, setDragX] = useState(0);
	const [dragging, setDragging] = useState(false);
	const [tabHidden, setTabHidden] = useState(false);

	const viewportRef = useRef<HTMLDivElement>(null);
	const startX = useRef<number | null>(null);
	const moved = useRef(false);
	/** Time left for the current slide (kept across pauses). */
	const remaining = useRef(interval);
	const shownPos = useRef(0);

	// An odd slide count keeps the circular layout symmetric (…-1, 0, +1…).
	const slides = articles.length % 2 === 0 ? articles.slice(0, -1) : articles;
	const total = slides.length;
	const index = ((v % total) + total) % total;
	const paused = hovered || userPaused || dragging || tabHidden;

	// Fetch and decode every photo up front so no slide arrives empty.
	const photoKey = slides.map((a) => a.image ?? "").join("|");
	useEffect(() => {
		photoKey.split("|").forEach((src) => {
			if (!src) return;
			const img = new Image();
			img.src = src;
			img.decode?.().catch(() => undefined);
		});
	}, [photoKey]);

	// Don't run the slideshow in a background tab.
	useEffect(() => {
		const onVisibility = (): void => setTabHidden(document.hidden);
		document.addEventListener("visibilitychange", onVisibility);
		return () => document.removeEventListener("visibilitychange", onVisibility);
	}, []);

	// Autoplay: one timer per slide. Pausing keeps the time that is left, so
	// resuming continues where it stopped; a new slide always gets a full turn.
	useEffect(() => {
		if (total < 3 || paused) return;
		if (shownPos.current !== v) {
			shownPos.current = v;
			// glide to the slide, then the bar fills, then the next glide
			remaining.current = transition + interval;
		}
		const startedAt = Date.now();
		let fired = false;
		const id = window.setTimeout(() => {
			fired = true;
			setStarted(true);
			setV((x) => x + 1);
		}, remaining.current);
		return () => {
			window.clearTimeout(id);
			if (!fired) {
				remaining.current = Math.max(
					0,
					remaining.current - (Date.now() - startedAt),
				);
			}
		};
	}, [paused, v, interval, transition, total]);

	if (total < 3) return null;

	/** Circular offset of slide `i` from the active one (odd count: symmetric). */
	const offsetOf = (i: number): number => {
		let d = (((i - index) % total) + total) % total;
		if (d > total / 2) d -= total;
		return d;
	};

	const move = (delta: number): void => {
		if (delta === 0) return;
		setStarted(true);
		setV((x) => x + delta);
	};
	const next = (): void => move(1);
	const prev = (): void => move(-1);
	/** Glide to slide `i` by the shortest way round. */
	const goTo = (i: number): void => move(offsetOf(i));

	const onPointerDown = (e: PointerEvent<HTMLDivElement>): void => {
		if (e.pointerType === "mouse" && e.button !== 0) return;
		if ((e.target as HTMLElement).closest("[data-nodrag]")) return;
		startX.current = e.clientX;
		moved.current = false;
	};

	const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
		if (startX.current === null) return;
		const dx = e.clientX - startX.current;
		if (!dragging) {
			if (Math.abs(dx) < DRAG_THRESHOLD) return;
			setDragging(true);
			moved.current = true;
			e.currentTarget.setPointerCapture(e.pointerId);
		}
		setDragX(dx);
	};

	const endDrag = (): void => {
		if (startX.current === null) return;
		startX.current = null;
		if (dragging) {
			const width = viewportRef.current?.clientWidth ?? 600;
			const limit = Math.min(120, width * 0.18);
			if (dragX <= -limit) next();
			else if (dragX >= limit) prev();
		}
		setDragging(false);
		setDragX(0);
	};

	/** A drag must not open the article the pointer was released over. */
	const onClickCapture = (e: React.MouseEvent): void => {
		if (moved.current) {
			e.preventDefault();
			e.stopPropagation();
			moved.current = false;
		}
	};

	const onKeyDown = (e: KeyboardEvent<HTMLElement>): void => {
		if (e.key === "ArrowRight") {
			e.preventDefault();
			next();
		} else if (e.key === "ArrowLeft") {
			e.preventDefault();
			prev();
		}
	};

	return (
		<section
			className={styles.root}
			aria-roledescription="carousel"
			aria-label={t.slider.label}
			data-paused={paused}
			data-motion="allow"
			data-dragging={dragging}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onFocus={() => setHovered(true)}
			onBlur={() => setHovered(false)}
			onKeyDown={onKeyDown}>
			<div
				ref={viewportRef}
				className={styles.viewport}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={endDrag}
				onPointerCancel={endDrag}
				onClickCapture={onClickCapture}>
				<div
					className={styles.rail}
					style={{
						transform: `translate3d(calc(${-v * 100}% + ${dragX}px), 0, 0)`,
						transitionDuration: `${transition}ms`,
					}}>
					{slides.map((article, i) => {
						const d = offsetOf(i);
						const active = d === 0;
						return (
							<div
								key={article.id}
								className={[
									styles.slide,
									Math.abs(d) <= 1 ? "" : styles.slideHidden,
								].join(" ")}
								role="group"
								aria-roledescription="slide"
								aria-label={t.slider.slideOf(i + 1, total)}
								aria-hidden={!active}
								style={{
									left: `calc(${(v + d) * 100}% - ${BLEED}px)`,
									width: `calc(100% + ${BLEED * 2}px)`,
								}}>
								<SlideImage src={article.image} />
								<div className={styles.shade} />
								<Link
									to={`/news/${article.id}`}
									className={styles.link}
									tabIndex={active ? 0 : -1}
									draggable={false}
									aria-label={`${t.slider.read}: ${article.title}`}>
									<div className={styles.content}>
										<div className={styles.meta}>
											<span className={styles.badge}>{article.category}</span>
											<time dateTime={article.date} className={styles.date}>
												{formatDate(article.date, locale)}
											</time>
										</div>
										<h2 className={styles.title}>{article.title}</h2>
										<p className={styles.excerpt}>{article.excerpt}</p>
										<span className={styles.cta}>
											{t.slider.read}{" "}
											<ArrowRight size={16} aria-hidden="true" />
										</span>
									</div>
								</Link>
							</div>
						);
					})}
				</div>

				<div className={styles.footer} data-nodrag>
					<div className={styles.segments}>
						{slides.map((article, i) => (
							<button
								key={article.id}
								type="button"
								className={styles.segment}
								aria-label={t.slider.goTo(i + 1, total)}
								aria-current={i === index}
								onClick={() => goTo(i)}>
								<span className={styles.track}>
									{i < index && <span className={styles.done} />}
									{i === index && (
										<span
											key={index}
											className={styles.fill}
											style={{
												animationDuration: `${interval}ms`,
												// wait until the glide to this slide is over
												animationDelay: started ? `${transition}ms` : "0ms",
											}}
										/>
									)}
								</span>
							</button>
						))}
					</div>

					<span className={styles.counter} aria-hidden="true">
						{String(index + 1).padStart(2, "0")}
						<span className={styles.counterTotal}>
							{" / "}
							{String(total).padStart(2, "0")}
						</span>
					</span>

					<div className={styles.controls}>
						<button
							type="button"
							className={styles.ctrl}
							onClick={() => setUserPaused((p) => !p)}
							aria-label={userPaused ? t.slider.play : t.slider.pause}>
							{userPaused ? (
								<Play size={16} aria-hidden="true" />
							) : (
								<Pause size={16} aria-hidden="true" />
							)}
						</button>
						<button
							type="button"
							className={styles.ctrl}
							onClick={prev}
							aria-label={t.slider.prev}>
							<ArrowLeft size={18} aria-hidden="true" />
						</button>
						<button
							type="button"
							className={styles.ctrl}
							onClick={next}
							aria-label={t.slider.next}>
							<ArrowRight size={18} aria-hidden="true" />
						</button>
					</div>
				</div>
			</div>
		</section>
	);
}
