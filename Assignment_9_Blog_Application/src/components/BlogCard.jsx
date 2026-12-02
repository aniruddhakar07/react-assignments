import React from 'react';
import {
  Clock,
  Edit3,
  Trash2,
  ArrowUpRight,
  Video,
  Image as ImageIcon,
  FileText,
  Sparkles
} from 'lucide-react';
import { MAX_WORD_LIMIT } from '../data/seedBlogs';

export default function BlogCard({
  blog,
  searchQuery,
  onSelectBlog,
  onEditBlog,
  onDeleteBlog
}) {
  const hasVideo = Boolean(blog.videoUrl && blog.videoUrl.trim());
  const galleryCount = Array.isArray(blog.galleryImages)
    ? blog.galleryImages.filter((img) => img?.url).length
    : 0;

  const formattedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recent';

  const wordRatio = Math.min(100, Math.round(((blog.wordCount || 0) / MAX_WORD_LIMIT) * 100));

  // Check if keyword matched specifically inside body content
  const queryTrimmed = (searchQuery || '').trim().toLowerCase();
  const matchedInContent =
    queryTrimmed.length > 1 &&
    blog.content?.toLowerCase().includes(queryTrimmed) &&
    !blog.title?.toLowerCase().includes(queryTrimmed);

  return (
    <article className={`blog-card ${blog.featured ? 'blog-card-featured' : ''}`}>
      {/* Cover Image Banner */}
      <div
        className="blog-card-media"
        onClick={() => onSelectBlog(blog)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelectBlog(blog)}
      >
        <img
          src={
            blog.coverImage ||
            'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80'
          }
          alt={blog.title}
          className="blog-card-img"
          loading="lazy"
        />
        <div className="blog-card-overlay" />

        {/* Top Badges */}
        <div className="card-top-badges">
          <span className="badge-category">{blog.category || 'Engineering'}</span>
          {blog.featured && (
            <span className="badge-featured">
              <Sparkles size={11} />
              Featured
            </span>
          )}
        </div>

        {/* Bottom Media Indicator Pills */}
        <div className="card-media-badges">
          {hasVideo && (
            <span className="media-pill pill-video" title="Includes Embedded Video">
              <Video size={12} />
              <span>Video</span>
            </span>
          )}
          {galleryCount > 0 && (
            <span className="media-pill pill-gallery" title="Includes Image Gallery">
              <ImageIcon size={12} />
              <span>
                {galleryCount + 1} {galleryCount + 1 === 1 ? 'Image' : 'Images'}
              </span>
            </span>
          )}
          <span className="media-pill pill-words" title="Word count within 1,000-word limit">
            <FileText size={12} />
            <span>
              {blog.wordCount || 0} / {MAX_WORD_LIMIT}w
            </span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="blog-card-body">
        {/* Metadata Row */}
        <div className="card-meta-row">
          <span className="meta-date">{formattedDate}</span>
          <span className="meta-dot">&bull;</span>
          <span className="meta-read">
            <Clock size={13} />
            {blog.readingTime || 1} min read
          </span>
          {matchedInContent && (
            <span className="matched-body-pill">Matched in article text</span>
          )}
        </div>

        {/* Title */}
        <h2
          className="blog-card-title"
          onClick={() => onSelectBlog(blog)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onSelectBlog(blog)}
        >
          {blog.title}
        </h2>

        {/* Excerpt */}
        <p className="blog-card-excerpt">{blog.excerpt}</p>

        {/* Tags */}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="card-tags-row">
            {blog.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Word Budget Mini Bar */}
        <div className="card-word-meter">
          <div className="word-meter-labels">
            <span>Content Length</span>
            <span className="mono-text">
              {blog.wordCount || 0} / {MAX_WORD_LIMIT} words ({wordRatio}%)
            </span>
          </div>
          <div className="word-meter-track">
            <div
              className={`word-meter-fill ${
                wordRatio > 85 ? 'fill-amber' : 'fill-indigo'
              }`}
              style={{ width: `${wordRatio}%` }}
            />
          </div>
        </div>

        {/* Card Footer: Author + CRUD Actions */}
        <div className="blog-card-footer">
          <div className="author-mini">
            <img
              src={
                blog.author?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'
              }
              alt={blog.author?.name || 'Author'}
              className="author-avatar-sm"
            />
            <div className="author-meta-text">
              <span className="author-name-sm">{blog.author?.name || 'Editorial Team'}</span>
              <span className="author-role-sm">{blog.author?.role || 'Contributor'}</span>
            </div>
          </div>

          <div className="card-crud-actions">
            <button
              type="button"
              className="btn-card-action btn-read"
              onClick={() => onSelectBlog(blog)}
              title="View full article (GET /blogs/:id)"
            >
              <span>Read</span>
              <ArrowUpRight size={14} />
            </button>
            <button
              type="button"
              className="btn-card-icon btn-edit"
              onClick={() => onEditBlog(blog)}
              title="Edit blog post (PUT /blogs/:id)"
              aria-label={`Edit ${blog.title}`}
            >
              <Edit3 size={14} />
            </button>
            <button
              type="button"
              className="btn-card-icon btn-delete"
              onClick={() => onDeleteBlog(blog)}
              title="Delete blog post (DELETE /blogs/:id)"
              aria-label={`Delete ${blog.title}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
