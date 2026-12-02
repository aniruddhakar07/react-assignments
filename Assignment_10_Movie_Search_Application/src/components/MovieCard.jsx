import React from 'react';
import { Heart, Star, Calendar, Eye, Film, Tv, Clapperboard } from 'lucide-react';
import MoviePoster from './MoviePoster';

export default function MovieCard({
  movie,
  isFavorite,
  onToggleFavorite,
  onSelectMovie,
}) {
  const {
    Title,
    Year,
    imdbID,
    Type = 'movie',
    Poster,
    imdbRating,
    Genre,
    Runtime,
  } = movie;

  const hasRating = imdbRating && imdbRating !== 'N/A';
  const genres =
    Genre && Genre !== 'N/A'
      ? Genre.split(',').map((g) => g.trim()).slice(0, 2)
      : [];

  const TypeIcon =
    Type === 'series' ? Tv : Type === 'episode' ? Clapperboard : Film;

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    onToggleFavorite(movie);
  };

  return (
    <article
      className="movie-card"
      onClick={() => onSelectMovie(movie)}
      tabIndex={0}
      role="button"
      aria-label={`Inspect details for ${Title} (${Year})`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectMovie(movie);
        }
      }}
    >
      <div className="movie-card-poster-box">
        <MoviePoster
          poster={Poster}
          title={Title}
          year={Year}
          type={Type}
          className="card-poster"
        />

        <div className="card-top-badges">
          <span className={`media-type-badge ${Type}`}>
            <TypeIcon size={12} />
            <span>{Type}</span>
          </span>

          <button
            type="button"
            className={`card-fav-btn ${isFavorite ? 'active' : ''}`}
            onClick={handleFavoriteClick}
            aria-label={
              isFavorite
                ? `Remove ${Title} from favorites`
                : `Add ${Title} to favorites`
            }
            title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="card-bottom-overlay">
          {hasRating && (
            <span className="card-rating-pill" title={`IMDb Rating: ${imdbRating}/10`}>
              <Star size={12} fill="currentColor" />
              <span>{imdbRating}</span>
            </span>
          )}
          {Runtime && Runtime !== 'N/A' && (
            <span className="card-runtime-pill">{Runtime}</span>
          )}
        </div>

        <div className="card-hover-cta">
          <span className="hover-cta-pill">
            <Eye size={15} />
            <span>View Details</span>
          </span>
        </div>
      </div>

      <div className="movie-card-body">
        <div className="movie-card-meta">
          <span className="movie-year">
            <Calendar size={12} />
            <span>{Year}</span>
          </span>
          <span className="movie-imdb-id">{imdbID}</span>
        </div>

        <h3 className="movie-card-title" title={Title}>
          {Title}
        </h3>

        {genres.length > 0 && (
          <div className="movie-card-genres">
            {genres.map((g) => (
              <span key={g} className="genre-mini-tag">
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
