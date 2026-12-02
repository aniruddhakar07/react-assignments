import React from 'react';
import {
  AlertOctagon,
  RefreshCw,
  Database,
  FileQuestion,
  Plus,
  RotateCcw,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import { API_BASE_URL } from '../api/blogApi';

/**
 * 1. Loading indicator while fetching data via Axios
 */
export function LoadingState({ message = 'Fetching blog posts from JSON Server REST API...' }) {
  return (
    <section className="state-container" aria-live="polite">
      <div className="loading-banner-card">
        <Loader2 size={24} className="spin-anim text-accent" />
        <div>
          <h3>{message}</h3>
          <p>
            Executing <code>GET {API_BASE_URL}/blogs</code> via Axios HTTP client...
          </p>
        </div>
      </div>

      <div className="blog-grid">
        {[1, 2, 3].map((n) => (
          <div key={n} className="skeleton-card">
            <div className="skeleton-img shimmer" />
            <div className="skeleton-body">
              <div className="skeleton-line sm shimmer" />
              <div className="skeleton-line lg shimmer" />
              <div className="skeleton-line md shimmer" />
              <div className="skeleton-footer shimmer" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * 2. Error message when the Axios API request fails
 */
export function ErrorState({
  error,
  simulateError,
  onRetry,
  onDisableSimulateError,
  onUseOfflineFallback
}) {
  return (
    <section className="state-card state-error-card" role="alert">
      <div className="state-icon-wrap icon-danger">
        <AlertOctagon size={28} />
      </div>

      <div className="state-content">
        <div className="error-badge-row">
          <span className="error-status-pill">REST API REQUEST FAILED</span>
          <code>Endpoint: {API_BASE_URL}/blogs</code>
        </div>

        <h2 className="state-title">Unable to Synchronize with Blog Server</h2>
        <p className="state-description">{error}</p>

        {!simulateError && (
          <div className="error-terminal-hint">
            <ShieldAlert size={15} />
            <span>
              Ensure JSON Server is running on port 3001 (<code>npm run dev</code> or{' '}
              <code>npm run server</code>), or load the built-in backup store below.
            </span>
          </div>
        )}

        <div className="state-actions-row">
          <button type="button" className="btn-primary-cta" onClick={onRetry}>
            <RefreshCw size={16} />
            <span>Retry Axios Request</span>
          </button>

          {simulateError ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={onDisableSimulateError}
            >
              <span>Disable Simulated API Error</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={onUseOfflineFallback}
            >
              <Database size={16} />
              <span>Load Offline Backup Store</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * 3. Appropriate message when no blogs are available (or search matches none)
 */
export function EmptyState({
  hasSearchOrFilter,
  searchQuery,
  selectedCategory,
  onResetFilters,
  onOpenCreate,
  onRestoreDefaults,
  onClearAllBlogs,
  totalBlogsCount
}) {
  return (
    <section className="state-card state-empty-card" aria-live="polite">
      <div className="state-icon-wrap icon-neutral">
        <FileQuestion size={28} />
      </div>

      <div className="state-content">
        {hasSearchOrFilter ? (
          <>
            <h2 className="state-title">No Matching Blog Posts Found</h2>
            <p className="state-description">
              No articles matched your current filter criteria
              {searchQuery ? (
                <>
                  {' '}
                  for keyword <strong>&ldquo;{searchQuery}&rdquo;</strong>
                </>
              ) : null}
              {selectedCategory !== 'All' ? (
                <>
                  {' '}
                  in category <strong>{selectedCategory}</strong>
                </>
              ) : null}
              . Try clearing the search keyword or switching categories.
            </p>
            <div className="state-actions-row">
              <button
                type="button"
                className="btn-primary-cta"
                onClick={onResetFilters}
              >
                <RotateCcw size={16} />
                <span>Clear Search &amp; Filters</span>
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={onOpenCreate}
              >
                <Plus size={16} />
                <span>Publish New Blog Post</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="state-title">No Blogs Available in Database</h2>
            <p className="state-description">
              The <code>blogs</code> collection is currently empty. Click below to publish
              your first blog post with text, images, and embedded video (up to 1,000
              words).
            </p>
            <div className="state-actions-row">
              <button
                type="button"
                className="btn-primary-cta"
                onClick={onOpenCreate}
              >
                <Plus size={16} />
                <span>Create First Blog Post</span>
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
