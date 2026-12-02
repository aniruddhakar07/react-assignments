import React, { useEffect } from 'react';
import {
  X,
  Heart,
  Star,
  Calendar,
  Clock,
  Award,
  Globe,
  DollarSign,
  User,
  Users,
  PenTool,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import MoviePoster from './MoviePoster';

/**
 * Extracts normalized percentage (0-100) from OMDb rating value strings
 * such as "8.8/10", "87%", or "74/100" for visual score bars.
 */
function parseRatingPercent(valueStr = '') {
  if (!valueStr || valueStr === 'N/A') return null;
  if (valueStr.includes('%')) {
    const num = parseFloat(valueStr.replace('%', ''));
    return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : null;
  }
  if (valueStr.includes('/100')) {
    const num = parseFloat(valueStr.split('/')[0]);
    return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : null;
  }
  if (valueStr.includes('/10')) {
    const num = parseFloat(valueStr.split('/')[0]);
    return Number.isFinite(num) ? Math.min(100, Math.max(0, num * 10)) : null;
  }
  const plain = parseFloat(valueStr);
  if (Number.isFinite(plain)) {
    return plain <= 10 ? plain * 10 : Math.min(100, plain);
  }
  return null;
}

export default function MovieDetailsModal({
  movie,
  loading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
  favorites = [],
  onSelectMovie,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!movie && !loading) return null;

  const genres =
    movie?.Genre && movie.Genre !== 'N/A'
      ? movie.Genre.split(',').map((g) => g.trim())
      : [];

  // Build standardized multi-source ratings cards (IMDb, Rotten Tomatoes, Metacritic)
  const ratingsList = Array.isArray(movie?.Ratings) ? movie.Ratings : [];
  const rtEntry = ratingsList.find((r) =>
    r.Source?.toLowerCase().includes('rotten')
  );
  const mcEntry = ratingsList.find((r) =>
    r.Source?.toLowerCase().includes('metacritic')
  );

  const imdbValue =
    movie?.imdbRating && movie.imdbRating !== 'N/A'
      ? `${movie.imdbRating}/10`
      : ratingsList.find((r) =>
          r.Source?.toLowerCase().includes('internet movie')
        )?.Value || 'N/A';

  const rtValue = rtEntry?.Value || 'N/A';
  const mcValue =
    mcEntry?.Value ||
    (movie?.Metascore && movie.Metascore !== 'N/A'
      ? `${movie.Metascore}/100`
      : 'N/A');

  const ratingCards = [
    {
      id: 'imdb',
      label: 'IMDb Rating',
      sub:
        movie?.imdbVotes && movie.imdbVotes !== 'N/A'
          ? `${movie.imdbVotes} votes`
          : 'User Score',
      value: imdbValue,
      percent: parseRatingPercent(imdbValue),
      accentClass: 'gold',
    },
    {
      id: 'rt',
      label: 'Rotten Tomatoes',
      sub: 'Tomatometer Critics',
      value: rtValue,
      percent: parseRatingPercent(rtValue),
      accentClass: 'crimson',
    },
    {
      id: 'mc',
      label: 'Metacritic',
      sub: 'Metascore Weighted',
      value: mcValue,
      percent: parseRatingPercent(mcValue),
      accentClass: 'emerald',
    },
  ];

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-movie-title"
    >
      <div
        className="details-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close movie details"
        >
          <X size={20} />
        </button>

        {loading ? (
          <div className="modal-loading-state">
            <div className="spinner-ring" />
            <p>Fetching full OMDb metadata &amp; multi-source ratings...</p>
          </div>
        ) : error ? (
          <div className="modal-error-state">
            <p>{error}</p>
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="details-layout">
              <div className="details-poster-col">
                <MoviePoster
                  poster={movie.Poster}
                  title={movie.Title}
                  year={movie.Year}
                  type={movie.Type}
                  className="details-poster-large"
                />

                <button
                  type="button"
                  className={`details-fav-btn ${isFavorite ? 'active' : ''}`}
                  onClick={() => onToggleFavorite(movie)}
                >
                  <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                  <span>
                    {isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}
                  </span>
                </button>

                {movie.imdbID && (
                  <a
                    href={`https://www.imdb.com/title/${movie.imdbID}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="imdb-external-link"
                  >
                    <span>Open on IMDb ({movie.imdbID})</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>

              <div className="details-info-col">
                <div className="details-top-meta">
                  <span className={`media-type-badge ${movie.Type || 'movie'}`}>
                    {movie.Type || 'movie'}
                  </span>
                  {movie.Rated && movie.Rated !== 'N/A' && (
                    <span className="rated-badge">{movie.Rated}</span>
                  )}
                  {movie.Year && (
                    <span className="meta-inline">
                      <Calendar size={14} />
                      {movie.Year}
                    </span>
                  )}
                  {movie.Runtime && movie.Runtime !== 'N/A' && (
                    <span className="meta-inline">
                      <Clock size={14} />
                      {movie.Runtime}
                    </span>
                  )}
                  {movie.fromCache && (
                    <span className="cache-hit-tag">
                      <Sparkles size={12} /> Cached
                    </span>
                  )}
                </div>

                <h2 id="modal-movie-title" className="details-title">
                  {movie.Title}
                </h2>

                {genres.length > 0 && (
                  <div className="details-genres">
                    {genres.map((genre) => (
                      <span key={genre} className="genre-pill">
                        {genre}
                      </span>
                    ))}
                  </div>
                )}

                {/* Ratings Scorecard */}
                <div className="ratings-scorecard">
                  {ratingCards.map((rc) => (
                    <div
                      key={rc.id}
                      className={`rating-metric-card ${rc.accentClass}`}
                    >
                      <div className="rating-metric-top">
                        <span className="rating-source-name">{rc.label}</span>
                        <span className="rating-value-num">{rc.value}</span>
                      </div>
                      <div className="rating-bar-track">
                        <div
                          className="rating-bar-fill"
                          style={{
                            width:
                              rc.percent !== null ? `${rc.percent}%` : '0%',
                          }}
                        />
                      </div>
                      <span className="rating-subtext">{rc.sub}</span>
                    </div>
                  ))}
                </div>

                {/* Plot Synopsis */}
                <div className="details-section">
                  <h3 className="details-section-heading">Plot Synopsis</h3>
                  <p className="details-plot">
                    {movie.Plot && movie.Plot !== 'N/A'
                      ? movie.Plot
                      : 'No plot summary available for this title.'}
                  </p>
                </div>

                {/* Awards Highlight */}
                {movie.Awards && movie.Awards !== 'N/A' && (
                  <div className="awards-banner">
                    <Award size={20} className="awards-icon" />
                    <div>
                      <span className="awards-label">Awards &amp; Recognition</span>
                      <p className="awards-text">{movie.Awards}</p>
                    </div>
                  </div>
                )}

                {/* Credits & Production Telemetry Grid */}
                <div className="credits-grid">
                  <div className="credit-item">
                    <span className="credit-label">
                      <User size={13} /> Director
                    </span>
                    <span className="credit-value">
                      {movie.Director || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item">
                    <span className="credit-label">
                      <PenTool size={13} /> Writers
                    </span>
                    <span className="credit-value">
                      {movie.Writer || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item full-width">
                    <span className="credit-label">
                      <Users size={13} /> Cast &amp; Actors
                    </span>
                    <span className="credit-value">
                      {movie.Actors || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item">
                    <span className="credit-label">
                      <Calendar size={13} /> Released
                    </span>
                    <span className="credit-value">
                      {movie.Released || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item">
                    <span className="credit-label">
                      <DollarSign size={13} /> Box Office
                    </span>
                    <span className="credit-value mono">
                      {movie.BoxOffice || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item">
                    <span className="credit-label">
                      <Globe size={13} /> Language
                    </span>
                    <span className="credit-value">
                      {movie.Language || 'N/A'}
                    </span>
                  </div>

                  <div className="credit-item">
                    <span className="credit-label">
                      <Globe size={13} /> Country
                    </span>
                    <span className="credit-value">
                      {movie.Country || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Select from Favorites Quick Bar inside Modal */}
            {favorites.length > 0 && (
              <div className="modal-favorites-strip">
                <span className="modal-fav-strip-label">
                  <Heart size={13} fill="currentColor" /> Select from Your Favorites:
                </span>
                <div className="modal-fav-strip-list">
                  {favorites.map((fav) => {
                    const isCurrent = fav.imdbID === movie.imdbID;
                    return (
                      <button
                        key={fav.imdbID}
                        type="button"
                        className={`modal-fav-chip ${isCurrent ? 'current' : ''}`}
                        onClick={() => !isCurrent && onSelectMovie(fav)}
                      >
                        <span>{fav.Title}</span>
                        <span className="fav-chip-year">({fav.Year})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
