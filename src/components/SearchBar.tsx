import type { FormEvent } from "react";

interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export function SearchBar({ query, onQueryChange, onSubmit, loading }: SearchBarProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="search"
        className="search-bar__input"
        placeholder="Search for a TV show..."
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        aria-label="Search for a TV show"
      />
      <button type="submit" className="btn btn--primary" disabled={loading || query.trim().length === 0}>
        {loading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
