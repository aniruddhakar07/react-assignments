import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  Trash2,
  Clock,
  Calendar,
  FileText,
  Video,
  Image as ImageIcon,
  Maximize2,
  X,
  CheckCircle2
} from 'lucide-react';
import { MAX_WORD_LIMIT, parseVideoSource } from '../data/seedBlogs';

/**
 * Lightweight inline formatting helper for `code` and **bold** inside prose
 */
function formatInlineTokens(text) {
  if (!text) return null;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

/**
 * Renders structured Markdown-like content blocks cleanly
 */
function renderArticleContent(content = '') {
  const blocks = [];
  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim() || 'code';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <div key={`code-${i}`} className="article-code-block">
          <div className="code-block-header">
            <span>{lang.toUpperCase()}</span>
          </div>
          <pre>
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      i++;
      continue;
    }

    // Heading ##
    if (line.trim().startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="article-h2">
          {line.trim().slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    // Heading ###
    if (line.trim().startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="article-h3">
          {line.trim().slice(4)}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote >
    if (line.trim().startsWith('> ')) {
      blocks.push(
        <blockquote key={`quote-${i}`} className="article-blockquote">
          {formatInlineTokens(line.trim().slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    // Bullet list -
    if (line.trim().startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="article-list">
          {items.map((item, idx) => (
            <li key={idx}>{formatInlineTokens(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph
    if (line.trim() !== '') {
      blocks.push(
        <p key={`p-${i}`} className="article-paragraph">
          {formatInlineTokens(line)}
        </p>
      );
    }

    i++;
  }

  return blocks;
}

export default function BlogDetailView({
  blog,
  onBack,
  onEdit,
  onDelete
}) {
  const [lightboxImage, setLightboxImage] = useState(null);

  if (!blog) return null;

  const videoInfo = parseVideoSource(blog.videoUrl);
  const galleryImages = Array.isArray(blog.galleryImages)
    ? blog.galleryImages.filter((item) => item?.url && item.url.trim())
    : [];

  const publishedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recently Published';

  const updatedDate =
    blog.updatedAt && blog.updatedAt !== blog.createdAt
      ? new Date(blog.updatedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      : null;

  const wordPercent = Math.min(
    100,
    Math.round(((blog.wordCount || 0) / MAX_WORD_LIMIT) * 100)
  );

  return (
    <article className="article-detail-container">
      {/* Top Action Navigation Bar */}
      <div className="article-top-bar">
        <button type="button" className="btn-back-list" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to All Blogs</span>
        </button>

        <div className="article-crud-controls">
          <span className="rest-resource-tag">
            Resource ID: <code>{blog.id}</code>
          </span>
          <button
            type="button"
            className="btn-article-edit"
            onClick={() => onEdit(blog)}
          >
            <Edit3 size={15} />
            <span>Edit Blog (PUT)</span>
          </button>
          <button
            type="button"
            className="btn-article-delete"
            onClick={() => onDelete(blog)}
          >
            <Trash2 size={15} />
            <span>Delete Blog (DELETE)</span>
          </button>
        </div>
      </div>

      {/* Article Hero Header */}
      <header className="article-hero-card">
        <div className="article-hero-meta">
          <span className="badge-category">{blog.category || 'Engineering'}</span>
          <span className="hero-meta-item">
            <Calendar size={14} />
            {publishedDate}
          </span>
          <span className="hero-meta-item">
            <Clock size={14} />
            {blog.readingTime || 1} min read
          </span>
          <span className="hero-meta-item word-limit-verified">
            <CheckCircle2 size={14} />
            {blog.wordCount || 0} / {MAX_WORD_LIMIT} words ({wordPercent}%)
          </span>
        </div>

        <h1 className="article-main-title">{blog.title}</h1>
        <p className="article-lead-excerpt">{blog.excerpt}</p>

        {/* Author & Word Compliance Strip */}
        <div className="article-author-strip">
          <div className="author-profile-row">
            <img
              src={
                blog.author?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
              }
              alt={blog.author?.name}
              className="author-avatar-lg"
            />
            <div>
              <div className="author-name-lg">{blog.author?.name || 'Editorial Team'}</div>
              <div className="author-role-lg">
                {blog.author?.role || 'Technical Author'}
                {updatedDate && (
                  <span className="updated-stamp"> &bull; Updated {updatedDate}</span>
                )}
              </div>
            </div>
          </div>

          {Array.isArray(blog.tags) && blog.tags.length > 0 && (
            <div className="article-tags-cluster">
              {blog.tags.map((tag) => (
                <span key={tag} className="tag-chip-lg">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Cover Image */}
        {blog.coverImage && (
          <div className="article-cover-frame">
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="article-cover-img"
            />
          </div>
        )}
      </header>

      {/* Main Editorial Content Body */}
      <div className="article-body-layout">
        <div className="article-prose">{renderArticleContent(blog.content)}</div>

        {/* Embedded Video Section (when present) */}
        {videoInfo.type !== 'none' && (
          <section className="article-media-section">
            <div className="media-section-header">
              <div className="media-section-title">
                <Video size={18} className="text-accent" />
                <h3>Featured Video Stream</h3>
              </div>
              <span className="media-format-badge">
                {videoInfo.type === 'iframe' ? 'Embedded Player' : 'HTML5 Direct Stream'}
              </span>
            </div>

            <div className="video-player-frame">
              {videoInfo.type === 'iframe' ? (
                <iframe
                  src={videoInfo.src}
                  title={blog.videoCaption || blog.title}
                  className="embedded-iframe"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  controls
                  preload="metadata"
                  className="embedded-html5-video"
                  poster={blog.coverImage}
                >
                  <source src={videoInfo.src} type="video/mp4" />
                  Your browser does not support HTML5 video playback.
                </video>
              )}
            </div>

            {blog.videoCaption && (
              <p className="media-caption">{blog.videoCaption}</p>
            )}
          </section>
        )}

        {/* Inline Image Gallery Section (when present) */}
        {galleryImages.length > 0 && (
          <section className="article-media-section">
            <div className="media-section-header">
              <div className="media-section-title">
                <ImageIcon size={18} className="text-accent" />
                <h3>Visual Architecture Gallery ({galleryImages.length})</h3>
              </div>
              <span className="media-format-badge">Click any image to inspect</span>
            </div>

            <div className="article-gallery-grid">
              {galleryImages.map((img, idx) => (
                <figure
                  key={`${img.url}-${idx}`}
                  className="gallery-figure-card"
                  onClick={() => setLightboxImage(img)}
                >
                  <div className="gallery-img-wrapper">
                    <img src={img.url} alt={img.caption || `Gallery visual ${idx + 1}`} />
                    <button
                      type="button"
                      className="gallery-zoom-btn"
                      aria-label="Inspect full size image"
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                  {img.caption && <figcaption>{img.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Bottom Article Footer with Word Budget Audit & Actions */}
        <footer className="article-footer-card">
          <div className="footer-word-audit">
            <FileText size={18} className="text-accent" />
            <div>
              <strong>Content Word Limit Verification</strong>
              <p>
                This article contains <strong>{blog.wordCount} words</strong> out of the{' '}
                <strong>{MAX_WORD_LIMIT}-word</strong> maximum specification ({MAX_WORD_LIMIT - (blog.wordCount || 0)}{' '}
                words remaining).
              </p>
            </div>
          </div>

          <div className="footer-action-buttons">
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={15} />
              <span>All Articles</span>
            </button>
            <button
              type="button"
              className="btn-article-edit"
              onClick={() => onEdit(blog)}
            >
              <Edit3 size={15} />
              <span>Update Post</span>
            </button>
          </div>
        </footer>
      </div>

      {/* Lightbox Image Modal */}
      {lightboxImage && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="lightbox-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxImage(null)}
            >
              <X size={18} />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption || 'Enlarged gallery image'}
              className="lightbox-img"
            />
            {lightboxImage.caption && (
              <p className="lightbox-caption">{lightboxImage.caption}</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
