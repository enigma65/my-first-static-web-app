// All TVMaze API access lives here.

import type { Episode, Show, ShowSearchResult } from "./types";

const BASE_URL = "https://api.tvmaze.com";

interface TvMazeImage {
  medium?: string | null;
  original?: string | null;
}

interface TvMazeNetwork {
  name?: string | null;
}

interface TvMazeShow {
  id: number;
  name: string;
  image?: TvMazeImage | null;
  status?: string | null;
  network?: TvMazeNetwork | null;
  webChannel?: TvMazeNetwork | null;
  summary?: string | null;
  premiered?: string | null;
}

interface TvMazeSearchResult {
  show: TvMazeShow;
}

interface TvMazeEpisode {
  id: number;
  name: string;
  season: number;
  number: number | null;
  airdate?: string | null;
  runtime?: number | null;
}

function mapShow(raw: TvMazeShow): Show {
  return {
    id: raw.id,
    name: raw.name,
    image: raw.image?.medium
      ? { medium: raw.image.medium, original: raw.image.original ?? raw.image.medium }
      : null,
    status: raw.status ?? null,
    network: raw.network?.name ?? null,
    webChannel: raw.webChannel?.name ?? null,
    summary: raw.summary ?? null,
    premiered: raw.premiered ?? null,
  };
}

function mapEpisode(raw: TvMazeEpisode, showId: number): Episode {
  return {
    id: raw.id,
    showId,
    season: raw.season,
    number: raw.number ?? null,
    name: raw.name,
    airdate: raw.airdate || null,
    runtime: raw.runtime ?? null,
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Network error while contacting TVMaze. Check your connection and try again.");
  }
  if (!response.ok) {
    throw new Error(`TVMaze request failed (${response.status}) for ${url}`);
  }
  return (await response.json()) as T;
}

export async function searchShows(query: string): Promise<ShowSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const results = await fetchJson<TvMazeSearchResult[]>(
    `${BASE_URL}/search/shows?q=${encodeURIComponent(trimmed)}`,
  );
  return results.map((result) => {
    const show = mapShow(result.show);
    const year = show.premiered ? Number.parseInt(show.premiered.slice(0, 4), 10) : null;
    return { show, year: Number.isNaN(year) ? null : year };
  });
}

export async function fetchShowDetails(showId: number): Promise<Show> {
  const raw = await fetchJson<TvMazeShow>(`${BASE_URL}/shows/${showId}`);
  return mapShow(raw);
}

export async function fetchShowEpisodes(showId: number): Promise<Episode[]> {
  const raw = await fetchJson<TvMazeEpisode[]>(`${BASE_URL}/shows/${showId}/episodes`);
  return raw.map((episode) => mapEpisode(episode, showId));
}
