import React from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  Video,
  Image as ImageIcon,
  Layers,
  FileText
} from 'lucide-react';
import { CATEGORIES } from '../data/seedBlogs';

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  mediaFilter,
  onMediaFilterChange,
  sortBy,
  onSortByChange,
  filteredCount,
  totalCount,
  onResetFilters
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    mediaFilter !== 'all';

  return (
    <section className="filter-bar-card" aria-label="Search and filter blogs">
      <div className="filter-top-row">
        {/* Keyword Search Input */}
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search blogs by keyword (title, content, author, tags, or category)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search blog posts by keyword"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              title="Clear search keyword"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Media Filter & Sort Controls */}
        <div className="filter-controls-group">
          <div className="media-segmented" role="group" aria-label="Media type filter">
            <button
              type="button"
              className={`seg-btn ${mediaFilter === 'all' ? 'active' : ''}`}
              onClick={() => onMediaFilterChange('all')}
            >
              <Layers size={14} />
              <span>All Media</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${mediaFilter === 'video' ? 'active' : ''}`}
              onClick={() => onMediaFilterChange('video')}
            >
              <Video size={14} />
              <span>With Video</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${mediaFilter === 'gallery' ? 'active' : ''}`}
              onClick={() => onMediaFilterChange('gallery')}
            >
              <ImageIcon size={14} />
              <span>With Gallery</span>
            </button>
          </div>

          <div className="sort-select-wrap">
            <SlidersHorizontal size={14} className="sort-icon" />
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              aria-label="Sort blogs"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="words-desc">Word Count: High &rarr; Low</option>
              <option value="words-asc">Word Count: Low &rarr; High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills & Results Summary */}
      <div className="filter-bottom-row">
        <div className="category-pills-scroll">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-pill ${
                selectedCategory === category ? 'active' : ''
              }`}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="filter-meta-status">
          <span className="results-counter">
            <FileText size={14} />
            Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong>{' '}
            blogs
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-reset-inline"
              onClick={onResetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
