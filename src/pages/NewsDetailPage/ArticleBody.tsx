import type {ReactNode} from "react";
import styles from "./NewsDetailPage.module.css";
import {parseBlocks, parseInline} from "../../utils/articleMarkup";

function inline(text: string): ReactNode[] {
	return parseInline(text).map((piece, index) => {
		if (piece.bold && piece.italic)
			return (
				<strong key={index}>
					<em>{piece.text}</em>
				</strong>
			);
		if (piece.bold) return <strong key={index}>{piece.text}</strong>;
		if (piece.italic) return <em key={index}>{piece.text}</em>;
		return piece.text;
	});
}

export function ArticleBody({
	content,
}: {
	content: string | undefined;
}): React.ReactElement {
	return (
		<>
			{parseBlocks(content).map((block, index) => {
				// Only a deliberate choice of the journalist; otherwise the stylesheet decides (paragraphs justified)
				const style = block.align ? {textAlign: block.align} : undefined;
				switch (block.kind) {
					case "h2":
						return (
							<h2 key={index} className={styles.h2} style={style}>
								{inline(block.text)}
							</h2>
						);
					case "h3":
						return (
							<h3 key={index} className={styles.h3} style={style}>
								{inline(block.text)}
							</h3>
						);
					case "ul":
						return (
							<ul key={index} className={styles.list} style={style}>
								{block.items.map((item, i) => (
									<li key={i}>{inline(item)}</li>
								))}
							</ul>
						);
					case "ol":
						return (
							<ol
								key={index}
								className={`${styles.list} ${styles.numbered}`}
								style={style}>
								{block.items.map((item, i) => (
									<li key={i}>{inline(item)}</li>
								))}
							</ol>
						);
					default:
						return (
							<p key={index} style={style}>
								{inline(block.text)}
							</p>
						);
				}
			})}
		</>
	);
}
