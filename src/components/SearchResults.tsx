import type { ShowSearchResult } from "../types";
import { stripHtml } from "../utils";

interface SearchResultsProps {
  results: ShowSearchResult[];
  loading: boolean;
  error: string | null;
  favouriteIds: Set<number>;
  addingIds: Set<number>;
  onAdd: (showId: number) => void;
  hasSearched: boolean;
}

export function SearchResults({
  results,
  loading,
  error,
  favouriteIds,
  addingIds,
  onAdd,
  hasSearched,
}: SearchResultsProps) {
  if (loading) {
    return <p className="state-message">Searching TVMaze...</p>;
  }

  if (error) {
    return <p className="state-message state-message--error">{error}</p>;
  }

  if (!hasSearched) {
    return null;
  }

  if (results.length === 0) {
    return <p className="state-message">No shows found. Try a different search.</p>;
  }

  return (
    <ul className="search-results">
      {results.map(({ show, year }) => {
        const alreadyAdded = favouriteIds.has(show.id);
        const adding = addingIds.has(show.id);
        return (
          <li key={show.id} className="search-result-card">
            {show.image ? (
              <img className="search-result-card__poster" src={show.image.medium} alt={show.name} />
            ) : (
              <div className="search-result-card__poster search-result-card__poster--placeholder">No image</div>
            )}
            <div className="search-result-card__body">
              <h3 className="search-result-card__title">
                {show.name}
                {year ? <span className="search-result-card__year"> ({year})</span> : null}
              </h3>
              <p className="search-result-card__summary">{stripHtml(show.summary) || "No summary available."}</p>
            </div>
            <button
              type="button"
              className="btn btn--primary"
              disabled={alreadyAdded || adding}
              onClick={() => onAdd(show.id)}
            >
              {alreadyAdded ? "Added" : adding ? "Adding..." : "Add"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
