import React, { useState, useMemo } from 'react';
import {
  Heart,
  Trash2,
  Search,
  ArrowUpDown,
  Compass,
  Sparkles,
} from 'lucide-react';
import MovieCard from './MovieCard';

export default function FavoritesView({
  favorites,
  onToggleFavorite,
  onSelectMovie,
  onClearFavorites,
  onExploreCatalog,
}) {
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState('added');

  const filteredFavorites = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const list = favorites.filter((item) => {
      if (!query) return true;
      return (
        item.Title?.toLowerCase().includes(query) ||
        item.Year?.toLowerCase().includes(query) ||
        item.Type?.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') {
        return (a.Title || '').localeCompare(b.Title || '');
      }
      if (sortBy === 'year') {
        return parseInt(b.Year, 10) - parseInt(a.Year, 10);
      }
      if (sortBy === 'rating') {
        const rA = parseFloat(a.imdbRating) || 0;
        const rB = parseFloat(b.imdbRating) || 0;
        return rB - rA;
      }
      return (b.addedAt || 0) - (a.addedAt || 0);
    });
  }, [favorites, filterText, sortBy]);

  if (favorites.length === 0) {
    return (
      <section className="empty-favorites-card">
        <div className="empty-fav-icon">
          <Heart size={36} />
        </div>
        <h2>Your Favorites Watchlist is Empty</h2>
        <p>
          Click the heart button on any movie card or inside the Movie Details
          view to save your favorite films and series here for quick selection.
        </p>
        <button
          type="button"
          className="primary-btn"
          onClick={onExploreCatalog}
        >
          <Compass size={16} />
          <span>Explore Movies &amp; Series</span>
        </button>
      </section>
    );
  }

  return (
    <section className="favorites-section" aria-label="Saved favorite movies">
      <div className="favorites-header-card">
        <div className="favorites-title-group">
          <h2>
            <Heart size={20} className="fav-header-heart" fill="currentColor" />
            <span>Saved Favorites Collection</span>
            <span className="fav-total-badge">{favorites.length}</span>
          </h2>
          <p>
            Select any title below to inspect its full OMDb details, cast, plot,
            and multi-source ratings.
          </p>
        </div>

        <div className="favorites-controls">
          <div className="fav-search-box">
            <Search size={15} />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter favorites..."
              aria-label="Filter saved favorites"
            />
          </div>

          <div className="fav-sort-box">
            <ArrowUpDown size={14} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort favorites"
            >
              <option value="added">Sort: Recently Added</option>
              <option value="rating">Sort: Highest IMDb Rating</option>
              <option value="year">Sort: Release Year (Newest)</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>

          <button
            type="button"
            className="danger-outline-btn"
            onClick={onClearFavorites}
          >
            <Trash2 size={14} />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Quick Select Bar */}
      <div className="fav-quick-select-bar">
        <span className="fav-quick-label">
          <Sparkles size={13} /> Quick Select Favorite:
        </span>
        <div className="fav-quick-pills">
          {favorites.map((fav) => (
            <button
              key={fav.imdbID}
              type="button"
              className="fav-quick-pill"
              onClick={() => onSelectMovie(fav)}
            >
              <span>{fav.Title}</span>
              <span className="mono">({fav.Year})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="movies-grid">
        {filteredFavorites.map((movie) => (
          <MovieCard
            key={movie.imdbID}
            movie={movie}
            isFavorite={true}
            onToggleFavorite={onToggleFavorite}
            onSelectMovie={onSelectMovie}
          />
        ))}
      </div>
    </section>
  );
}
