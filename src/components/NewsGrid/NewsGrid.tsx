import type {CSSProperties, ReactNode} from "react";
import styles from "./NewsGrid.module.css";

interface NewsGridProps {
	children: ReactNode;
	style?: CSSProperties;
	"aria-busy"?: boolean;
}

/** Card grid with equal-width cards and a centered last row. */
export function NewsGrid({
	children,
	style,
	"aria-busy": ariaBusy,
}: NewsGridProps): React.ReactElement {
	return (
		<div className={styles.grid} style={style} aria-busy={ariaBusy}>
			{children}
		</div>
	);
}
