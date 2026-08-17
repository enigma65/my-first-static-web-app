import type { Episode, FavouriteShow, WatchedEpisodeMap } from "../types";
import { countWatched, formatDate, formatDateTime, getNextUnwatchedEpisode } from "../utils";

interface ShowCardProps {
  favourite: FavouriteShow;
  episodes: Episode[];
  watched: WatchedEpisodeMap;
  onOpen: (showId: number) => void;
}

export function ShowCard({ favourite, episodes, watched, onOpen }: ShowCardProps) {
  const { show } = favourite;
  const nextEpisode = getNextUnwatchedEpisode(episodes, watched);
  const watchedCount = countWatched(episodes, watched);
  const hasAvailableUnwatched = Boolean(nextEpisode);

  return (
    <li
      className={`show-card${hasAvailableUnwatched ? " show-card--attention" : ""}`}
      onClick={() => onOpen(show.id)}
    >
      {hasAvailableUnwatched ? <span className="show-card__badge">New episode</span> : null}
      {show.image ? (
        <img className="show-card__poster" src={show.image.medium} alt={show.name} />
      ) : (
        <div className="show-card__poster show-card__poster--placeholder">No image</div>
      )}
      <div className="show-card__body">
        <h3 className="show-card__title">{show.name}</h3>
        <div className="show-card__meta">
          {show.status ? <span className="tag">{show.status}</span> : null}
          {show.network || show.webChannel ? <span className="tag">{show.network ?? show.webChannel}</span> : null}
        </div>
        <p className="show-card__progress">
          {watchedCount} / {episodes.length} episodes watched
        </p>
        <p className="show-card__next">
          {nextEpisode ? (
            <>
              Next unwatched: S{nextEpisode.season}E{nextEpisode.number ?? "?"} &ndash; {nextEpisode.name} (
              {formatDate(nextEpisode.airdate)})
            </>
          ) : (
            "No available unwatched episodes"
          )}
        </p>
        <p className="show-card__updated">Last updated: {formatDateTime(favourite.lastRefreshedAt)}</p>
      </div>
    </li>
  );
}
