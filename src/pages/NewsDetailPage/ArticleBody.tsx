import type {ReactNode} from "react";
import styles from "./NewsDetailPage.module.css";
import {parseBlocks} from "./parseBlocks";

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*)/g;

function inline(text: string): ReactNode[] {
	return text.split(INLINE).map((part, index) => {
		if (part.length > 4 && part.startsWith("**") && part.endsWith("**"))
			return <strong key={index}>{part.slice(2, -2)}</strong>;
		if (part.length > 2 && part.startsWith("*") && part.endsWith("*"))
			return <em key={index}>{part.slice(1, -1)}</em>;
		return part;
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
				switch (block.kind) {
					case "h2":
						return (
							<h2 key={index} className={styles.h2}>
								{inline(block.text)}
							</h2>
						);
					case "h3":
						return (
							<h3 key={index} className={styles.h3}>
								{inline(block.text)}
							</h3>
						);
					case "ul":
						return (
							<ul key={index} className={styles.list}>
								{block.items.map((item, i) => (
									<li key={i}>{inline(item)}</li>
								))}
							</ul>
						);
					case "ol":
						return (
							<ol key={index} className={`${styles.list} ${styles.numbered}`}>
								{block.items.map((item, i) => (
									<li key={i}>{inline(item)}</li>
								))}
							</ol>
						);
					default:
						return <p key={index}>{inline(block.text)}</p>;
				}
			})}
		</>
	);
}
