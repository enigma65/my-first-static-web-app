import { useState } from "react";
import type { Episode, WatchedEpisodeMap } from "../types";
import { countWatched } from "../utils";
import { EpisodeRow } from "./EpisodeRow";

interface SeasonAccordionProps {
  season: number;
  episodes: Episode[];
  watched: WatchedEpisodeMap;
  onToggleEpisode: (episodeId: number, watched: boolean) => void;
  onMarkSeasonWatched: (season: number) => void;
  defaultOpen?: boolean;
}

export function SeasonAccordion({
  season,
  episodes,
  watched,
  onToggleEpisode,
  onMarkSeasonWatched,
  defaultOpen = false,
}: SeasonAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const watchedCount = countWatched(episodes, watched);

  return (
    <div className="season-accordion">
      <div className="season-accordion__header" onClick={() => setOpen((value) => !value)}>
        <span className="season-accordion__toggle">{open ? "▾" : "▸"}</span>
        <h3 className="season-accordion__title">Season {season}</h3>
        <span className="season-accordion__progress">
          {watchedCount} / {episodes.length} watched
        </span>
        <button
          type="button"
          className="btn btn--secondary btn--small"
          onClick={(event) => {
            event.stopPropagation();
            onMarkSeasonWatched(season);
          }}
        >
          Mark season watched
        </button>
      </div>
      {open ? (
        <ul className="episode-list">
          {episodes.map((episode) => (
            <EpisodeRow key={episode.id} episode={episode} watched={watched} onToggle={onToggleEpisode} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
