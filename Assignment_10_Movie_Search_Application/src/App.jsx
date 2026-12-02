import React, { useState, useEffect, useCallback } from 'react';
import {
  Film,
  Sparkles,
  Heart,
  Layers,
  Search,
  ShieldCheck,
} from 'lucide-react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import MovieCard from './components/MovieCard';
import PaginationBar from './components/PaginationBar';
import MovieDetailsModal from './components/MovieDetailsModal';
import FavoritesView from './components/FavoritesView';
import { useDebounce } from './hooks/useDebounce';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  searchMovies,
  getMovieDetails,
  getCacheStats,
} from './api/omdb';

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { debouncedValue: debouncedQuery, isDebouncing: isQueryDebouncing } =
    useDebounce(query, 450);
  const { debouncedValue: debouncedYear, isDebouncing: isYearDebouncing } =
    useDebounce(yearFilter, 450);

  const isDebouncing = isQueryDebouncing || isYearDebouncing;

  const [favorites, setFavorites] = useLocalStorage(
    'cinepulse_favorites_v2',
    []
  );
  const [recentSearches, setRecentSearches] = useLocalStorage(
    'cinepulse_recent_searches_v2',
    []
  );

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fromCache, setFromCache] = useState(false);

  // Selected movie for the Movie Details modal
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [selectedMoviePreview, setSelectedMoviePreview] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const [cacheStats, setCacheStats] = useState(() => getCacheStats());

  // Reset to page 1 when search parameters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, typeFilter, debouncedYear]);

  // Execute live OMDb search via backend proxy when debounced query, filters, or page change
  useEffect(() => {
    const cleanTerm = debouncedQuery.trim();
    if (!cleanTerm) {
      setMovies([]);
      setTotalResults(0);
      setError('');
      setLoading(false);
      setFromCache(false);
      return;
    }

    const controller = new AbortController();
    let isMounted = true;

    async function runSearch() {
      setLoading(true);
      setError('');

      try {
        const result = await searchMovies({
          query: cleanTerm,
          type: typeFilter,
          year: debouncedYear,
          page: currentPage,
          signal: controller.signal,
        });

        if (!isMounted) return;

        if (result.Response === 'True') {
          setMovies(result.Search || []);
          setTotalResults(result.totalResults || 0);
          setFromCache(Boolean(result.fromCache));

          if (cleanTerm.length >= 2) {
            setRecentSearches((prev) => {
              const filtered = prev.filter(
                (item) => item.toLowerCase() !== cleanTerm.toLowerCase()
              );
              return [cleanTerm, ...filtered].slice(0, 8);
            });
          }
        } else {
          setMovies([]);
          setTotalResults(0);
          setFromCache(false);
          setError(result.Error || 'No matching movies or series found.');
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (isMounted) {
          setMovies([]);
          setTotalResults(0);
          setError(err.message || 'Failed to fetch search results from server.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
          setCacheStats(getCacheStats());
        }
      }
    }

    runSearch();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [
    debouncedQuery,
    typeFilter,
    debouncedYear,
    currentPage,
    setRecentSearches,
  ]);

  // Fetch full Movie Details when a movie card or favorite is selected
  useEffect(() => {
    if (!selectedMovieId) {
      setMovieDetails(null);
      setDetailsError('');
      return;
    }

    let isMounted = true;
    setDetailsLoading(true);
    setDetailsError('');

    getMovieDetails({ imdbID: selectedMovieId })
      .then((details) => {
        if (!isMounted) return;
        setMovieDetails(details);
        setCacheStats(getCacheStats());

        // Enrich saved favorite with full ratings/runtime metadata if already favorited
        setFavorites((prev) =>
          prev.map((item) =>
            item.imdbID === details.imdbID
              ? { ...item, ...details, addedAt: item.addedAt }
              : item
          )
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setDetailsError(err.message || 'Could not load movie details.');
      })
      .finally(() => {
        if (isMounted) setDetailsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedMovieId, setFavorites]);

  const handleSelectMovie = useCallback((movie) => {
    setSelectedMoviePreview(movie);
    setSelectedMovieId(movie.imdbID);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedMovieId(null);
    setSelectedMoviePreview(null);
    setMovieDetails(null);
  }, []);

  const isMovieFavorite = useCallback(
    (imdbID) => favorites.some((fav) => fav.imdbID === imdbID),
    [favorites]
  );

  const handleToggleFavorite = useCallback(
    (movie) => {
      if (!movie || !movie.imdbID) return;
      setFavorites((prev) => {
        const exists = prev.some((item) => item.imdbID === movie.imdbID);
        if (exists) {
          return prev.filter((item) => item.imdbID !== movie.imdbID);
        }
        return [{ ...movie, addedAt: Date.now() }, ...prev];
      });
    },
    [setFavorites]
  );

  const handleSelectQuery = (selectedTerm) => {
    setActiveTab('search');
    setQuery(selectedTerm);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isIdle = !debouncedQuery.trim() && !loading;

  return (
    <div className="app-shell">
      <div className="ambient-glow glow-one" aria-hidden="true" />
      <div className="ambient-glow glow-two" aria-hidden="true" />

      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favoritesCount={favorites.length}
      />

      <main className="main-container">
        {activeTab === 'search' ? (
          <>
            <SearchBar
              query={query}
              setQuery={setQuery}
              debouncedQuery={debouncedQuery}
              isDebouncing={isDebouncing}
              loading={loading}
              fromCache={fromCache}
              typeFilter={typeFilter}
              setTypeFilter={setTypeFilter}
              yearFilter={yearFilter}
              setYearFilter={setYearFilter}
              recentSearches={recentSearches}
              onSelectQuery={handleSelectQuery}
              onClearRecent={() => setRecentSearches([])}
              cacheStats={cacheStats}
            />

            {/* Quick Select from Favorites Strip right on the Search Page */}
            {favorites.length > 0 && (
              <div className="inline-favorites-strip">
                <div className="inline-fav-left">
                  <Heart size={14} className="fav-strip-heart" fill="currentColor" />
                  <span>Select from Favorites ({favorites.length}):</span>
                </div>
                <div className="inline-fav-chips">
                  {favorites.slice(0, 8).map((fav) => (
                    <button
                      key={fav.imdbID}
                      type="button"
                      className="inline-fav-chip"
                      onClick={() => handleSelectMovie(fav)}
                      title={`Open details for ${fav.Title} (${fav.Year})`}
                    >
                      <span>{fav.Title}</span>
                      <span className="mono">({fav.Year})</span>
                    </button>
                  ))}
                  {favorites.length > 8 && (
                    <button
                      type="button"
                      className="inline-fav-more"
                      onClick={() => setActiveTab('favorites')}
                    >
                      +{favorites.length - 8} more
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Results Header Bar */}
            <div className="results-toolbar">
              <div className="results-heading-group">
                <h2 className="results-heading">
                  <Layers size={18} />
                  <span>Search Results</span>
                </h2>
                {totalResults > 0 && (
                  <span className="results-count-pill">
                    {totalResults} {totalResults === 1 ? 'Title' : 'Titles'} Found
                  </span>
                )}
              </div>

              <div className="results-source-info">
                <span className="source-indicator">
                  <ShieldCheck size={13} />
                  Source: <strong>Live OMDb API (Backend Proxy)</strong>
                </span>
              </div>
            </div>

            {/* Loading / Idle / Error / Results Grid */}
            {loading ? (
              <div className="movies-grid" aria-busy="true">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="movie-card-skeleton">
                    <div className="skeleton-poster" />
                    <div className="skeleton-lines">
                      <div className="skeleton-line short" />
                      <div className="skeleton-line long" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isIdle ? (
              <div className="empty-state-card">
                <div className="empty-state-icon">
                  <Search size={34} />
                </div>
                <h3>Search Movies &amp; Series on OMDb</h3>
                <p>
                  Type any title in the search bar above or click one of the
                  suggested titles (like <strong>Inception</strong>,{' '}
                  <strong>Batman</strong>, or <strong>Interstellar</strong>) to
                  fetch live posters, ratings, and full details from OMDb.
                </p>
              </div>
            ) : error ? (
              <div className="empty-state-card">
                <div className="empty-state-icon">
                  <Film size={34} />
                </div>
                <h3>{error}</h3>
                <p>
                  Try searching for another title such as{' '}
                  <strong>Inception</strong>, <strong>Batman</strong>,{' '}
                  <strong>Dune</strong>, or <strong>Spider-Man</strong>, or clear
                  the year/type filters.
                </p>
                <div className="empty-state-actions">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => {
                      setQuery('');
                      setTypeFilter('all');
                      setYearFilter('');
                    }}
                  >
                    <Sparkles size={15} />
                    <span>Clear Search &amp; Filters</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="movies-grid">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      isFavorite={isMovieFavorite(movie.imdbID)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelectMovie={handleSelectMovie}
                    />
                  ))}
                </div>

                <PaginationBar
                  currentPage={currentPage}
                  totalResults={totalResults}
                  pageSize={10}
                  onPageChange={handlePageChange}
                  disabled={loading}
                />
              </>
            )}
          </>
        ) : (
          <FavoritesView
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectMovie={handleSelectMovie}
            onClearFavorites={() => setFavorites([])}
            onExploreCatalog={() => setActiveTab('search')}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            <strong>CinePulse</strong> — Assignment 10: Movie Search Application
            (OMDb API, Debouncing &amp; Search Optimization)
          </span>
          <span className="mono">
            React 19 • Custom useDebounce (450ms) • Backend OMDb Proxy
          </span>
        </div>
      </footer>

      {selectedMovieId && (
        <MovieDetailsModal
          movie={movieDetails || selectedMoviePreview}
          loading={detailsLoading}
          error={detailsError}
          isFavorite={isMovieFavorite(selectedMovieId)}
          onToggleFavorite={handleToggleFavorite}
          onClose={handleCloseDetails}
          favorites={favorites}
          onSelectMovie={handleSelectMovie}
        />
      )}
    </div>
  );
}
