// Core domain types for the TV show tracker.
// These are the shapes we normalise TVMaze API responses into
// and the shapes we persist to localStorage.

export interface ShowImage {
  medium: string;
  original: string;
}

export interface Show {
  id: number;
  name: string;
  image: ShowImage | null;
  status: string | null;
  network: string | null;
  webChannel: string | null;
  summary: string | null;
  premiered: string | null;
}

export interface Episode {
  id: number;
  showId: number;
  season: number;
  number: number | null;
  name: string;
  airdate: string | null;
  runtime: number | null;
}

export interface FavouriteShow {
  show: Show;
  addedAt: string;
  lastRefreshedAt: string | null;
}

// Maps episode id -> watched (true). Absence of a key means unwatched.
export type WatchedEpisodeMap = Record<number, true>;

export interface StoredAppState {
  favourites: FavouriteShow[];
  episodesByShow: Record<number, Episode[]>;
  watched: WatchedEpisodeMap;
}

export interface ShowSearchResult {
  show: Show;
  year: number | null;
}
