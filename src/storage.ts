// All localStorage persistence lives here. Nothing outside this file
// should call localStorage directly.

import type { Episode, Show, StoredAppState } from "./types";

const STORAGE_KEY = "tv-tracker-state-v1";

function emptyState(): StoredAppState {
  return { favourites: [], episodesByShow: {}, watched: {} };
}

export function loadState(): StoredAppState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as StoredAppState;
    return {
      favourites: parsed.favourites ?? [],
      episodesByShow: parsed.episodesByShow ?? {},
      watched: parsed.watched ?? {},
    };
  } catch {
    return emptyState();
  }
}

function saveState(state: StoredAppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function isFavourite(state: StoredAppState, showId: number): boolean {
  return state.favourites.some((favourite) => favourite.show.id === showId);
}

export function addFavourite(state: StoredAppState, show: Show, episodes: Episode[]): StoredAppState {
  if (isFavourite(state, show.id)) return state;
  const now = new Date().toISOString();
  const next: StoredAppState = {
    ...state,
    favourites: [...state.favourites, { show, addedAt: now, lastRefreshedAt: now }],
    episodesByShow: { ...state.episodesByShow, [show.id]: episodes },
  };
  saveState(next);
  return next;
}

export function removeFavourite(state: StoredAppState, showId: number): StoredAppState {
  const { [showId]: _removed, ...restEpisodes } = state.episodesByShow;
  const removedEpisodeIds = new Set((state.episodesByShow[showId] ?? []).map((episode) => episode.id));
  const nextWatched = { ...state.watched };
  for (const id of removedEpisodeIds) delete nextWatched[id];

  const next: StoredAppState = {
    ...state,
    favourites: state.favourites.filter((favourite) => favourite.show.id !== showId),
    episodesByShow: restEpisodes,
    watched: nextWatched,
  };
  saveState(next);
  return next;
}

export function setEpisodeWatched(state: StoredAppState, episodeId: number, watched: boolean): StoredAppState {
  const nextWatched = { ...state.watched };
  if (watched) {
    nextWatched[episodeId] = true;
  } else {
    delete nextWatched[episodeId];
  }
  const next: StoredAppState = { ...state, watched: nextWatched };
  saveState(next);
  return next;
}

export function setEpisodesWatched(state: StoredAppState, episodeIds: number[], watched: boolean): StoredAppState {
  const nextWatched = { ...state.watched };
  for (const id of episodeIds) {
    if (watched) {
      nextWatched[id] = true;
    } else {
      delete nextWatched[id];
    }
  }
  const next: StoredAppState = { ...state, watched: nextWatched };
  saveState(next);
  return next;
}

// Merges freshly fetched episodes into storage: keeps watched state for
// episodes that already existed, and adds newly discovered ones as unwatched.
export function refreshShowEpisodes(state: StoredAppState, showId: number, freshEpisodes: Episode[]): StoredAppState {
  const next: StoredAppState = {
    ...state,
    episodesByShow: { ...state.episodesByShow, [showId]: freshEpisodes },
    favourites: state.favourites.map((favourite) =>
      favourite.show.id === showId
        ? { ...favourite, lastRefreshedAt: new Date().toISOString() }
        : favourite,
    ),
  };
  saveState(next);
  return next;
}

export function updateFavouriteShowMeta(state: StoredAppState, show: Show): StoredAppState {
  const next: StoredAppState = {
    ...state,
    favourites: state.favourites.map((favourite) =>
      favourite.show.id === show.id ? { ...favourite, show } : favourite,
    ),
  };
  saveState(next);
  return next;
}
