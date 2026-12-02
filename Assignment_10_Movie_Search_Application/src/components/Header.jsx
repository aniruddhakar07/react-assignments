import React from 'react';
import {
  Film,
  Heart,
  Search,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  favoritesCount,
}) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div
          className="brand-group"
          onClick={() => setActiveTab('search')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('search')}
        >
          <div className="brand-logo">
            <Film size={22} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">CinePulse</h1>
              <span className="brand-badge">OMDb API</span>
            </div>
            <p className="brand-subtitle">
              Debounced Movie Search, Multi-Source Ratings &amp; Watchlist
            </p>
          </div>
        </div>

        <nav className="header-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
          >
            <Search size={16} />
            <span>Explore Catalog</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            <Heart
              size={16}
              className={favoritesCount > 0 ? 'heart-filled-icon' : ''}
            />
            <span>Favorites</span>
            <span className="fav-count-pill">{favoritesCount}</span>
          </button>
        </nav>

        <div className="header-actions">
          <div
            className="api-status-btn live"
            style={{ cursor: 'default' }}
            title="OMDb API requests are proxied securely via the backend"
          >
            <CheckCircle2 size={15} />
            <span>Live OMDb API</span>
            <ShieldCheck size={14} className="key-icon" />
          </div>
        </div>
      </div>
    </header>
  );
}
