import {NewsCard} from "../../components/NewsCard/NewsCard";
import type {Article} from "../../schemas";
import {NewsGrid} from "../../components/NewsGrid/NewsGrid";

interface HomeGridProps {
	articles: Article[];
}

/** Responsive article grid — no list element to avoid browser bullet defaults. */
export function HomeGrid({articles}: HomeGridProps): React.ReactElement {
	return (
		<NewsGrid>
			{articles.map((item) => (
				<NewsCard key={item.id} article={item} />
			))}
		</NewsGrid>
	);
}
