import type { Episode, WatchedEpisodeMap } from "../types";
import { formatDate, isAvailableUnwatched, isFutureEpisode, isWatched } from "../utils";

interface EpisodeRowProps {
  episode: Episode;
  watched: WatchedEpisodeMap;
  onToggle: (episodeId: number, watched: boolean) => void;
}

export function EpisodeRow({ episode, watched, onToggle }: EpisodeRowProps) {
  const watchedNow = isWatched(episode, watched);
  const available = isAvailableUnwatched(episode, watched);
  const upcoming = isFutureEpisode(episode);

  const rowClass = [
    "episode-row",
    watchedNow ? "episode-row--watched" : "",
    available ? "episode-row--available" : "",
    upcoming ? "episode-row--upcoming" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className={rowClass}>
      <label className="episode-row__watched">
        <input
          type="checkbox"
          checked={watchedNow}
          onChange={(event) => onToggle(episode.id, event.target.checked)}
          aria-label={`Mark ${episode.name} as watched`}
        />
      </label>
      <span className="episode-row__number">E{episode.number ?? "?"}</span>
      <span className="episode-row__name">{episode.name}</span>
      <span className="episode-row__airdate">{formatDate(episode.airdate)}</span>
      <span className="episode-row__runtime">{episode.runtime ? `${episode.runtime} min` : "-"}</span>
      {upcoming ? <span className="episode-row__flag">Upcoming</span> : null}
      {available ? <span className="episode-row__flag episode-row__flag--available">New</span> : null}
    </li>
  );
}
