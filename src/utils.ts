import type { Episode, FavouriteShow, WatchedEpisodeMap } from "./types";

// TVMaze summaries contain HTML (usually <p> tags). Strip it for plain-text display.
export function stripHtml(html: string | null): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// An episode is "available and unwatched" when it has aired (today or earlier)
// and has not been ticked as watched. Episodes without an air date, or with a
// future air date, never count.
export function isAvailableUnwatched(episode: Episode, watched: WatchedEpisodeMap): boolean {
  if (!episode.airdate) return false;
  if (episode.airdate > todayIsoDate()) return false;
  return !watched[episode.id];
}

export function isFutureEpisode(episode: Episode): boolean {
  if (!episode.airdate) return false;
  return episode.airdate > todayIsoDate();
}

export function isWatched(episode: Episode, watched: WatchedEpisodeMap): boolean {
  return Boolean(watched[episode.id]);
}

// Earliest available-and-unwatched episode by air date, if any.
export function getNextUnwatchedEpisode(episodes: Episode[], watched: WatchedEpisodeMap): Episode | null {
  const candidates = episodes.filter((episode) => isAvailableUnwatched(episode, watched));
  if (candidates.length === 0) return null;
  return candidates.reduce((earliest, current) =>
    (current.airdate as string) < (earliest.airdate as string) ? current : earliest,
  );
}

export function countWatched(episodes: Episode[], watched: WatchedEpisodeMap): number {
  return episodes.filter((episode) => Boolean(watched[episode.id])).length;
}

export function groupEpisodesBySeason(episodes: Episode[]): Map<number, Episode[]> {
  const bySeason = new Map<number, Episode[]>();
  for (const episode of episodes) {
    const list = bySeason.get(episode.season) ?? [];
    list.push(episode);
    bySeason.set(episode.season, list);
  }
  for (const list of bySeason.values()) {
    list.sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
  }
  return new Map([...bySeason.entries()].sort((a, b) => a[0] - b[0]));
}

// Shows with an available unwatched episode first (most urgent next-air-date
// first among those), then everything else alphabetically by name.
export function sortFavourites(
  favourites: FavouriteShow[],
  episodesByShow: Record<number, Episode[]>,
  watched: WatchedEpisodeMap,
): FavouriteShow[] {
  const withNextEpisode = favourites.map((favourite) => {
    const episodes = episodesByShow[favourite.show.id] ?? [];
    const next = getNextUnwatchedEpisode(episodes, watched);
    return { favourite, next };
  });

  return withNextEpisode
    .sort((a, b) => {
      if (a.next && b.next) return (a.next.airdate as string).localeCompare(b.next.airdate as string);
      if (a.next && !b.next) return -1;
      if (!a.next && b.next) return 1;
      return a.favourite.show.name.localeCompare(b.favourite.show.name);
    })
    .map((entry) => entry.favourite);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "Unknown";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "Never";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
