import type { Episode, FavouriteShow, WatchedEpisodeMap } from "../types";
import { countWatched, formatDateTime, groupEpisodesBySeason, stripHtml } from "../utils";
import { SeasonAccordion } from "./SeasonAccordion";

interface ShowDetailProps {
  favourite: FavouriteShow;
  episodes: Episode[];
  watched: WatchedEpisodeMap;
  onBack: () => void;
  onToggleEpisode: (episodeId: number, watched: boolean) => void;
  onMarkSeasonWatched: (season: number) => void;
  onMarkShowWatched: () => void;
  onRemoveShow: () => void;
}

export function ShowDetail({
  favourite,
  episodes,
  watched,
  onBack,
  onToggleEpisode,
  onMarkSeasonWatched,
  onMarkShowWatched,
  onRemoveShow,
}: ShowDetailProps) {
  const { show } = favourite;
  const bySeason = groupEpisodesBySeason(episodes);
  const watchedCount = countWatched(episodes, watched);

  function handleRemove() {
    if (window.confirm(`Remove "${show.name}" from your favourites? This cannot be undone.`)) {
      onRemoveShow();
    }
  }

  return (
    <div className="show-detail">
      <button type="button" className="btn btn--link" onClick={onBack}>
        &larr; Back to dashboard
      </button>

      <div className="show-detail__header">
        {show.image ? (
          <img className="show-detail__poster" src={show.image.original} alt={show.name} />
        ) : (
          <div className="show-detail__poster show-detail__poster--placeholder">No image</div>
        )}
        <div className="show-detail__info">
          <h2 className="show-detail__title">{show.name}</h2>
          <div className="show-card__meta">
            {show.status ? <span className="tag">{show.status}</span> : null}
            {show.network || show.webChannel ? <span className="tag">{show.network ?? show.webChannel}</span> : null}
          </div>
          <p className="show-detail__summary">{stripHtml(show.summary) || "No summary available."}</p>
          <p className="show-detail__progress">
            {watchedCount} / {episodes.length} episodes watched
          </p>
          <p className="show-card__updated">Last updated: {formatDateTime(favourite.lastRefreshedAt)}</p>
          <div className="show-detail__actions">
            <button type="button" className="btn btn--primary" onClick={onMarkShowWatched}>
              Mark show watched
            </button>
            <button type="button" className="btn btn--danger" onClick={handleRemove}>
              Remove show
            </button>
          </div>
        </div>
      </div>

      <div className="show-detail__seasons">
        {episodes.length === 0 ? (
          <p className="state-message">No episode data available for this show yet.</p>
        ) : (
          [...bySeason.entries()].map(([season, seasonEpisodes], index) => (
            <SeasonAccordion
              key={season}
              season={season}
              episodes={seasonEpisodes}
              watched={watched}
              onToggleEpisode={onToggleEpisode}
              onMarkSeasonWatched={onMarkSeasonWatched}
              defaultOpen={index === 0}
            />
          ))
        )}
      </div>
    </div>
  );
}
