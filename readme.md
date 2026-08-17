# TV Show Tracker

A locally runnable React + TypeScript + Vite app for tracking favourite TV shows,
their seasons/episodes, and which episodes you've watched. There is no backend —
all data (favourites, episodes, watched state) is stored in the browser's
`localStorage`, and show/episode data comes live from the
[TVMaze API](https://www.tvmaze.com/api).

## Running it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`).

Other scripts:

```bash
npm run build    # type-check and build a production bundle to dist/
npm run preview  # preview the production build locally
```

## Features

- **Search** for shows via TVMaze and add them to your favourites.
- **Dashboard** listing favourite shows, each with poster, status, network/web
  channel, watched/total episode counts, next unwatched episode, and last
  updated time.
- Shows with a **newly available unwatched episode** are badged and sorted to
  the top of the dashboard; everything else is sorted alphabetically.
- **Show detail view** with seasons grouped and collapsible, per-episode
  watched checkboxes, "mark season watched", "mark show watched", and
  "remove show".
- **Refresh all shows** re-fetches episodes and show metadata for every
  favourite, preserving existing watched state and adding any newly
  discovered episodes as unwatched.
- Visual states for watched (subdued/struck-through), newly available
  unwatched (highlighted), and upcoming/future (marked as upcoming) episodes.
- Empty/loading/error states for search, favourites, and refresh.

## Project structure

```
src/
  api.ts                  TVMaze API access + response mapping
  storage.ts               localStorage persistence (single source of truth)
  types.ts                 Show / Episode / FavouriteShow / WatchedEpisodeMap / StoredAppState
  utils.ts                 stripHtml, availability/sorting logic, formatting
  App.tsx                  top-level state and view wiring
  components/
    SearchBar.tsx
    SearchResults.tsx
    ShowCard.tsx
    ShowDetail.tsx
    SeasonAccordion.tsx
    EpisodeRow.tsx
```

## "New episode available" rule

An episode counts as a newly available unwatched episode when:

- it has an air date,
- that air date is today or earlier, and
- it is not marked watched.

Future-dated episodes never count, even if unwatched.

## Data model

- `Show` — normalised TVMaze show metadata (id, name, image, status, network,
  webChannel, summary, premiered).
- `Episode` — normalised TVMaze episode metadata, tagged with `showId`.
- `FavouriteShow` — a saved show plus `addedAt` and `lastRefreshedAt`
  timestamps.
- `WatchedEpisodeMap` — a `{ [episodeId]: true }` map; absence means
  unwatched.
- `StoredAppState` — the full shape persisted to `localStorage`:
  `{ favourites, episodesByShow, watched }`.

## Assumptions

- "Year" in search results is derived from the show's `premiered` date.
- A show's episodes are treated as a flat list grouped by `season` number as
  returned by TVMaze (specials with season `0`, if present, appear as their
  own group).
- Watched state is tracked globally by episode id, so refreshing a show's
  episode list can never lose existing watched state — only newly discovered
  episode ids are added, unwatched.
- "Last updated" on a show card is the timestamp it was added or last
  refreshed, not a TVMaze-side update time (TVMaze doesn't expose one).

## Known limitations of the TVMaze API

- No authentication is required, but the API is rate-limited; refreshing many
  favourites in quick succession can occasionally be throttled.
- Air dates are calendar dates without a time or timezone, so "available
  today" is judged by local calendar date, not exact air time.
- Some shows have incomplete or missing images, summaries, network/web
  channel, or runtime data — the UI falls back to placeholders/"-" where
  TVMaze doesn't provide a value.
- Episode data for unaired/announced shows may be sparse or entirely absent
  until TVMaze's schedule is updated.
