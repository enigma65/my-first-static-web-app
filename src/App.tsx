import { useMemo, useState } from "react";
import { fetchShowDetails, fetchShowEpisodes, searchShows } from "./api";
import { SearchBar } from "./components/SearchBar";
import { SearchResults } from "./components/SearchResults";
import { ShowCard } from "./components/ShowCard";
import { ShowDetail } from "./components/ShowDetail";
import {
  addFavourite,
  isFavourite,
  loadState,
  refreshShowEpisodes,
  removeFavourite,
  setEpisodeWatched,
  setEpisodesWatched,
  updateFavouriteShowMeta,
} from "./storage";
import type { ShowSearchResult, StoredAppState } from "./types";
import { sortFavourites } from "./utils";

type View = { name: "dashboard" } | { name: "detail"; showId: number };

export default function App() {
  const [state, setState] = useState<StoredAppState>(() => loadState());
  const [view, setView] = useState<View>({ name: "dashboard" });

  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<ShowSearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [addingIds, setAddingIds] = useState<Set<number>>(new Set());
  const [actionError, setActionError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const favouriteIds = useMemo(() => new Set(state.favourites.map((favourite) => favourite.show.id)), [
    state.favourites,
  ]);

  const sortedFavourites = useMemo(
    () => sortFavourites(state.favourites, state.episodesByShow, state.watched),
    [state.favourites, state.episodesByShow, state.watched],
  );

  async function handleSearchSubmit() {
    setSearchLoading(true);
    setSearchError(null);
    setHasSearched(true);
    try {
      const results = await searchShows(query);
      setSearchResults(results);
    } catch (error) {
      setSearchResults([]);
      setSearchError(error instanceof Error ? error.message : "Something went wrong while searching.");
    } finally {
      setSearchLoading(false);
    }
  }

  async function handleAdd(showId: number) {
    if (isFavourite(state, showId)) return;
    const result = searchResults.find((entry) => entry.show.id === showId);
    if (!result) throw new Error(`Search result for show ${showId} was not found.`);

    setActionError(null);
    setAddingIds((current) => new Set(current).add(showId));
    try {
      const episodes = await fetchShowEpisodes(showId);
      setState((current) => addFavourite(current, result.show, episodes));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not add this show. Please try again.");
    } finally {
      setAddingIds((current) => {
        const next = new Set(current);
        next.delete(showId);
        return next;
      });
    }
  }

  function handleOpenShow(showId: number) {
    setView({ name: "detail", showId });
  }

  function handleBack() {
    setView({ name: "dashboard" });
  }

  function handleToggleEpisode(episodeId: number, watched: boolean) {
    setState((current) => setEpisodeWatched(current, episodeId, watched));
  }

  function handleMarkSeasonWatched(showId: number, season: number) {
    const episodes = state.episodesByShow[showId] ?? [];
    const ids = episodes.filter((episode) => episode.season === season).map((episode) => episode.id);
    setState((current) => setEpisodesWatched(current, ids, true));
  }

  function handleMarkShowWatched(showId: number) {
    const episodes = state.episodesByShow[showId] ?? [];
    const ids = episodes.map((episode) => episode.id);
    setState((current) => setEpisodesWatched(current, ids, true));
  }

  function handleRemoveShow(showId: number) {
    setState((current) => removeFavourite(current, showId));
    setView({ name: "dashboard" });
  }

  async function handleRefreshAll() {
    setRefreshing(true);
    setActionError(null);
    try {
      for (const favourite of state.favourites) {
        const showId = favourite.show.id;
        const [freshEpisodes, freshShow] = await Promise.all([
          fetchShowEpisodes(showId),
          fetchShowDetails(showId),
        ]);
        setState((current) => {
          const withEpisodes = refreshShowEpisodes(current, showId, freshEpisodes);
          return updateFavouriteShowMeta(withEpisodes, freshShow);
        });
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not refresh shows. Please try again.");
    } finally {
      setRefreshing(false);
    }
  }

  const selectedFavourite =
    view.name === "detail" ? state.favourites.find((favourite) => favourite.show.id === view.showId) ?? null : null;

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">TV Show Tracker</h1>
        {view.name === "dashboard" ? (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleRefreshAll}
            disabled={refreshing || state.favourites.length === 0}
          >
            {refreshing ? "Refreshing..." : "Refresh all shows"}
          </button>
        ) : null}
      </header>

      {actionError ? <p className="state-message state-message--error">{actionError}</p> : null}

      {view.name === "dashboard" ? (
        <>
          <section className="app__search">
            <SearchBar query={query} onQueryChange={setQuery} onSubmit={handleSearchSubmit} loading={searchLoading} />
            <SearchResults
              results={searchResults}
              loading={searchLoading}
              error={searchError}
              favouriteIds={favouriteIds}
              addingIds={addingIds}
              onAdd={handleAdd}
              hasSearched={hasSearched}
            />
          </section>

          <section className="app__dashboard">
            <h2 className="app__section-title">Your favourites</h2>
            {state.favourites.length === 0 ? (
              <p className="state-message">No favourite shows yet. Search above to add one.</p>
            ) : (
              <ul className="show-list">
                {sortedFavourites.map((favourite) => (
                  <ShowCard
                    key={favourite.show.id}
                    favourite={favourite}
                    episodes={state.episodesByShow[favourite.show.id] ?? []}
                    watched={state.watched}
                    onOpen={handleOpenShow}
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      ) : selectedFavourite ? (
        <ShowDetail
          favourite={selectedFavourite}
          episodes={state.episodesByShow[selectedFavourite.show.id] ?? []}
          watched={state.watched}
          onBack={handleBack}
          onToggleEpisode={handleToggleEpisode}
          onMarkSeasonWatched={(season) => handleMarkSeasonWatched(selectedFavourite.show.id, season)}
          onMarkShowWatched={() => handleMarkShowWatched(selectedFavourite.show.id)}
          onRemoveShow={() => handleRemoveShow(selectedFavourite.show.id)}
        />
      ) : (
        <p className="state-message state-message--error">This show could not be found.</p>
      )}
    </div>
  );
}
