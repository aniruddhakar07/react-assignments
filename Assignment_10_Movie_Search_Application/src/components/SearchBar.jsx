import React from 'react';
import {
  Search,
  X,
  Calendar,
  Zap,
  Clock,
  Sparkles,
  RotateCcw,
  Film,
  Tv,
  Clapperboard,
  Layers,
} from 'lucide-react';

const SUGGESTED_SEARCH_CHIPS = [
  { label: 'Inception', query: 'Inception' },
  { label: 'Interstellar', query: 'Interstellar' },
  { label: 'Batman', query: 'Batman' },
  { label: 'Dune', query: 'Dune' },
  { label: 'Avengers', query: 'Avengers' },
  { label: 'Spider-Man', query: 'Spider-Man' },
  { label: 'Oppenheimer', query: 'Oppenheimer' },
  { label: 'Matrix', query: 'Matrix' },
  { label: 'Breaking Bad', query: 'Breaking Bad' },
];

const MEDIA_TYPES = [
  { id: 'all', label: 'All Types', icon: Layers },
  { id: 'movie', label: 'Movies', icon: Film },
  { id: 'series', label: 'Series', icon: Tv },
  { id: 'episode', label: 'Episodes', icon: Clapperboard },
];

export default function SearchBar({
  query,
  setQuery,
  debouncedQuery,
  isDebouncing,
  loading,
  fromCache,
  typeFilter,
  setTypeFilter,
  yearFilter,
  setYearFilter,
  recentSearches,
  onSelectQuery,
  onClearRecent,
  cacheStats,
}) {
  const hasActiveFilters = typeFilter !== 'all' || Boolean(yearFilter.trim());

  const handleResetFilters = () => {
    setTypeFilter('all');
    setYearFilter('');
  };

  return (
    <section className="search-section" aria-label="Movie search and filters">
      <div className="search-hero-card">
        <div className="search-top-row">
          <div className="search-input-wrap">
            <Search size={20} className="search-leading-icon" />
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, series, directors, or actors (e.g., Inception, Batman, Dune)..."
              aria-label="Search movies or series"
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="year-input-wrap">
            <Calendar size={16} className="year-icon" />
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              className="year-input"
              value={yearFilter}
              onChange={(e) =>
                setYearFilter(e.target.value.replace(/[^0-9]/g, ''))
              }
              placeholder="Year (e.g. 2014)"
              aria-label="Filter by release year"
            />
            {yearFilter && (
              <button
                type="button"
                className="year-clear-btn"
                onClick={() => setYearFilter('')}
                aria-label="Clear year filter"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="search-controls-row">
          <div className="type-filter-group" role="group" aria-label="Media type filter">
            {MEDIA_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`type-pill ${typeFilter === item.id ? 'active' : ''}`}
                  onClick={() => setTypeFilter(item.id)}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                type="button"
                className="reset-filter-btn"
                onClick={handleResetFilters}
                title="Reset Type and Year filters"
              >
                <RotateCcw size={13} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="telemetry-badges">
            <span
              className={`telemetry-pill ${
                isDebouncing
                  ? 'debouncing'
                  : loading
                  ? 'fetching'
                  : fromCache
                  ? 'cached'
                  : 'ready'
              }`}
            >
              <Zap size={13} />
              {isDebouncing
                ? 'Debouncing (450ms)...'
                : loading
                ? 'Querying OMDb...'
                : fromCache
                ? 'Instant Cache Hit'
                : 'Debounced & Ready'}
            </span>

            <span className="telemetry-pill mono" title="Debounced target query">
              Target: &ldquo;{debouncedQuery || '—'}&rdquo;
            </span>

            <span
              className="telemetry-pill mono"
              title="In-memory cached responses (Search / Details)"
            >
              Cache: {cacheStats.searchEntries}S / {cacheStats.detailsEntries}D
            </span>
          </div>
        </div>

        <div className="chips-container">
          <div className="chips-row">
            <span className="chips-label">
              <Sparkles size={13} />
              Trending:
            </span>
            <div className="chips-list">
              {SUGGESTED_SEARCH_CHIPS.map((chip) => {
                const isActive =
                  query.trim().toLowerCase() === chip.query.toLowerCase();
                return (
                  <button
                    key={chip.label}
                    type="button"
                    className={`query-chip ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectQuery(chip.query)}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {recentSearches.length > 0 && (
            <div className="chips-row recent-row">
              <span className="chips-label">
                <Clock size={13} />
                Recent:
              </span>
              <div className="chips-list">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="query-chip recent"
                    onClick={() => onSelectQuery(term)}
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  className="clear-recent-btn"
                  onClick={onClearRecent}
                >
                  Clear history
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
