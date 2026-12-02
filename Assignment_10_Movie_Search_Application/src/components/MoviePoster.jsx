import React, { useState, useEffect } from 'react';
import { Film, Tv, Clapperboard } from 'lucide-react';

const PALETTES = [
  ['#1e1b4b', '#4338ca', '#818cf8'],
  ['#0f172a', '#0369a1', '#38bdf8'],
  ['#27171c', '#9f1239', '#fb7185'],
  ['#062e22', '#047857', '#34d399'],
  ['#2a1b0e', '#b45309', '#fbbf24'],
  ['#1f1235', '#7e22ce', '#c084fc'],
];

function getPaletteForTitle(title = '') {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

/**
 * MoviePoster handles high-res poster loading with skeleton shimmer and
 * an artistic SVG cinema poster fallback when `poster === 'N/A'` or the image fails.
 */
export default function MoviePoster({
  poster,
  title = 'Untitled',
  year = '',
  type = 'movie',
  className = '',
}) {
  const hasValidUrl = Boolean(
    poster && poster !== 'N/A' && poster.startsWith('http')
  );
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgError(false);
    setImgLoaded(false);
  }, [poster]);

  const [bgStart, bgMid, accent] = getPaletteForTitle(title);

  const TypeIcon =
    type === 'series' ? Tv : type === 'episode' ? Clapperboard : Film;

  if (!hasValidUrl || imgError) {
    return (
      <div
        className={`poster-fallback ${className}`}
        style={{
          '--poster-start': bgStart,
          '--poster-mid': bgMid,
          '--poster-accent': accent,
        }}
        role="img"
        aria-label={`${title} (${year}) poster`}
      >
        <div className="poster-film-strip left" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>
        <div className="poster-fallback-inner">
          <div className="poster-fallback-icon">
            <TypeIcon size={34} strokeWidth={1.6} />
          </div>
          <span className="poster-fallback-type">{type.toUpperCase()}</span>
          <h4 className="poster-fallback-title">{title}</h4>
          {year && <span className="poster-fallback-year">{year}</span>}
          <span className="poster-fallback-tag">OMDb Cinema Archive</span>
        </div>
        <div className="poster-film-strip right" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>
      </div>
    );
  }

  return (
    <div className={`poster-wrapper ${className}`}>
      {!imgLoaded && <div className="poster-skeleton" aria-hidden="true" />}
      <img
        src={poster}
        alt={`${title} (${year}) official poster`}
        loading="lazy"
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgError(true)}
        className={`poster-image ${imgLoaded ? 'loaded' : 'loading'}`}
      />
    </div>
  );
}
